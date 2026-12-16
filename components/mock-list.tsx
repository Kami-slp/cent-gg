"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock3, ListChecks, Layers3, Play } from "lucide-react";
import { api } from "@/lib/client";
import type { ExamCard, DashboardData, AttemptState } from "@/lib/types";
import { Button } from "./ui/button";
import { Modal } from "./ui/dialog";
export function MockList({
  exams,
  data,
  initial,
}: {
  exams: ExamCard[];
  data: DashboardData;
  initial?: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState(exams.find((e) => e.id === initial));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function start() {
    if (!selected || pending) return;
    setError("");
    setPending(true);
    try {
      const a = await api<AttemptState>("attempts", "POST", {
        examId: selected.id,
      });
      router.push("/exam/" + a.id);
    } catch (e) {
      setError((e as Error).message);
      setPending(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="overline">
            <span className="label-rule" />
            EXAM LIBRARY
          </div>
          <h1>Mock exams</h1>
          <p>Choose a short practice session or rehearse the full CEnT-S.</p>
        </div>
      </div>
      <div className="exam-grid">
        {exams.map((exam) => {
          const active = data.active.find((a) => a.examId === exam.id);
          const previous = data.history.find((h) => h.examId === exam.id);
          return (
            <article className="exam-card" key={exam.id}>
              <div className="exam-art">
                <span className="tag">
                  {exam.access === "free" ? "Free access" : "Premium"}
                </span>
                <img
                  alt=""
                  width="160"
                  height="130"
                  src={
                    exam.id === "quick-check"
                      ? "/art/wave.webp"
                      : "/art/knot.webp"
                  }
                />
              </div>
              <div className="exam-card-body">
                <div className="overline">
                  {exam.difficulty} ·{" "}
                  {active
                    ? "In progress"
                    : previous
                      ? "Completed"
                      : "Not started"}
                </div>
                <h2>{exam.title}</h2>
                <p>{exam.description}</p>
                <div className="exam-meta">
                  <span>
                    <ListChecks />
                    {exam.questions} questions
                  </span>
                  <span>
                    <Clock3 />
                    {exam.minutes} min
                  </span>
                  <span>
                    <Layers3 />
                    {exam.sections.length} sections
                  </span>
                </div>
                <div className="exam-card-foot">
                  {active ? (
                    <Button asChild size="sm">
                      <Link href={"/exam/" + active.id}>Resume exam</Link>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        setError("");
                        setSelected(exam);
                      }}
                    >
                      <Play size={14} />
                      Exam details
                    </Button>
                  )}
                  {previous ? (
                    <Link
                      className="text-link"
                      href={"/results/" + previous.id}
                    >
                      Last score {previous.score}/{previous.maximum}
                    </Link>
                  ) : (
                    <small>No previous result</small>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <Modal
        open={!!selected}
        onOpenChange={(v) => {
          if (!v && !pending) setSelected(undefined);
        }}
        title={selected?.title ?? "Exam details"}
        description="Your clock starts when you begin. Answers save automatically. Once you finish a section, its answers are locked."
      >
        {selected && (
          <>
            <div className="section-list">
              {selected.sections.map((s) => (
                <div key={s.name}>
                  <b>{s.name}</b>
                  <span>
                    {s.count} Q · {s.minutes} min
                  </span>
                </div>
              ))}
            </div>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <Button
                variant="ghost"
                disabled={pending}
                onClick={() => setSelected(undefined)}
              >
                Cancel
              </Button>
              <Button disabled={pending} onClick={start}>
                <Play size={15} />
                {pending ? "Opening…" : "Begin exam"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
