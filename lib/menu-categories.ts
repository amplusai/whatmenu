export const CRAVING_OPTIONS = [
  { emoji: "🌶️", label: "매콤한 음식" },
  { emoji: "🍲", label: "국물요리" },
  { emoji: "🍖", label: "고기요리" },
  { emoji: "🍜", label: "면요리" },
  { emoji: "🥗", label: "가볍게 먹기" },
  { emoji: "🍗", label: "바삭한 음식" },
  { emoji: "🌍", label: "새로운 음식" },
] as const;

export const MENU_CATEGORIES = CRAVING_OPTIONS.map((c) => c.label);
