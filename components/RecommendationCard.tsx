type RecommendationCardProps = {
  rank: number;
  title: string;
  matchRate: number;
  cookingTime: string;
  reason: string;
  onViewRecipe: () => void;
  isLoadingRecipe?: boolean;
};

export default function RecommendationCard({
  rank,
  title,
  matchRate,
  cookingTime,
  reason,
  onViewRecipe,
  isLoadingRecipe = false,
}: RecommendationCardProps) {
  const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉";

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-lg font-bold text-gray-900">
          {medal} {title}
        </h4>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-600">
          {matchRate}%
        </span>
      </div>

      <p className="mb-2 text-sm text-gray-500">
        예상 조리시간: {cookingTime}
      </p>

      <p className="mb-4 text-sm leading-6 text-gray-700">
        {reason}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onViewRecipe}
          disabled={isLoadingRecipe}
          className="rounded-xl bg-orange-500 py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          {isLoadingRecipe ? "불러오는 중..." : "레시피 보기"}
        </button>
        <button className="rounded-xl bg-gray-100 py-3 text-sm font-bold text-gray-700">
          다른 메뉴
        </button>
      </div>
    </div>
  );
}
