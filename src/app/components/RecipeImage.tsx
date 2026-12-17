import Image from "next/image";

const CATEGORY_EMOJI: Record<string, string> = {
  breakfast: "🍳",
  dinner: "🍽️",
  salads: "🥗",
  soups: "🍲",
  desserts: "🍪",
  drinks: "🍹",
};

interface RecipeImageProps {
  src?: string;
  alt: string;
  category?: string;
  /** Tailwind classes for the outer box; it sets the size and aspect ratio. */
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Recipe photo in a fixed-ratio box, or a "no photo yet" tile when the recipe
 * has no image. The box keeps cards from jumping around while images load.
 */
export default function RecipeImage({ src, alt, category, className = "", sizes, priority }: RecipeImageProps) {
  const emoji = CATEGORY_EMOJI[category?.toLowerCase().trim() ?? ""] ?? "🍴";

  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-green-50 ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes ?? "100vw"} priority={priority} className="object-cover" />
      ) : (
        <div role="img" aria-label={`${alt} (no photo yet)`} className="flex h-full flex-col items-center justify-center gap-1 text-green-800">
          <span className="text-5xl" aria-hidden>
            {emoji}
          </span>
          <span className="text-xs uppercase tracking-wide">No photo yet</span>
        </div>
      )}
    </div>
  );
}
