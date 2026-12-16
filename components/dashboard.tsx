"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ListChecks,
  Target,
  FileCheck2,
  CalendarDays,
  Play,
  History as HistoryIcon,
  Plus,
  Layers3,
  ClipboardList,
} from "lucide-react";
import { Button } from "./ui/button";
import { Modal } from "./ui/dialog";
import { StudyChart } from "./study-chart";
import { api, percent } from "@/lib/client";
import type { DashboardData } from "@/lib/types";
export function Dashboard({ data }: { data: DashboardData }) {
  const [date, setDate] = useState(data.date);
  const [draft, setDraft] = useState(data.date ?? "");
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const today = new Date();
  const calendarDay = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const remaining = date ? (Date.parse(date) - calendarDay) / 86400000 : null;
  async function saveDate(value: string | null) {
    setBusy(true);
    setError("");
    try {
      await api("date", "POST", { date: value });
      setDate(value);
      setModal(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="overline">
            <span className="label-rule" />
            STUDY WORKSPACE
          </div>
          <h1>Study overview</h1>
          <p>Your preparation at a glance.</p>
        </div>
        <Button asChild>
          <Link href="/mock-exams">
            <Play size={16} />
            Practice now
          </Link>
        </Button>
      </div>
      {data.active.map((a) => (
        <div className="resume-banner" key={a.id}>
          <div>
            <div className="overline">IN PROGRESS</div>
            <h3>{a.title}</h3>
            <p>Current section · {a.section}</p>
          </div>
          <Button asChild size="sm">
            <Link href={"/exam/" + a.id}>Resume exam</Link>
          </Button>
        </div>
      ))}
      <div className="actual-stats">
        {[
          {
            label: "Questions answered",
            value: data.answered,
            icon: ListChecks,
            tone: "lime",
          },
          {
            label: "Answer accuracy",
            value: data.answered
              ? percent(data.correct, data.answered) + "%"
              : "—",
            icon: Target,
            tone: "blue",
          },
          {
            label: "Mocks completed",
            value: data.history.length,
            icon: FileCheck2,
            tone: "purple",
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className={"stat-card " + tone}>
            <div className="stat-label">
              <span className="stat-icon">
                <Icon size={17} />
              </span>
              {label}
            </div>
            <div className="stat-numbers">
              <b>{value}</b>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="stack">
          <StudyChart history={data.history} />
          <section className="panel">
            <h3>Section performance</h3>
            <div className="subject-bars">
              {data.subjects.map((s) => (
                <div key={s.name}>
                  <div className="row-between">
                    <span>{s.name}</span>
                    <small>
                      {s.answered
                        ? percent(s.correct, s.answered) + "%"
                        : "No answers"}
                    </small>
                  </div>
                  <div className="meter">
                    <i
                      style={{ width: percent(s.correct, s.answered) + "%" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="stack">
          <section className="panel">
            <div className="panel-symbol">
              <CalendarDays size={19} />
            </div>
            <h3>Exam countdown</h3>
            {remaining !== null ? (
              <>
                <div className="big-metric">
                  {remaining === 0 ? "Today" : Math.abs(remaining) + " days"}
                </div>
                <p>
                  {remaining < 0 ? "Since" : "Until"} {date}
                </p>
              </>
            ) : (
              <p>Set your exam date to see how much study time you have.</p>
            )}
            <button
              className="subtle-btn"
              onClick={() => {
                setDraft(date ?? "");
                setError("");
                setModal(true);
              }}
            >
              <CalendarDays size={14} />
              {date ? "Edit exam date" : "Set exam date"}
            </button>
          </section>
          <section className="panel">
            <div className="panel-symbol">
              <Layers3 size={19} />
            </div>
            <h3>Question bank coverage</h3>
            <div className="big-metric">
              {percent(data.covered, data.totalBank)}%
            </div>
            <div className="meter">
              <i
                style={{ width: percent(data.covered, data.totalBank) + "%" }}
              />
            </div>
            <p>
              {data.covered} of {data.totalBank} distinct questions answered in
              completed mocks.
            </p>
          </section>
          <section className="panel">
            <h3>Topics to revisit</h3>
            {data.weak.length ? (
              <ul className="clean-list">
                {data.weak.map((w) => (
                  <li key={w.topic}>
                    {w.topic}
                    <small>{w.missed} missed</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Topics appear here when a completed mock contains an incorrect
                answer.
              </p>
            )}
          </section>
        </div>
      </div>
      <section id="history" className="panel">
        <div className="section-heading">
          <h3>Exam history</h3>
          <HistoryIcon size={18} />
        </div>
        {data.history.length ? (
          <div className="history-list">
            {data.history.map((h) => (
              <Link href={"/results/" + h.id} key={h.id}>
                <span>
                  <b>{h.title}</b>
                  <small>
                    {new Date(h.finished).toLocaleDateString("en-GB", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </small>
                </span>
                <span>
                  {h.score} / {h.maximum}
                  <small>Raw score</small>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <ClipboardList />
            <p>Your completed mock exams and reviews will appear here.</p>
            <Link className="text-link" href="/mock-exams">
              Browse mock exams
            </Link>
          </div>
        )}
      </section>
      <Modal
        open={modal}
        onOpenChange={setModal}
        title="Set your exam date"
        description="Choose the date of your university entrance exam."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (draft) void saveDate(draft);
          }}
        >
          <label className="field-label">
            Exam date
            <input
              type="date"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              required
            />
          </label>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <div className="dialog-actions">
            {date && (
              <Button
                variant="ghost"
                type="button"
                disabled={busy}
                onClick={() => saveDate(null)}
              >
                Clear date
              </Button>
            )}
            <Button disabled={busy}>
              <Plus size={15} />
              Save date
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
