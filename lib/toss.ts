const TOSS_API_BASE = "https://api.tosspayments.com/v1";

function authHeader() {
  const secretKey = process.env.TOSS_SECRET_KEY!;
  const encoded = Buffer.from(`${secretKey}:`).toString("base64");
  return `Basic ${encoded}`;
}

export type TossBillingKeyResult = {
  billingKey: string;
  customerKey: string;
};

export async function issueBillingKey(
  authKey: string,
  customerKey: string,
): Promise<TossBillingKeyResult> {
  const res = await fetch(`${TOSS_API_BASE}/billing/authorizations/issue`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ authKey, customerKey }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message ?? "빌링키 발급에 실패했습니다.");
  }

  return { billingKey: data.billingKey, customerKey: data.customerKey };
}

export async function chargeBillingKey(params: {
  billingKey: string;
  customerKey: string;
  amount: number;
  orderId: string;
  orderName: string;
}) {
  const res = await fetch(`${TOSS_API_BASE}/billing/${params.billingKey}`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerKey: params.customerKey,
      amount: params.amount,
      orderId: params.orderId,
      orderName: params.orderName,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message ?? "결제에 실패했습니다.");
  }

  return data;
}

export const PLUS_PLAN_PRICE = 4900;
