export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white/90 px-5 py-4 shadow-sm backdrop-blur">
      <div className="mx-auto max-w-md">
        <h1 className="text-xl font-extrabold text-orange-500">
          뭐먹지 AI
        </h1>
        <p className="text-xs text-gray-500">
          먹을수록 똑똑해지는 가족 식단 매니저
        </p>
      </div>
    </header>
  );
}
