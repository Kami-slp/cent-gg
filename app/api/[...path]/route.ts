import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db, catalogue, Fault } from "@/lib/server/store";
import {
  startAttempt,
  getAttempt,
  changeAttempt,
  getResult,
  dashboard,
} from "@/lib/server/attempts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ path: string[] }> };
const rateWindows = new Map<string, { until: number; count: number }>();
function rate(key: string, maximum: number) {
  const now = Date.now();
  if (rateWindows.size > 1024)
    for (const [k, v] of rateWindows) if (v.until <= now) rateWindows.delete(k);
  let item = rateWindows.get(key);
  if (!item || item.until <= now) {
    item = { until: now + 60000, count: 0 };
    rateWindows.set(key, item);
  }
  if (++item.count > maximum)
    throw new Fault(429, "Too many requests. Try again in a minute.");
}
async function handle(req: NextRequest, ctx: Context) {
  try {
    const { path } = await ctx.params;
    const [resource, id] = path;
    const method = req.method;
    const write = method !== "GET";
    if (write) {
      const origin = req.headers.get("origin");
      if (
        origin !== req.nextUrl.protocol + "//" + req.headers.get("host") ||
        !req.headers.get("content-type")?.startsWith("application/json")
      )
        throw new Fault(403, "A same-origin JSON request is required.");
    }
    const previous = req.cookies.get("cent_workspace")?.value;
    const valid = previous && /^[a-f0-9]{64}$/.test(previous);
    const token = valid ? previous : randomBytes(32).toString("hex");
    const owner = createHash("sha256").update(token).digest("hex");
    if (write) {
      rate(valid ? owner : "new-workspaces", 180);
      if (resource === "attempts" && !id) rate("start:" + owner, 15);
    }
    let body: Record<string, unknown> = {};
    if (write) {
      const raw = await req.text();
      if (raw.length > 4096) throw new Fault(413, "This request is too large.");
      try {
        body = JSON.parse(raw);
      } catch {
        throw new Fault(422, "Invalid JSON.");
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Fault(422, "Invalid request.");
      db()
        .prepare("INSERT OR IGNORE INTO workspaces(owner) VALUES(?)")
        .run(owner);
    }
    let payload: unknown;
    if (path.length === 1 && resource === "exams" && !write)
      payload = catalogue();
    else if (path.length === 1 && resource === "dashboard" && !write)
      payload = dashboard(owner);
    else if (path.length === 1 && resource === "date" && method === "POST") {
      const d = body.date;
      if (
        d !== null &&
        (typeof d !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
          !Number.isFinite(Date.parse(d)) ||
          new Date(d).toISOString().slice(0, 10) !== d)
      )
        throw new Fault(422, "Choose a valid exam date.");
      db()
        .prepare("UPDATE workspaces SET exam_date=? WHERE owner=?")
        .run(d, owner);
      payload = { date: d };
    } else if (
      path.length === 1 &&
      resource === "attempts" &&
      method === "POST" &&
      typeof body.examId === "string"
    )
      payload = startAttempt(owner, body.examId);
    else if (path.length === 2 && resource === "attempts" && !write)
      payload = getAttempt(owner, id);
    else if (path.length === 2 && resource === "attempts" && method === "PATCH")
      payload = changeAttempt(owner, id, body);
    else if (path.length === 2 && resource === "results" && !write)
      payload = getResult(owner, id);
    else throw new Fault(404, "Page not found.");
    const res = NextResponse.json(payload, {
      headers: { "Cache-Control": "private, no-store" },
    });
    if (write && !valid)
      res.cookies.set("cent_workspace", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: req.nextUrl.protocol === "https:",
        path: "/",
        maxAge: 365 * 86400,
      });
    return res;
  } catch (error) {
    if (!(error instanceof Fault))
      console.error("Workspace request failed", error);
    return NextResponse.json(
      {
        error:
          error instanceof Fault
            ? error.message
            : "The workspace could not complete this request.",
      },
      {
        status: error instanceof Fault ? error.status : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
export { handle as GET, handle as POST, handle as PATCH };
