"use client";
import katex from "katex";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { Question } from "@/lib/types";
function Formula({ value }: { value: string }) {
  return (
    <span
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(value, {
          throwOnError: false,
          trust: false,
          output: "htmlAndMathml",
        }),
      }}
    />
  );
}
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\$[^$]+\$)/g)
        .map((segment, i) =>
          segment.startsWith("$") && segment.endsWith("$") ? (
            <Formula key={i} value={segment.slice(1, -1)} />
          ) : (
            segment
          ),
        )}
    </>
  );
}
export function QuestionContent({ q }: { q: Question }) {
  return (
    <div className="question-content">
      {q.stimulus && (
        <blockquote>
          <RichText text={q.stimulus} />
        </blockquote>
      )}
      {q.image && (
        <img className="question-image" src={q.image.src} alt={q.image.alt} />
      )}
      {q.table && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {q.table.headers.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {q.graph && (
        <figure className="question-graph">
          <figcaption>
            {q.graph.yLabel} by {q.graph.xLabel}
          </figcaption>
          <ResponsiveContainer width="100%" height={180} minWidth={0}>
            <LineChart
              data={q.graph.points}
              margin={{ top: 10, right: 22, bottom: 4, left: 0 }}
            >
              <CartesianGrid stroke="var(--line)" />
              <XAxis
                type="number"
                dataKey="x"
                domain={["dataMin", "dataMax"]}
                stroke="var(--dim)"
              />
              <YAxis dataKey="y" stroke="var(--dim)" />
              <Tooltip contentStyle={{ background: "var(--panel)" }} />
              <Line
                dataKey="y"
                stroke="var(--accent)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
          <details>
            <summary>View graph data</summary>
            <table>
              <thead>
                <tr>
                  <th>{q.graph.xLabel}</th>
                  <th>{q.graph.yLabel}</th>
                </tr>
              </thead>
              <tbody>
                {q.graph.points.map((p, i) => (
                  <tr key={i}>
                    <td>{p.x}</td>
                    <td>{p.y}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </figure>
      )}
      <h2>
        <RichText text={q.prompt} />
      </h2>
      {q.formula && (
        <div className="formula-block">
          <Formula value={q.formula} />
        </div>
      )}
    </div>
  );
}
