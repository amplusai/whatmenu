import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/?login=failed`);
  }

  const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.KAKAO_CLIENT_ID!,
      client_secret: process.env.KAKAO_CLIENT_SECRET ?? "",
      redirect_uri: process.env.KAKAO_REDIRECT_URI!,
      code,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(`${origin}/?login=failed`);
  }

  const { access_token } = await tokenRes.json();

  const profileRes = await fetch("https://kapi.kakao.com/v2/user/me", {
    headers: { Authorization: `Bearer ${access_token}` },
  });

  if (!profileRes.ok) {
    return NextResponse.redirect(`${origin}/?login=failed`);
  }

  const profile = await profileRes.json();
  const kakaoId = String(profile.id);
  const nickname: string =
    profile.kakao_account?.profile?.nickname ?? "사용자";
  const profileImage: string | null =
    profile.kakao_account?.profile?.profile_image_url ?? null;

  const user = await prisma.user.upsert({
    where: { kakaoId },
    update: { nickname, profileImage },
    create: { kakaoId, nickname, profileImage },
  });

  await createSession(user.id);

  return NextResponse.redirect(origin);
}
