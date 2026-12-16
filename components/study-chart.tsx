"use client";
import { useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { ChevronDown } from "lucide-react";
import { percent } from "@/lib/client";
import type { History } from "@/lib/types";
export function StudyChart({ history }: { history: History[] }) {
  const [days, setDays] = useState("30");
  const start = new Date();
  start.setDate(start.getDate() - Number(days) + 1);
  start.setHours(0, 0, 0, 0);
  const groups = new Map<
    string,
    { label: string; correct: number; answered: number }
  >();
  for (const h of [...history]
    .reverse()
    .filter((h) => h.finished >= start.getTime())) {
    const label = new Date(h.finished).toLocaleDateString("en-GB", {
      month: "short",
      day: "numeric",
    });
    const point = groups.get(label) ?? { label, correct: 0, answered: 0 };
    point.correct += h.correct;
    point.answered += h.correct + h.incorrect;
    groups.set(label, point);
  }
  const data = Array.from(groups.values())
    .filter((p) => p.answered)
    .map((p) => ({ day: p.label, accuracy: percent(p.correct, p.answered) }));
  return (
    <section className="panel" id="performance">
      <div className="section-heading">
        <h3>Accuracy over time</h3>
        <label className="period-control">
          <select
            aria-label="Performance time range"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <ChevronDown size={13} />
        </label>
      </div>
      {data.length ? (
        <div className="data-chart">
          <ResponsiveContainer width="100%" height={195} minWidth={0}>
            <AreaChart
              data={data}
              margin={{ top: 15, right: 14, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                stroke="var(--line)"
                vertical={false}
                strokeDasharray="3 5"
              />
              <XAxis
                dataKey="day"
                stroke="var(--dim)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                stroke="var(--dim)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--panel)",
                  borderColor: "var(--line)",
                }}
                formatter={(v) => [String(v) + "%", "Accuracy"]}
              />
              <Area
                type="linear"
                dataKey="accuracy"
                stroke="var(--accent)"
                fill="var(--accent-soft)"
                dot={{ r: 4, fill: "var(--accent)" }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-chart">
          <span>No accuracy data in this period</span>
          <p>Answer questions and finish a mock to plot your results.</p>
        </div>
      )}
    </section>
  );
}
