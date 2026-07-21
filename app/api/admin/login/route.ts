import { NextResponse } from "next/server";
import { checkAdminPassword, setAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const { password } = await request.json().catch(() => ({ password: "" }));

  if (!checkAdminPassword(password ?? "")) {
    return NextResponse.json({ error: "비밀번호가 올바르지 않습니다." }, { status: 401 });
  }

  await setAdminSession();
  return NextResponse.json({ ok: true });
}
