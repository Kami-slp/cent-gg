"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Box, Crosshair } from "lucide-react";
const models = [
  {
    name: "Torus knot",
    topic: "Parametric geometry",
    file: "knot",
    alt: "A three-dimensional lime trefoil knot with a fine coordinate mesh",
  },
  {
    name: "Wave surface",
    topic: "Wave mechanics",
    file: "wave",
    alt: "A three-dimensional gridded wave surface",
  },
  {
    name: "Atomic orbitals",
    topic: "Atomic structure",
    file: "atom",
    alt: "A stylised three-dimensional orbital model surrounding an atomic nucleus",
  },
];
export function HeroFigure() {
  const [index, setIndex] = useState(0);
  const model = models[index];
  const number = String(index + 1).padStart(2, "0");
  return (
    <figure className="model-frame">
      <div className="plot-area">
        <div className="plot-toolbar">
          <span>
            <Crosshair size={13} /> SUBJECT EXPLORER
          </span>
          <span>MODEL_{number}</span>
        </div>
        <span className="plot-cross cross-tl" aria-hidden="true" />
        <span className="plot-cross cross-tr" aria-hidden="true" />
        <span className="plot-cross cross-bl" aria-hidden="true" />
        <span className="plot-cross cross-br" aria-hidden="true" />
        <img
          key={model.file}
          className="model-img"
          src={"/art/" + model.file + ".webp"}
          alt={model.alt}
          fetchPriority={index === 0 ? "high" : "auto"}
          width="840"
          height="650"
        />
        <svg className="axis" viewBox="0 0 53 46" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M20 29V10M20 29L38 35M20 29L8 36" />
          </g>
          <g fill="currentColor" fontSize="8" fontFamily="monospace">
            <text x="17" y="8">
              z
            </text>
            <text x="41" y="39">
              x
            </text>
            <text x="1" y="41">
              y
            </text>
          </g>
        </svg>
      </div>
      <figcaption>
        <div className="model-title" aria-live="polite">
          <Box size={19} />
          <b>{model.name}</b>
          <span className="model-topic">/ &nbsp; {model.topic}</span>
        </div>
        <div className="model-controls">
          <button
            aria-label="Previous model"
            onClick={() => setIndex((index + 2) % 3)}
          >
            <ChevronLeft size={16} />
          </button>
          <span>{number} / 03</span>
          <button
            aria-label="Next model"
            onClick={() => setIndex((index + 1) % 3)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
