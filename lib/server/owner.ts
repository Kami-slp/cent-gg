import "server-only";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
export async function currentOwner() {
  const token = (await cookies()).get("cent_workspace")?.value;
  return token && /^[a-f0-9]{64}$/.test(token)
    ? createHash("sha256").update(token).digest("hex")
    : "anonymous";
}
