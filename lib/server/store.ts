import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Seed, ExamDefinition, FullQuestion, ExamCard } from "../types";

const state = globalThis as typeof globalThis & { centDatabase?: DatabaseSync };
export function db() {
  if (state.centDatabase) return state.centDatabase;
  const path = process.env.CENT_DB_PATH || join(".local", "cent.sqlite");
  mkdirSync(dirname(path), { recursive: true });
  const connection = new DatabaseSync(path);
  connection.exec(`
    PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS subjects(id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS questions(id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id), content TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS exams(id TEXT PRIMARY KEY, definition TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS workspaces(owner TEXT PRIMARY KEY, exam_date TEXT);
    CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(owner), exam_id TEXT NOT NULL REFERENCES exams(id), data TEXT NOT NULL, finished INTEGER);
    CREATE INDEX IF NOT EXISTS attempts_by_owner ON attempts(owner, finished);
    CREATE UNIQUE INDEX IF NOT EXISTS active_exam ON attempts(owner, exam_id) WHERE finished IS NULL;
  `);
  connection.exec("BEGIN IMMEDIATE");
  try {
    if (!connection.prepare("SELECT id FROM exams LIMIT 1").get()) {
      const seed: Seed = JSON.parse(
        readFileSync(join(process.cwd(), "data", "seed.json"), "utf8").replace(
          /^\uFEFF/,
          "",
        ),
      );
      for (const subject of seed.subjects) {
        connection
          .prepare("INSERT INTO subjects VALUES (?,?)")
          .run(subject.id, subject.name);
        for (const question of subject.questions)
          connection
            .prepare("INSERT INTO questions VALUES (?,?,?)")
            .run(question.id, subject.id, JSON.stringify(question));
      }
      for (const exam of seed.exams)
        connection
          .prepare("INSERT INTO exams VALUES (?,?)")
          .run(exam.id, JSON.stringify(exam));
    }
    connection.exec("COMMIT");
  } catch (error) {
    connection.exec("ROLLBACK");
    connection.close();
    throw error;
  }
  state.centDatabase = connection;
  return connection;
}
export function transaction<T>(work: () => T) {
  const connection = db();
  connection.exec("BEGIN IMMEDIATE");
  try {
    const value = work();
    connection.exec("COMMIT");
    return value;
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}
export class Fault extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function examDefinition(id: string): ExamDefinition {
  const row = db().prepare("SELECT definition FROM exams WHERE id=?").get(id);
  if (!row) throw new Fault(404, "This exam could not be found.");
  return JSON.parse(String(row.definition));
}
export function sectionName(id: string) {
  return String(
    db().prepare("SELECT name FROM subjects WHERE id=?").get(id)?.name ?? id,
  );
}
export function fullQuestion(id: string): FullQuestion {
  const row = db().prepare("SELECT content FROM questions WHERE id=?").get(id);
  if (!row) throw new Error("Missing question in the exam definition");
  return JSON.parse(String(row.content));
}
export function catalogue(): ExamCard[] {
  return db()
    .prepare("SELECT definition FROM exams ORDER BY rowid")
    .all()
    .map((row) => {
      const {
        sections,
        scoring: _scoring,
        ...exam
      }: ExamDefinition = JSON.parse(String(row.definition));
      return {
        ...exam,
        questions: sections.reduce((n, s) => n + s.questionIds.length, 0),
        minutes: sections.reduce((n, s) => n + s.minutes, 0),
        sections: sections.map((s) => ({
          name: sectionName(s.subjectId),
          count: s.questionIds.length,
          minutes: s.minutes,
        })),
      };
    });
}
