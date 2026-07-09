import { NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";

export async function POST(request: Request) {
  const { craving, mood, withWhom, exclude } = await request.json();
  const excludeList: string[] = Array.isArray(exclude) ? exclude : [];

  const response = await anthropic.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 2048,
    output_config: {
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  matchRate: { type: "integer" },
                  cookingTime: { type: "string" },
                  reason: { type: "string" },
                },
                required: ["title", "matchRate", "cookingTime", "reason"],
                additionalProperties: false,
              },
            },
          },
          required: ["recommendations"],
          additionalProperties: false,
        },
      },
    },
    messages: [
      {
        role: "user",
        content: `사용자가 오늘 먹고 싶은 메뉴를 추천해줘.
- 당기는 음식: ${craving || "상관없음"}
- 오늘 기분: ${mood || "상관없음"}
- 함께 먹는 사람: ${withWhom || "상관없음"}
${excludeList.length > 0 ? `- 이미 추천했던 메뉴이니 다음은 제외하고 추천해줘: ${excludeList.join(", ")}` : ""}

한국 가정식 위주로 서로 다른 메뉴 3개를 추천해줘. 각 메뉴마다 title(메뉴 이름), matchRate(0~100 사이의 일치율 정수), cookingTime(예상 조리 시간, 예: "25분"), reason(추천 이유를 한 문장으로)을 포함해서 알려줘. matchRate가 높은 순서로 정렬해줘.`,
      },
    ],
  });

  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") {
    return NextResponse.json(
      { error: "추천을 생성하지 못했습니다." },
      { status: 502 },
    );
  }

  const parsed = JSON.parse(block.text);
  return NextResponse.json(parsed);
}
