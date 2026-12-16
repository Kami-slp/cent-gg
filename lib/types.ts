export type ScoreRules = {
  correct: number;
  incorrect: number;
  skipped: number;
};
export type Question = {
  id: string;
  topic: string;
  level: string;
  prompt: string;
  options: string[];
  stimulus?: string;
  formula?: string;
  image?: { src: string; alt: string };
  table?: { headers: string[]; rows: string[][] };
  graph?: {
    xLabel: string;
    yLabel: string;
    points: { x: number; y: number }[];
  };
};
export type FullQuestion = Question & { correct: number; explanation: string };
export type Subject = {
  id: string;
  name: string;
  shortName: string;
  minutes: number;
  questions: FullQuestion[];
};
export type ExamDefinition = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  access: "free" | "premium";
  sections: { subjectId: string; minutes: number; questionIds: string[] }[];
  scoring: ScoreRules;
  allowReviewWithinSection: boolean;
};
export type Seed = { subjects: Subject[]; exams: ExamDefinition[] };
export type ExamCard = Omit<ExamDefinition, "sections" | "scoring"> & {
  questions: number;
  minutes: number;
  sections: { name: string; minutes: number; count: number }[];
};
export type ActiveAttempt = {
  id: string;
  title: string;
  examId: string;
  status: "active";
  section: number;
  sectionCount: number;
  sectionName: string;
  questions: Question[];
  answers: Record<string, number>;
  cursor: number;
  deadline: number;
  remainingAfter: number;
  answeredBefore: number;
  questionCount: number;
  serverNow: number;
  allowReviewWithinSection: boolean;
};
export type Completed = { id: string; status: "complete" };
export type AttemptState = ActiveAttempt | Completed;
export type ReviewQuestion = FullQuestion & { answer: number | null };
export type ReviewSection = {
  name: string;
  questions: ReviewQuestion[];
  correct: number;
  incorrect: number;
  skipped: number;
  score: number;
};
export type Result = {
  id: string;
  title: string;
  examId: string;
  finished: number;
  duration: number;
  correct: number;
  incorrect: number;
  skipped: number;
  score: number;
  maximum: number;
  sections: ReviewSection[];
};
export type History = Omit<Result, "sections">;
export type DashboardData = {
  date: string | null;
  history: History[];
  active: { id: string; title: string; section: string; examId: string }[];
  totalBank: number;
  covered: number;
  answered: number;
  correct: number;
  subjects: { name: string; answered: number; correct: number }[];
  weak: { topic: string; missed: number }[];
};
