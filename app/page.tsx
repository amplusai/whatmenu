"use client";

import { useEffect, useState } from "react";
import { Camera, Sparkles, X } from "lucide-react";
import Header from "@/components/Header";
import OptionButton from "@/components/OptionButton";
import RecommendationCard, {
  type MatchedRestaurant,
} from "@/components/RecommendationCard";

type Recommendation = {
  title: string;
  matchRate: number;
  cookingTime: string;
  reason: string;
  restaurants: MatchedRestaurant[];
};

type RecipeModalState = {
  title: string;
  content: string;
  loading: boolean;
};

type Me = {
  nickname: string;
  plan: "FREE" | "PLUS";
  usedToday: number;
  dailyLimit: number;
} | null;

export default function HomePage() {
  const [craving, setCraving] = useState("");
  const [mood, setMood] = useState("");
  const [withWhom, setWithWhom] = useState("");
  const [imageName, setImageName] = useState("");
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(
    null,
  );
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendError, setRecommendError] = useState("");
  const [excludedTitles, setExcludedTitles] = useState<string[]>([]);
  const [recipeModal, setRecipeModal] = useState<RecipeModalState | null>(null);
  const [me, setMe] = useState<Me>(null);

  const refreshMe = () =>
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setMe(data.user));

  useEffect(() => {
    refreshMe();
  }, []);

  const cravings = [
    "🌶️ 매콤한 음식",
    "🍲 국물요리",
    "🍖 고기요리",
    "🍜 면요리",
    "🥗 가볍게 먹기",
    "🍗 바삭한 음식",
    "🌍 새로운 음식",
    "🤖 AI에게 맡기기",
  ];

  const moods = [
    "😴 피곤해요",
    "💪 든든하게 먹고 싶어요",
    "🤒 몸이 안 좋아요",
    "😊 기분 좋아요",
    "🍺 술안주가 필요해요",
    "😌 상관없어요",
  ];

  const people = [
    "🙋 혼자",
    "❤️ 둘이",
    "👨‍👩‍👧 가족과 함께",
    "👶 아이와 함께",
    "👵 부모님과 함께",
    "🎉 손님과 함께",
  ];

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const fetchRecommendations = async (exclude: string[]) => {
    if (!imageFile) {
      setRecommendError("냉장고 사진을 먼저 업로드해주세요.");
      return;
    }

    setIsRecommending(true);
    setRecommendError("");
    try {
      const data = await fileToBase64(imageFile);
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          craving,
          mood,
          withWhom,
          exclude,
          image: { mediaType: imageFile.type, data },
        }),
      });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        if (res.status === 402) {
          setRecommendError(
            result?.error ?? "오늘의 무료 추천 횟수를 모두 사용했어요.",
          );
        } else {
          setRecommendError("추천을 불러오지 못했습니다. 다시 시도해주세요.");
        }
        return;
      }
      const result = await res.json();
      const newRecommendations: Recommendation[] = result.recommendations;
      setRecommendations(newRecommendations);
      setExcludedTitles([
        ...exclude,
        ...newRecommendations.map((r) => r.title),
      ]);
      refreshMe();
    } catch {
      setRecommendError("추천을 불러오지 못했습니다. 다시 시도해주세요.");
    } finally {
      setIsRecommending(false);
    }
  };

  const handleRecommend = () => fetchRecommendations([]);
  const handleRefreshRecommendations = () =>
    fetchRecommendations(excludedTitles);

  const handleViewRecipe = async (title: string) => {
    setRecipeModal({ title, content: "", loading: true });
    try {
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("레시피를 불러오지 못했습니다.");
      const data = await res.json();
      setRecipeModal({ title, content: data.recipe, loading: false });
    } catch {
      setRecipeModal({
        title,
        content: "레시피를 불러오지 못했습니다. 다시 시도해주세요.",
        loading: false,
      });
    }
  };

  return (
    <main className="min-h-screen bg-orange-50">
      <Header me={me} />

      <section className="mx-auto max-w-md px-5 py-6">
        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-gray-900">
            오늘 뭐 먹지?
          </h2>
          <p className="text-sm text-gray-500">
            냉장고 재료, 오늘의 기분, 함께 먹는 사람을 바탕으로 AI가 메뉴를 추천합니다.
          </p>
        </div>

        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-bold text-gray-900">
            1. 식재료나 냉장고 사진을 업로드해주세요
          </h3>

          <label className="relative flex h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 text-orange-600">
            {imagePreviewUrl ? (
              <img
                src={imagePreviewUrl}
                alt="업로드된 냉장고 사진"
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <Camera size={32} />
                <span className="mt-2 text-sm font-medium">
                  사진 업로드
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImageName(file.name);
                setImageFile(file);
                setImagePreviewUrl((prev) => {
                  if (prev) URL.revokeObjectURL(prev);
                  return URL.createObjectURL(file);
                });
              }}
            />
          </label>

          {imageName && (
            <p className="mt-3 text-sm text-gray-600">
              업로드됨: {imageName}
            </p>
          )}
        </div>

        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-bold text-gray-900">
            2. 오늘 어떤 게 당기세요?
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {cravings.map((item) => (
              <OptionButton
                key={item}
                label={item}
                selected={craving === item}
                onClick={() => setCraving(item)}
              />
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-bold text-gray-900">
            3. 오늘 기분은 어떠세요?
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {moods.map((item) => (
              <OptionButton
                key={item}
                label={item}
                selected={mood === item}
                onClick={() => setMood(item)}
              />
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-bold text-gray-900">
            4. 누구와 함께 드시나요?
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {people.map((item) => (
              <OptionButton
                key={item}
                label={item}
                selected={withWhom === item}
                onClick={() => setWithWhom(item)}
              />
            ))}
          </div>
        </div>

        <button
          onClick={handleRecommend}
          disabled={isRecommending}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-md active:scale-95 disabled:opacity-60"
        >
          <Sparkles size={22} />
          {isRecommending ? "추천 생성 중..." : "AI 메뉴 추천받기"}
        </button>

        {recommendError && (
          <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-sm text-red-500">{recommendError}</p>
            {me?.plan === "FREE" && (
              <a
                href="/billing"
                className="mt-3 block w-full rounded-2xl bg-orange-500 py-2.5 text-center text-sm font-bold text-white"
              >
                Plus 구독하기
              </a>
            )}
          </div>
        )}

        {recommendations && (
          <div className="mb-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">
              AI 추천 메뉴
            </h3>

            {recommendations.map((recipe, index) => (
              <RecommendationCard
                key={recipe.title}
                rank={index + 1}
                title={recipe.title}
                matchRate={recipe.matchRate}
                cookingTime={recipe.cookingTime}
                reason={recipe.reason}
                restaurants={recipe.restaurants}
                onViewRecipe={() => handleViewRecipe(recipe.title)}
                isLoadingRecipe={
                  recipeModal?.title === recipe.title && recipeModal.loading
                }
              />
            ))}

            <button
              onClick={handleRefreshRecommendations}
              disabled={isRecommending}
              className="w-full rounded-2xl border border-orange-300 bg-white py-3 text-sm font-bold text-orange-600 disabled:opacity-60"
            >
              {isRecommending ? "다른 메뉴 찾는 중..." : "다른 메뉴 추천받기"}
            </button>
          </div>
        )}
      </section>

      {recipeModal && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-lg font-bold text-gray-900">
                {recipeModal.title} 레시피
              </h4>
              <button
                onClick={() => setRecipeModal(null)}
                className="text-gray-400"
              >
                <X size={22} />
              </button>
            </div>

            {recipeModal.loading ? (
              <p className="text-sm text-gray-500">불러오는 중...</p>
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-gray-700">
                {recipeModal.content}
              </pre>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
