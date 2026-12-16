import Link from "next/link";
import {
  GraduationCap,
  Play,
  Layers3,
  Timer,
  BookOpen,
  BookOpenCheck,
  Atom,
  FlaskConical,
  Binary,
  Sigma,
  Dna,
  Check,
  Plus,
  NotebookPen,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";
import { Header } from "./header";
import { Brand } from "./brand";
import { HeroFigure } from "./hero-figure";
import { WorkspacePreview } from "./preview";
import { Button } from "./ui/button";
import type { ExamCard } from "@/lib/types";
import plans from "@/data/plans.json";
const topics: Record<string, { icon: typeof BookOpen; description: string }> = {
  "Reading and comprehension": {
    icon: BookOpen,
    description:
      "Read original passages and identify evidence, implied meaning and the writer’s point of view.",
  },
  Mathematics: {
    icon: Sigma,
    description:
      "Work with numbers, functions, geometry, algebra, probability and statistics.",
  },
  "Reasoning on texts and data": {
    icon: Binary,
    description:
      "Interpret data, test conclusions and reason from evidence in short texts and tables.",
  },
  Biology: {
    icon: Dna,
    description:
      "Review cells, biological molecules, inheritance and the organisation of living systems.",
  },
  Chemistry: {
    icon: FlaskConical,
    description:
      "Practise atomic structure, chemical bonds, reactions and solutions.",
  },
  Physics: {
    icon: Atom,
    description:
      "Apply models of motion, forces, energy, electricity and waves to original problems.",
  },
};
const faqs = [
  [
    "What is the CEnT-S?",
    "The CEnT-S is an English-language CISIA admissions test used by some Italian universities for science-related degrees. Check the admissions notice for your chosen course to confirm its requirements.",
  ],
  [
    "Can I try a mock exam for free?",
    "Yes. Start with the short Quick Check or take the full rehearsal. Both include section timers, saved answers and a review of your results.",
  ],
  [
    "What happens if I close a mock exam?",
    "Your choices are saved after each selection. Return in the same browser and open your dashboard to resume. Section clocks keep running while you are away.",
  ],
  [
    "How is my practice score calculated?",
    "Your review shows a raw practice score based on the marking rules for that mock. Only CISIA calculates the official normalised score after its testing period.",
  ],
  [
    "Is CENT.GG affiliated with CISIA?",
    "CENT.GG is an independent educational platform. Its practice questions and explanations are original materials created for this workspace.",
  ],
];
export function Landing({ full }: { full: ExamCard }) {
  return (
    <>
      <Header />
      <main id="main" className="site-container">
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-kicker">
              <i /> CEnT-S EXAM PREPARATION
            </span>
            <h1>
              Your exam.
              <br />
              <em>Your next level.</em>
            </h1>
            <p>
              The study workspace for the CEnT-S. Build your skills, take timed
              mock exams, and prepare for university in Italy.
            </p>
            <div className="hero-actions">
              <Button asChild>
                <Link href="/mock-exams">
                  <GraduationCap size={18} />
                  Start practicing
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/mock-exams?exam=full-rehearsal">
                  <Play size={15} />
                  Try free mock exam
                </Link>
              </Button>
            </div>
            <div className="hero-facts">
              <span>
                <Layers3 />
                {full.sections.length} exam sections
              </span>
              <i />
              <span>
                <BookOpenCheck />
                {full.questions} questions
              </span>
              <i />
              <span>
                <Timer />
                {full.minutes} minutes
              </span>
            </div>
          </div>
          <HeroFigure />
        </section>
        <WorkspacePreview />
        <section className="features section-pad">
          <div className="section-intro">
            <div className="overline">
              <span className="label-rule" />
              THE PLATFORM
            </div>
            <h2>Make every session count.</h2>
          </div>
          <div className="feature-grid">
            {(
              [
                [
                  Timer,
                  "Rehearse the timing",
                  "Work within each section’s time limit and learn when to move on.",
                ],
                [
                  NotebookPen,
                  "Understand each answer",
                  "Review the reasoning behind every question after you finish.",
                ],
                [
                  ChartNoAxesColumnIncreasing,
                  "Study your progress",
                  "Use your results to find weak topics and plan your next session.",
                ],
              ] as const
            ).map(([Icon, title, description]) => {
              return (
                <article className="feature" key={title}>
                  <Icon />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section id="subjects" className="split-section section-pad">
          <div className="section-intro">
            <div className="overline">
              <span className="label-rule" /> EXAM SECTIONS
            </div>
            <h2>Know the syllabus.</h2>
            <p>
              Explore the six sections of the CEnT-S and the skills covered in
              the full rehearsal.
            </p>
            <a
              className="text-link"
              href="https://cisiaonline.it/en/cent/cent-s/structure-and-syllabus"
              target="_blank"
              rel="noreferrer"
            >
              Read the CISIA syllabus
            </a>
          </div>
          <div className="accordions">
            {full.sections.map((s) => {
              const info = topics[s.name];
              const Icon = info?.icon || BookOpen;
              return (
                <details key={s.name}>
                  <summary>
                    <Icon className="accent" size={18} />
                    <strong>{s.name}</strong>
                    <span className="subject-meta">
                      {s.count} Q · {s.minutes} min
                    </span>
                    <Plus size={16} />
                  </summary>
                  <p>{info?.description}</p>
                </details>
              );
            })}
          </div>
        </section>
        <section id="pricing" className="section-pad">
          <div className="section-intro">
            <div className="overline">
              <span className="label-rule" /> PRICING
            </div>
            <h2>Choose your study plan.</h2>
          </div>
          <div className="plan-grid">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={"plan " + (plan.available ? "available" : "")}
              >
                <div className="plan-top">
                  <h3>{plan.name}</h3>
                  {!plan.available && <span>Planned</span>}
                </div>
                <div className="plan-price">
                  {plan.price === 0 ? "Free" : "€" + plan.price.toFixed(2)}{" "}
                  <small>{plan.term}</small>
                </div>
                <ul>
                  {plan.features.map((x) => (
                    <li key={x}>
                      <Check size={14} />
                      {x}
                    </li>
                  ))}
                </ul>
                {plan.available ? (
                  <Button asChild variant="outline">
                    <Link href="/mock-exams">Start practicing</Link>
                  </Button>
                ) : (
                  <p className="plan-note">
                    Subscriptions open in a later release.
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
        <section id="faq" className="split-section section-pad">
          <div className="section-intro">
            <div className="overline">
              <span className="label-rule" /> FAQ
            </div>
            <h2>Common questions.</h2>
          </div>
          <div className="accordions">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  <strong>{q}</strong>
                  <Plus size={16} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="site-container footer-inner">
          <div>
            <Brand />
            <p>
              Independent exam preparation. CENT.GG is not affiliated with
              CISIA.
            </p>
          </div>
          <nav>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/mock-exams">Mock exams</Link>
            <Link href="/#faq">FAQ</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
