export const CATEGORY_EMOJI: Record<string, string> = {
  breakfast: "🍳",
  lunch: "🥪",
  dinner: "🍽️",
  salads: "🥗",
  soups: "🍲",
  desserts: "🍪",
  drinks: "🍹",
};

export const categoryEmoji = (category?: string) => CATEGORY_EMOJI[category?.toLowerCase().trim() ?? ""] ?? "🍴";
