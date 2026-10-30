"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"processing" | "done" | "error">(
    "processing",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    const authKey = searchParams.get("authKey");
    const customerKey = searchParams.get("customerKey");

    if (!authKey || !customerKey) {
      setStatus("error");
      setMessage("잘못된 접근입니다.");
      return;
    }

    fetch("/api/billing/issue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authKey, customerKey }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "구독 처리에 실패했습니다.");
        setStatus("done");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message);
      });
  }, [searchParams]);

  return (
    <div className="w-full rounded-3xl bg-white p-6 shadow-sm">
      {status === "processing" && (
        <p className="text-gray-500">구독을 처리하고 있어요...</p>
      )}
      {status === "done" && (
        <>
          <h1 className="mb-2 text-xl font-bold text-gray-900">
            구독이 완료됐어요!
          </h1>
          <p className="mb-6 text-sm text-gray-500">
            이제 whatmenu Plus로 무제한 추천을 받아보세요.
          </p>
          <a
            href="/"
            className="block w-full rounded-2xl bg-orange-500 py-3 text-lg font-bold text-white"
          >
            홈으로 가기
          </a>
        </>
      )}
      {status === "error" && <p className="text-sm text-red-500">{message}</p>}
    </div>
  );
}

export default function BillingSuccessPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 bg-orange-50 px-5 text-center">
      <Suspense
        fallback={<p className="text-gray-500">불러오는 중...</p>}
      >
        <BillingSuccessContent />
      </Suspense>
    </main>
  );
}
