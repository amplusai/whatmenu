import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";

export async function POST(request: Request) {
  const { title } = await request.json();

  if (!title) {
    return NextResponse.json(
      { error: "메뉴 이름이 필요합니다." },
      { status: 400 },
    );
  }

  const response = await openai.responses.create({
    model: "gpt-5.1",
    input: `"${title}" 레시피를 알려줘. 2인분 기준 재료 목록과 번호가 매겨진 조리 순서를 한국어로 간결하게 정리해줘. 마크다운 형식으로 작성해줘.`,
  });

  return NextResponse.json({ recipe: response.output_text ?? "" });
}
