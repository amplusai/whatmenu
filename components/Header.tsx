type HeaderProps = {
  me: {
    nickname: string;
    plan: "FREE" | "PLUS";
    usedToday: number;
    dailyLimit: number;
  } | null;
};

export default function Header({ me }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-orange-500 px-5 py-4 shadow-sm">
      <div className="mx-auto flex max-w-md items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-white">뭐먹지? AI!</h1>
          <p className="text-xs text-orange-100">
            먹을수록 똑똑해지는 가족 식단 매니저
          </p>
        </div>

        {me ? (
          <div className="flex flex-col items-end gap-1 text-right">
            <span className="text-xs font-bold text-white">
              {me.nickname}
              {me.plan === "PLUS" && (
                <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                  PLUS
                </span>
              )}
            </span>
            {me.plan === "FREE" && (
              <span className="text-[10px] text-orange-100">
                오늘 {me.usedToday}/{me.dailyLimit}회 사용
              </span>
            )}
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="text-[10px] text-orange-100 underline"
              >
                로그아웃
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </header>
  );
}
