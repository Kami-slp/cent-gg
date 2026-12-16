import "server-only";
import { randomUUID } from "node:crypto";
import {
  db,
  transaction,
  examDefinition,
  fullQuestion,
  sectionName,
  Fault,
} from "./store";
import type {
  AttemptState,
  FullQuestion,
  ScoreRules,
  Result,
  DashboardData,
  ReviewSection,
} from "../types";

type Snapshot = {
  id: string;
  examId: string;
  title: string;
  started: number;
  finished: number | null;
  sections: { name: string; minutes: number; questions: FullQuestion[] }[];
  scoring: ScoreRules;
  allowReviewWithinSection: boolean;
  section: number;
  cursor: number;
  deadline: number;
  answers: Record<string, number>;
};
function save(owner: string, a: Snapshot) {
  db()
    .prepare("UPDATE attempts SET data=?,finished=? WHERE id=? AND owner=?")
    .run(JSON.stringify(a), a.finished, a.id, owner);
}
function advance(a: Snapshot, time: number) {
  if (a.section === a.sections.length - 1) {
    a.finished = time;
    return;
  }
  a.section++;
  a.cursor = 0;
  a.deadline = time + a.sections[a.section].minutes * 60000;
}
function load(owner: string, id: string) {
  const row = db()
    .prepare("SELECT data FROM attempts WHERE owner=? AND id=?")
    .get(owner, id);
  if (!row)
    throw new Fault(404, "This attempt is unavailable in this workspace.");
  const a: Snapshot = JSON.parse(String(row.data));
  const time = Date.now();
  if (!a.finished && time >= a.deadline) {
    while (!a.finished && time >= a.deadline) advance(a, a.deadline);
    save(owner, a);
  }
  return a;
}
function present(a: Snapshot): AttemptState {
  if (a.finished) return { id: a.id, status: "complete" };
  const current = a.sections[a.section];
  return {
    id: a.id,
    title: a.title,
    examId: a.examId,
    status: "active",
    section: a.section,
    sectionName: current.name,
    sectionCount: a.sections.length,
    cursor: a.cursor,
    deadline: a.deadline,
    serverNow: Date.now(),
    remainingAfter: a.sections
      .slice(a.section + 1)
      .reduce((n, s) => n + s.minutes * 60000, 0),
    allowReviewWithinSection: a.allowReviewWithinSection,
    questionCount: a.sections.reduce((n, s) => n + s.questions.length, 0),
    answeredBefore: a.sections
      .slice(0, a.section)
      .flatMap((s) => s.questions)
      .filter((q) => a.answers[q.id] !== undefined).length,
    answers: Object.fromEntries(
      current.questions
        .filter((q) => a.answers[q.id] !== undefined)
        .map((q) => [q.id, a.answers[q.id]]),
    ),
    questions: current.questions.map(
      ({ correct: _key, explanation: _solution, ...q }) => q,
    ),
  };
}
export function startAttempt(owner: string, examId: string) {
  return transaction(() => {
    const exam = examDefinition(examId);
    if (exam.access !== "free")
      throw new Fault(403, "A subscription is required for this exam.");
    const active = db()
      .prepare(
        "SELECT id FROM attempts WHERE owner=? AND exam_id=? AND finished IS NULL",
      )
      .get(owner, examId);
    if (active) {
      const a = load(owner, String(active.id));
      if (!a.finished) return present(a);
    }
    const now = Date.now();
    const a: Snapshot = {
      id: randomUUID(),
      started: now,
      finished: null,
      examId,
      title: exam.title,
      allowReviewWithinSection: exam.allowReviewWithinSection,
      scoring: exam.scoring,
      section: 0,
      cursor: 0,
      deadline: now + exam.sections[0].minutes * 60000,
      answers: {},
      sections: exam.sections.map((s) => ({
        name: sectionName(s.subjectId),
        minutes: s.minutes,
        questions: s.questionIds.map(fullQuestion),
      })),
    };
    db()
      .prepare("INSERT INTO attempts VALUES(?,?,?,?,NULL)")
      .run(a.id, owner, examId, JSON.stringify(a));
    return present(a);
  });
}
export function getAttempt(owner: string, id: string) {
  return transaction(() => present(load(owner, id)));
}
export function changeAttempt(
  owner: string,
  id: string,
  input: Record<string, unknown>,
) {
  return transaction(() => {
    const a = load(owner, id);
    if (a.finished || input.section !== a.section) return present(a);
    const section = a.sections[a.section];
    if (input.action === "finish") advance(a, Date.now());
    else if (input.action === "answer") {
      const q = section.questions[a.cursor];
      if (input.questionId !== q.id) return present(a);
      const choice = input.choice;
      if (choice === null) delete a.answers[q.id];
      else if (
        typeof choice === "number" &&
        Number.isInteger(choice) &&
        choice >= 0 &&
        choice < q.options.length
      )
        a.answers[q.id] = choice;
      else throw new Fault(422, "Choose one of the available answers.");
    } else if (input.action === "move") {
      const to = input.cursor;
      if (
        typeof to !== "number" ||
        !Number.isInteger(to) ||
        to < 0 ||
        to >= section.questions.length
      )
        throw new Fault(422, "Invalid question number.");
      if (!a.allowReviewWithinSection && to !== a.cursor + 1)
        throw new Fault(409, "This exam only allows forward navigation.");
      a.cursor = to;
    } else throw new Fault(422, "Unknown attempt action.");
    save(owner, a);
    return present(a);
  });
}
function result(a: Snapshot): Result {
  if (!a.finished)
    throw new Fault(409, "Finish the exam before opening the review.");
  const sections: ReviewSection[] = a.sections.map((s) => {
    const questions = s.questions.map((q) => ({
      ...q,
      answer: a.answers[q.id] ?? null,
    }));
    const correct = questions.filter((q) => q.answer === q.correct).length;
    const skipped = questions.filter((q) => q.answer === null).length;
    const incorrect = questions.length - correct - skipped;
    return {
      name: s.name,
      questions,
      correct,
      incorrect,
      skipped,
      score:
        correct * a.scoring.correct +
        incorrect * a.scoring.incorrect +
        skipped * a.scoring.skipped,
    };
  });
  const sum = (field: "score" | "correct" | "incorrect" | "skipped") =>
    sections.reduce((n, s) => n + s[field], 0);
  return {
    id: a.id,
    examId: a.examId,
    title: a.title,
    finished: a.finished,
    duration: a.finished - a.started,
    correct: sum("correct"),
    incorrect: sum("incorrect"),
    skipped: sum("skipped"),
    score: sum("score"),
    maximum: sections.reduce(
      (n, s) => n + s.questions.length * a.scoring.correct,
      0,
    ),
    sections,
  };
}
export function getResult(owner: string, id: string) {
  return transaction(() => result(load(owner, id)));
}
export function dashboard(owner: string): DashboardData {
  return transaction(() => {
    const data: DashboardData = {
      date: null,
      history: [],
      active: [],
      totalBank: Number(
        db().prepare("SELECT COUNT(*) n FROM questions").get()?.n,
      ),
      covered: 0,
      answered: 0,
      correct: 0,
      subjects: db()
        .prepare("SELECT name FROM subjects ORDER BY rowid")
        .all()
        .map((s) => ({ name: String(s.name), answered: 0, correct: 0 })),
      weak: [],
    };
    const account = db()
      .prepare("SELECT exam_date FROM workspaces WHERE owner=?")
      .get(owner);
    data.date = account?.exam_date ? String(account.exam_date) : null;
    const covered = new Set<string>();
    const weakness = new Map<string, number>();
    for (const row of db()
      .prepare("SELECT id FROM attempts WHERE owner=? ORDER BY rowid DESC")
      .all(owner)) {
      const a = load(owner, String(row.id));
      if (!a.finished) {
        data.active.push({
          id: a.id,
          title: a.title,
          examId: a.examId,
          section: a.sections[a.section].name,
        });
        continue;
      }
      const { sections, ...record } = result(a);
      data.history.push(record);
      data.answered += record.correct + record.incorrect;
      data.correct += record.correct;
      for (const section of sections) {
        const subject = data.subjects.find((s) => s.name === section.name);
        if (subject) {
          subject.correct += section.correct;
          subject.answered += section.correct + section.incorrect;
        }
        for (const q of section.questions) {
          if (q.answer !== null) covered.add(q.id);
          if (q.answer !== null && q.answer !== q.correct)
            weakness.set(q.topic, (weakness.get(q.topic) ?? 0) + 1);
        }
      }
    }
    data.covered = covered.size;
    data.history.sort((a, b) => b.finished - a.finished);
    data.weak = Array.from(weakness, ([topic, missed]) => ({ topic, missed }))
      .sort((a, b) => b.missed - a.missed)
      .slice(0, 5);
    return data;
  });
}
