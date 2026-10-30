import { NextResponse } from "next/server";

export function GET() {
  const url = new URL("https://kauth.kakao.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.KAKAO_CLIENT_ID!);
  url.searchParams.set("redirect_uri", process.env.KAKAO_REDIRECT_URI!);
  url.searchParams.set("response_type", "code");

  return NextResponse.redirect(url);
}
