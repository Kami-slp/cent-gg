"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCheck,
  Clock3,
  Flag,
  ListChecks,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { api, clock, percent } from "@/lib/client";
import type { ActiveAttempt, AttemptState } from "@/lib/types";
import { Button } from "./ui/button";
import { Modal } from "./ui/dialog";
import { QuestionContent, RichText } from "./question-content";
export function Simulator({ initial }: { initial: ActiveAttempt }) {
  const [a, setAttempt] = useState(initial);
  const [now, setNow] = useState(initial.serverNow);
  const offset = useRef(0);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const busy = useRef(false);
  const expiryRetry = useRef(0);
  const mounted = useRef(true);
  const router = useRouter();
  const sync = useCallback(
    async (body?: Record<string, unknown>) => {
      if (busy.current) return;
      busy.current = true;
      setPending(true);
      setError("");
      try {
        const state = await api<AttemptState>(
          "attempts/" + a.id,
          body ? "PATCH" : "GET",
          body ? { ...body, section: a.section } : undefined,
        );
        if (!mounted.current) return;
        if (state.status === "complete") {
          router.replace("/results/" + state.id);
          router.refresh();
          return;
        }
        if (state.section !== a.section) {
          setConfirm(false);
          setNotice(
            "Section finished. You are now in " + state.sectionName + ".",
          );
        }
        offset.current = state.serverNow - Date.now();
        setNow(state.serverNow);
        setAttempt(state);
      } catch (e) {
        if (mounted.current) setError((e as Error).message);
      } finally {
        busy.current = false;
        if (mounted.current) setPending(false);
      }
    },
    [a.id, a.section, router],
  );
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    offset.current = initial.serverNow - Date.now();
    void sync();
  }, [initial.serverNow, sync]);
  useEffect(() => {
    const tick = () => {
      const time = Date.now() + offset.current;
      setNow(time);
      if (
        time >= a.deadline &&
        Date.now() > expiryRetry.current &&
        !busy.current
      ) {
        expiryRetry.current = Date.now() + 2500;
        void sync();
      }
    };
    const t = setInterval(tick, 400);
    const visible = () => {
      if (!document.hidden) void sync();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [a.deadline, sync]);
  const q = a.questions[a.cursor];
  const selected = a.answers[q.id];
  const answered = Object.keys(a.answers).length;
  const remaining = Math.max(0, a.deadline - now);
  const locked = pending || remaining <= 0;
  const next = () => {
    if (a.cursor < a.questions.length - 1)
      void sync({ action: "move", cursor: a.cursor + 1 });
    else setConfirm(true);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="overline">
            <span className="label-rule" /> EXAM SIMULATOR
          </div>
          <h1>{a.title}</h1>
          <p>
            Section {a.section + 1} of {a.sectionCount} · {a.sectionName}
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
      {error && (
        <div role="alert" className="error-box">
          {error}{" "}
          <button className="text-link" onClick={() => sync()}>
            Reload saved state
          </button>
        </div>
      )}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="sim-grid">
        <section className="panel question-panel">
          <div className="question-label">
            <div className="overline">
              <span className="label-rule" /> QUESTION{" "}
              {String(a.cursor + 1).padStart(2, "0")} /{" "}
              {String(a.questions.length).padStart(2, "0")}
            </div>
            <span className="tag">{q.topic}</span>
          </div>
          <QuestionContent q={q} />
          <div role="group" aria-label="Answer choices" className="options">
            {q.options.map((option, i) => (
              <button
                key={q.id + i}
                disabled={locked}
                className={"option " + (selected === i ? "chosen" : "")}
                aria-pressed={selected === i}
                onClick={() =>
                  sync({ action: "answer", questionId: q.id, choice: i })
                }
              >
                <span className="letter">{String.fromCharCode(65 + i)}</span>
                <span>
                  <RichText text={option} />
                </span>
                {selected === i && <Check size={17} />}
              </button>
            ))}
          </div>
          <div className="answer-actions">
            <span className="save-label" role="status">
              <CheckCheck size={15} />
              {pending
                ? "Saving…"
                : error
                  ? "Check connection"
                  : "Saved to workspace"}
            </span>
            {selected !== undefined && (
              <button
                className="subtle-btn"
                disabled={locked}
                onClick={() =>
                  sync({ action: "answer", questionId: q.id, choice: null })
                }
              >
                Clear answer
              </button>
            )}
          </div>
          <div className="question-footer">
            <Button
              variant="outline"
              disabled={locked || a.cursor === 0 || !a.allowReviewWithinSection}
              onClick={() => sync({ action: "move", cursor: a.cursor - 1 })}
            >
              Previous
            </Button>
            <div>
              {selected === undefined && a.cursor < a.questions.length - 1 && (
                <Button variant="ghost" disabled={locked} onClick={next}>
                  Skip
                </Button>
              )}
              <Button disabled={locked} onClick={next}>
                {a.cursor === a.questions.length - 1
                  ? "Finish section"
                  : "Next question"}
              </Button>
            </div>
          </div>
        </section>
        <aside className="stack">
          <section className="panel">
            <div className="stat-label">
              <Timer size={17} /> Section time left
            </div>
            <div className={"timer " + (remaining < 60000 ? "urgent" : "")}>
              {clock(remaining)}
            </div>
            <div className="timer-total">
              <Clock3 size={14} /> Exam time left{" "}
              <b>{clock(remaining + a.remainingAfter)}</b>
            </div>
          </section>
          <section className="panel">
            <div className="section-heading">
              <h3>Questions</h3>
              <ListChecks size={17} />
            </div>
            <div className="question-map">
              {a.questions.map((item, i) => (
                <button
                  aria-label={"Go to question " + (i + 1)}
                  key={item.id}
                  aria-current={i === a.cursor ? "step" : undefined}
                  disabled={locked || !a.allowReviewWithinSection}
                  className={
                    (i === a.cursor ? "current " : "") +
                    (a.answers[item.id] !== undefined ? "answered" : "")
                  }
                  onClick={() => sync({ action: "move", cursor: i })}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="row-between">
              <small>Section answered</small>
              <small>
                {answered} / {a.questions.length}
              </small>
            </div>
            <div className="meter">
              <i
                style={{ width: percent(answered, a.questions.length) + "%" }}
              />
            </div>
            <p>
              {answered + a.answeredBefore} of {a.questionCount} answered
              overall
            </p>
            <button
              className="subtle-btn"
              disabled={locked}
              onClick={() => setConfirm(true)}
            >
              <Flag size={15} />
              Finish section
            </button>
          </section>
        </aside>
      </div>
      <Modal
        open={confirm}
        onOpenChange={setConfirm}
        title={
          a.section === a.sectionCount - 1
            ? "Finish this exam?"
            : "Finish this section?"
        }
        description={
          "You have answered " +
          answered +
          " of " +
          a.questions.length +
          " questions in " +
          a.sectionName +
          ". Submitting locks this section and its remaining time."
        }
      >
        <div className="dialog-actions">
          <Button variant="outline" onClick={() => setConfirm(false)}>
            Keep working
          </Button>
          <Button disabled={locked} onClick={() => sync({ action: "finish" })}>
            <ShieldCheck size={16} />
            {a.section === a.sectionCount - 1
              ? "Submit exam"
              : "Submit section"}
          </Button>
        </div>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
      </Modal>
    </>
  );
}
