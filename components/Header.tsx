export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-orange-500 px-5 py-4 shadow-sm">
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-xl font-extrabold text-white">
          뭐먹지? AI!
        </h1>
        <p className="text-xs text-orange-100">
          먹을수록 똑똑해지는 가족 식단 매니저
        </p>
      </div>
    </header>
  );
}
