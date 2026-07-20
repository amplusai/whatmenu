export type MatchedRestaurant = {
  id: string;
  slug: string;
  name: string;
  address: string;
  phone: string | null;
  orderUrl: string | null;
  websiteUrl: string | null;
  hasOwnSite: boolean;
  menuName: string;
  price: number | null;
};

type RecommendationCardProps = {
  rank: number;
  title: string;
  matchRate: number;
  cookingTime: string;
  reason: string;
  restaurants?: MatchedRestaurant[];
  onViewRecipe: () => void;
  isLoadingRecipe?: boolean;
};

export default function RecommendationCard({
  rank,
  title,
  matchRate,
  cookingTime,
  reason,
  restaurants = [],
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

      <button
        onClick={onViewRecipe}
        disabled={isLoadingRecipe}
        className="w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {isLoadingRecipe ? "불러오는 중..." : "레시피 보기"}
      </button>

      {restaurants.length > 0 && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          <p className="mb-2 text-sm font-bold text-gray-900">
            근처에서 주문하기
          </p>
          <div className="flex flex-col gap-2">
            {restaurants.map((restaurant) => {
              const orderHref =
                restaurant.hasOwnSite && restaurant.orderUrl
                  ? restaurant.orderUrl
                  : restaurant.hasOwnSite && restaurant.websiteUrl
                    ? restaurant.websiteUrl
                    : `/store/${restaurant.slug}`;

              return (
                <div
                  key={restaurant.id}
                  className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {restaurant.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {restaurant.menuName}
                      {restaurant.price ? ` · ${restaurant.price.toLocaleString()}원` : ""}
                    </p>
                  </div>
                  <a
                    href={orderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    주문하기
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
