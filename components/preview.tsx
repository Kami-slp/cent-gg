"use client";
import Link from "next/link";
import { useState } from "react";
import {
  LockKeyhole,
  LayoutDashboard,
  LibraryBig,
  History,
  ChartNoAxesColumnIncreasing,
  ListChecks,
  Target,
  FileCheck2,
  ChevronDown,
  CalendarDays,
  Monitor,
  Activity,
} from "lucide-react";
import { Brand } from "./brand";
const weekly = [
  {
    label: "Questions answered",
    value: "128",
    icon: ListChecks,
    tone: "lime",
    points: [5, 5, 8, 6, 13, 10, 16, 12, 20, 18, 25, 25],
  },
  {
    label: "Answer accuracy",
    value: "82%",
    icon: Target,
    tone: "blue",
    points: [6, 10, 10, 8, 15, 12, 15, 15, 21, 19, 25, 28],
  },
  {
    label: "Mocks completed",
    value: "4",
    icon: FileCheck2,
    tone: "purple",
    points: [5, 5, 5, 10, 10, 10, 16, 16, 16, 22, 22, 28],
  },
];
export function Spark({ points }: { points: number[] }) {
  return (
    <svg className="spark" viewBox="0 0 92 34" fill="none" aria-hidden="true">
      <polyline
        points={points.map((y, i) => i * 8 + "," + (32 - y)).join(" ")}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function WorkspacePreview() {
  const [period, setPeriod] = useState("7");
  return (
    <div className="preview-window" id="platform">
      <div className="window-toolbar">
        <div className="window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span className="window-address">
          <LockKeyhole size={11} /> cent.gg / dashboard
        </span>
        <span className="preview-tag">
          <i /> Sample workspace
        </span>
      </div>
      <div className="preview-body">
        <aside className="preview-side">
          <Brand compact />
          <p className="overline">WORKSPACE</p>
          <nav>
            {(
              [
                [LayoutDashboard, "Overview", "/dashboard"],
                [LibraryBig, "Mock exams", "/mock-exams"],
                [History, "Exam history", "/dashboard#history"],
                [
                  ChartNoAxesColumnIncreasing,
                  "Performance",
                  "/dashboard#performance",
                ],
              ] as const
            ).map(([Icon, label, href]) => {
              return (
                <Link
                  key={href}
                  className={label === "Overview" ? "active" : ""}
                  href={href}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="preview-main">
          <div className="preview-heading">
            <div>
              <div className="overline">
                <span className="label-rule" /> STUDY WORKSPACE
              </div>
              <h2>Study overview</h2>
              <p>Your preparation at a glance.</p>
            </div>
            <label className="period-control">
              <CalendarDays size={14} />
              <select
                aria-label="Sample dashboard time range"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </div>
          <div className="preview-stats">
            {weekly.map(({ label, value, icon: Icon, tone, points }, i) => (
              <div className={"preview-stat " + tone} key={label}>
                <div className="stat-label">
                  <span className="stat-icon">
                    <Icon size={15} />
                  </span>
                  {label}
                </div>
                <div className="stat-numbers">
                  <b>{period === "7" ? value : ["304", "79%", "9"][i]}</b>
                  <Spark
                    points={
                      period === "7" ? points : [...points.slice(2), 24, 29]
                    }
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="preview-bottom">
            <span>
              <Activity size={15} /> Accuracy trend
            </span>
            <Link href="/dashboard">
              <Monitor size={14} /> Open workspace
            </Link>
          </div>
          <div
            className="sample-chart"
            aria-label={
              period === "7"
                ? "Sample accuracy rose from 62 to 86 percent in one week."
                : "Sample accuracy rose from 54 to 87 percent in one month."
            }
            role="img"
          >
            <div className="sample-scale">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
            </div>
            <div className="sample-plot">
              <svg
                viewBox="0 0 720 90"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d={
                    period === "7"
                      ? "M0 68L120 51L240 56L360 32L480 42L600 20L720 25"
                      : "M0 83L120 65L240 72L360 40L480 50L600 34L720 23"
                  }
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="sample-axis">
                {(period === "7"
                  ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                  : [
                      "Day 1",
                      "Day 5",
                      "Day 10",
                      "Day 15",
                      "Day 20",
                      "Day 25",
                      "Day 30",
                    ]
                ).map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
