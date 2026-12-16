import { test, expect } from "@playwright/test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import type { Seed, AttemptState, ActiveAttempt, Result } from "../lib/types";

const seed: Seed = JSON.parse(readFileSync("data/seed.json", "utf8"));
const quick = seed.exams.find((exam) => exam.id === "quick-check")!;
const headers = { Origin: "http://127.0.0.1:3127" };
const allQuestions = seed.subjects.flatMap((s) => s.questions);
test("a saved rehearsal can be resumed, submitted, reviewed and tracked", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: "Start practicing" }).first().click();
  await page
    .locator("article")
    .filter({ hasText: quick.title })
    .getByRole("button", { name: "Exam details" })
    .click();
  await page.getByRole("button", { name: "Begin exam" }).click();
  await expect(page).toHaveURL(/\/exam\//);
  const first = allQuestions.find(
    (q) => q.id === quick.sections[0].questionIds[0],
  )!;
  const second = allQuestions.find(
    (q) => q.id === quick.sections[0].questionIds[1],
  )!;
  await page
    .getByRole("button", { name: first.options[first.correct], exact: false })
    .click();
  await expect(page.locator(".option.chosen")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload();
  await expect(page.locator(".option.chosen")).toContainText(
    first.options[first.correct],
  );
  await page.getByRole("button", { name: "Next question" }).click();
  const wrong = second.options[(second.correct + 1) % second.options.length];
  await page.getByRole("button", { name: wrong, exact: false }).click();
  await expect(page.locator(".option.chosen")).toContainText(wrong);
  await page.getByRole("link", { name: "Back to dashboard" }).click();
  await page.getByRole("link", { name: "Resume exam" }).click();
  await expect(page.locator(".option.chosen")).toContainText(wrong);
  for (let i = 0; i < quick.sections.length; i++) {
    await page
      .locator("aside")
      .getByRole("button", { name: "Finish section" })
      .click();
    await page
      .getByRole("button", {
        name:
          i === quick.sections.length - 1 ? "Submit exam" : "Submit section",
        exact: true,
      })
      .click();
    if (i < quick.sections.length - 1)
      await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await expect(page).toHaveURL(/\/results\//);
  await expect(page.locator(".result-score")).toHaveText("0.75 / 6");
  const id = page.url().split("/").pop();
  const result: Result = await (
    await page.request.get("/api/results/" + id)
  ).json();
  expect([result.correct, result.incorrect, result.skipped]).toEqual([1, 1, 4]);
  await page.getByLabel("Filter reviewed questions").selectOption("Incorrect");
  await expect(page.locator(".review-item")).toHaveCount(1);
  await page.locator(".review-item summary").click();
  await expect(page.locator(".explanation")).toContainText(second.explanation);
  await page.getByRole("link", { name: "View study overview" }).click();
  await expect(page.locator(".stat-card").nth(1)).toContainText("50%");
  await expect(page.locator(".history-list")).toContainText(quick.title);
  await page.getByRole("button", { name: "Set exam date" }).click();
  await page.getByLabel("Exam date", { exact: true }).fill("2027-06-15");
  await page.getByRole("button", { name: "Save date" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Edit exam date" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("server timing survives absence, preserves section locks and isolates attempts", async ({
  request,
  playwright,
}) => {
  const response = await request.post("/api/attempts", {
    headers,
    data: { examId: "full-rehearsal" },
  });
  expect(response.ok()).toBeTruthy();
  const attempt: ActiveAttempt = await response.json();
  expect(attempt.questionCount).toBe(65);
  expect(
    attempt.questions.every((q) => !("correct" in q) && !("explanation" in q)),
  ).toBeTruthy();
  expect((await request.get("/api/results/" + attempt.id)).status()).toBe(409);
  const visitor = await playwright.request.newContext({
    baseURL: headers.Origin,
  });
  expect((await visitor.get("/api/attempts/" + attempt.id)).status()).toBe(404);
  await visitor.dispose();
  const database = new DatabaseSync(process.env.CENT_TEST_DB!);
  const expire = (id: string, delta: number) =>
    database
      .prepare(
        "UPDATE attempts SET data=json_set(data,'$.deadline',?) WHERE id=?",
      )
      .run(Date.now() - delta, id);
  try {
    expire(attempt.id, 1000);
    const next: ActiveAttempt = await (
      await request.get("/api/attempts/" + attempt.id)
    ).json();
    expect(next.section).toBe(1);
    const stale: ActiveAttempt = await (
      await request.patch("/api/attempts/" + attempt.id, {
        headers,
        data: { action: "finish", section: 0 },
      })
    ).json();
    expect(stale.section).toBe(1);
    expire(attempt.id, 24 * 60 * 60 * 1000);
    const ended: AttemptState = await (
      await request.get("/api/attempts/" + attempt.id)
    ).json();
    expect(ended.status).toBe("complete");
    const review: Result = await (
      await request.get("/api/results/" + attempt.id)
    ).json();
    expect(review.skipped).toBe(65);
    expect(review.score).toBe(0);
  } finally {
    database.close();
  }
});

test("an open simulator submits at its configured deadline and grades the frozen exam revision", async ({
  page,
}) => {
  await page.request.get("/api/exams");
  const question = allQuestions.find(
    (q) => q.id === quick.sections[0].questionIds[0],
  )!;
  const definition = {
    ...quick,
    id: "clock-fixture",
    scoring: { correct: 3, incorrect: -1, skipped: 0 },
    sections: [
      { subjectId: "math", minutes: 0.15, questionIds: [question.id] },
    ],
  };
  const database = new DatabaseSync(process.env.CENT_TEST_DB!);
  try {
    database
      .prepare("INSERT INTO exams VALUES(?,?)")
      .run(definition.id, JSON.stringify(definition));
    const start = await page.request.post("/api/attempts", {
      headers,
      data: { examId: definition.id },
    });
    const attempt: ActiveAttempt = await start.json();
    database.prepare("UPDATE exams SET definition=? WHERE id=?").run(
      JSON.stringify({
        ...definition,
        scoring: { correct: 9, incorrect: 0, skipped: 0 },
      }),
      definition.id,
    );
    await page.goto("/exam/" + attempt.id);
    await page
      .getByRole("button", {
        name: question.options[question.correct],
        exact: false,
      })
      .click();
    await expect(page.locator(".option.chosen")).toBeVisible();
    await expect(page).toHaveURL(new RegExp("/results/" + attempt.id), {
      timeout: 15000,
    });
    await expect(page.locator(".result-score")).toHaveText("3 / 3");
  } finally {
    database.close();
  }
});

test("landing controls and both themes fit narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const width of [320, 360, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Next model" }).click();
  await expect(page.locator(".model-title")).toContainText("Wave surface");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.locator(".mobile-nav").getByRole("link", { name: "FAQ" }).click();
  await page.locator("#faq summary").first().click();
  await expect(page.locator("#faq details[open]")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("link", { name: "Try free mock exam" }).click();
  await expect(page.getByRole("dialog")).toContainText("CEnT-S Full Rehearsal");
  await expect(page.getByRole("dialog")).toContainText(
    "Reading and comprehension",
  );
});
