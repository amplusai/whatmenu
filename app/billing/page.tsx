"use client";

import { useEffect, useState } from "react";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";

type Me = {
  id: string;
  nickname: string;
  plan: "FREE" | "PLUS";
} | null;

export default function BillingPage() {
  const [me, setMe] = useState<Me>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setMe(data.user));
  }, []);

  const handleSubscribe = async () => {
    if (!me) {
      window.location.href = "/api/auth/kakao/login";
      return;
    }

    setLoading(true);
    setError("");
    try {
      const tossPayments = await loadTossPayments(
        process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!,
      );
      const payment = tossPayments.payment({ customerKey: me.id });
      const origin = window.location.origin;

      await payment.requestBillingAuth({
        method: "CARD",
        successUrl: `${origin}/billing/success`,
        failUrl: `${origin}/billing?error=failed`,
      });
    } catch {
      setError("결제창을 여는 데 실패했습니다. 다시 시도해주세요.");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 bg-orange-50 px-5">
      <div className="w-full rounded-3xl bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-xl font-bold text-gray-900">
          whatmenu Plus
        </h1>
        <p className="mb-4 text-sm text-gray-500">
          하루 추천 횟수 제한 없이, 언제든 AI 메뉴 추천을 받아보세요.
        </p>
        <p className="mb-6 text-2xl font-bold text-orange-600">
          월 4,900원
        </p>

        {me?.plan === "PLUS" ? (
          <p className="text-center text-sm font-bold text-orange-600">
            이미 Plus 회원입니다.
          </p>
        ) : (
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-md active:scale-95 disabled:opacity-60"
          >
            {loading ? "처리 중..." : me ? "구독하기" : "카카오 로그인 후 구독하기"}
          </button>
        )}

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      </div>
    </main>
  );
}
