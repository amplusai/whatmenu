import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";

export async function POST(request: Request) {
  const { title } = await request.json();

  if (!title) {
    return NextResponse.json(
      { error: "메뉴 이름이 필요합니다." },
      { status: 400 },
    );
  }

  const response = await anthropic.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `"${title}" 레시피를 알려줘. 2인분 기준 재료 목록과 번호가 매겨진 조리 순서를 한국어로 간결하게 정리해줘. 마크다운 형식으로 작성해줘.`,
      },
    ],
  });

  const block = response.content.find((b) => b.type === "text");
  const recipe = block && block.type === "text" ? block.text : "";

  return NextResponse.json({ recipe });
}
