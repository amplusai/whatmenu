import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { anthropic } from "@/lib/anthropic";

export async function POST(request: Request) {
  const { craving, mood, withWhom, exclude, image } = await request.json();
  const excludeList: string[] = Array.isArray(exclude) ? exclude : [];

  if (!image?.data || !image?.mediaType) {
    return NextResponse.json(
      { error: "냉장고 사진을 먼저 업로드해주세요." },
      { status: 400 },
    );
  }

  const isAiChoice = craving === "🤖 AI에게 맡기기";

  const promptText = `첨부된 냉장고 사진을 보고 실제로 보이는 재료들을 먼저 파악한 다음, 그 재료들로 만들 수 있는 메뉴를 추천해줘. 소금, 식용유, 간장, 설탕, 마늘, 후추, 고춧가루 같은 기본 조미료는 냉장고에 안 보여도 있다고 가정해도 좋아. 사진에 없는 특별한 재료가 꼭 필요한 메뉴는 추천하지 마.

- 당기는 음식: ${isAiChoice ? "특정 취향 없음 (사진 속 재료만 보고 네가 가장 잘 어울린다고 판단하는 메뉴를 자유롭게 골라줘)" : craving || "상관없음"}
- 오늘 기분: ${mood || "상관없음"}
- 함께 먹는 사람: ${withWhom || "상관없음"}
${excludeList.length > 0 ? `- 이미 추천했던 메뉴이니 다음은 제외하고 추천해줘: ${excludeList.join(", ")}` : ""}

한국 가정식 위주로 사진 속 재료로 실제로 만들 수 있는 메뉴 3개를 추천해줘. 각 메뉴마다 title(메뉴 이름), matchRate(0~100 사이의 일치율 정수), cookingTime(예상 조리 시간, 예: "25분"), reason(추천 이유를 한 문장으로, 사진 속 어떤 재료를 활용하는지 언급)을 포함해서 알려줘. matchRate가 높은 순서로 정렬해줘.`;

  const content: Anthropic.MessageParam["content"] = [
    {
      type: "image",
      source: {
        type: "base64",
        media_type: image.mediaType,
        data: image.data,
      },
    },
    { type: "text", text: promptText },
  ];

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
    messages: [{ role: "user", content }],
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
