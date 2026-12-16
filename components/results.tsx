"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, CircleMinus, RotateCcw, X } from "lucide-react";
import { QuestionContent, RichText } from "./question-content";
import { Button } from "./ui/button";
import { clock } from "@/lib/client";
import type { Result, ReviewQuestion } from "@/lib/types";
const outcome = (q: ReviewQuestion) =>
  q.answer === null
    ? "Skipped"
    : q.answer === q.correct
      ? "Correct"
      : "Incorrect";
export function Results({ result: r }: { result: Result }) {
  const [filter, setFilter] = useState("All questions");
  const misses = new Map<string, number>();
  for (const s of r.sections)
    for (const q of s.questions)
      if (outcome(q) === "Incorrect")
        misses.set(q.topic, (misses.get(q.topic) ?? 0) + 1);
  const topics = [...misses]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic]) => topic);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="overline">
            <span className="label-rule" /> EXAM RESULTS
          </div>
          <h1>Exam review</h1>
          <p>{r.title}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/mock-exams">
            <RotateCcw size={16} />
            New rehearsal
          </Link>
        </Button>
      </div>
      <div className="result-banner">
        <div>
          <div className="overline">RAW PRACTICE SCORE</div>
          <div className="result-score">
            {r.score}
            <small> / {r.maximum}</small>
          </div>
          <p>Official normalisation is calculated separately by CISIA.</p>
        </div>
        <div className="result-counts">
          {[
            ["Correct", r.correct],
            ["Incorrect", r.incorrect],
            ["Skipped", r.skipped],
            ["Time used", clock(r.duration)],
          ].map(([name, value]) => (
            <div key={name}>
              <b>{value}</b>
              <small>{name}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="results-grid">
        <section className="panel">
          <h3>Section results</h3>
          <div className="section-list">
            {r.sections.map((s) => (
              <div key={s.name}>
                <b>{s.name}</b>
                <span>
                  {s.score} pts · {s.correct}/{s.questions.length} correct
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h3>Next study session</h3>
          <p>
            {topics.length
              ? "Review the explanations for " +
                topics.join(", ") +
                ", then retry these questions in a fresh rehearsal."
              : r.skipped
                ? "Review the questions you skipped before repeating the timed session."
                : "You answered every question correctly. Take another mock to practise maintaining your accuracy under time pressure."}
          </p>
          <Link className="text-link" href="/dashboard">
            View study overview
          </Link>
        </section>
      </div>
      <section className="panel">
        <div className="section-heading">
          <h3>Question review</h3>
          <label className="period-control">
            <select
              value={filter}
              aria-label="Filter reviewed questions"
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All questions", "Correct", "Incorrect", "Skipped"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
        </div>
        {r.sections.map((s) => {
          const questions = s.questions
            .map((q, i) => ({ q, i }))
            .filter(
              ({ q }) => filter === "All questions" || filter === outcome(q),
            );
          if (!questions.length) return null;
          return (
            <div className="review-section" key={s.name}>
              <div className="overline">{s.name}</div>
              {questions.map(({ q, i }) => {
                const status = outcome(q);
                return (
                  <details key={q.id} className="review-item">
                    <summary>
                      <span className={"outcome " + status.toLowerCase()}>
                        {status === "Correct" ? (
                          <Check size={14} />
                        ) : status === "Incorrect" ? (
                          <X size={14} />
                        ) : (
                          <CircleMinus size={14} />
                        )}
                      </span>
                      <strong>
                        Q{i + 1}. {q.topic}
                      </strong>
                      <span>{status}</span>
                      <ChevronDown size={15} />
                    </summary>
                    <div className="review-detail">
                      <QuestionContent q={q} />
                      <p>
                        Your answer{" "}
                        <strong>
                          {q.answer === null ? (
                            "Skipped"
                          ) : (
                            <RichText text={q.options[q.answer]} />
                          )}
                        </strong>
                      </p>
                      <p>
                        Correct answer{" "}
                        <strong>
                          <RichText text={q.options[q.correct]} />
                        </strong>
                      </p>
                      <div className="explanation">
                        <b>Explanation</b>
                        <p>
                          <RichText text={q.explanation} />
                        </p>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          );
        })}
        {filter !== "All questions" &&
          !r.sections.some((s) =>
            s.questions.some((q) => outcome(q) === filter),
          ) && <p className="empty-state">No questions match this filter.</p>}
      </section>
    </>
  );
}
