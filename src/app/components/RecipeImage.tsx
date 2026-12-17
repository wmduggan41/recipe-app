import Image from "next/image";
import { categoryEmoji } from "./CategoryIcon";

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
  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? "100vw"}
          priority={priority}
          // Photo links that family members paste can come from any site.
          unoptimized={/^https?:/i.test(src)}
          className="object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (no photo yet)`}
          className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-yankees via-yankees to-forest text-gold"
        >
          <span className="text-6xl drop-shadow" aria-hidden>
            {categoryEmoji(category)}
          </span>
          <span className="rounded-full bg-gold/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-widest text-gold">
            Photo coming soon
          </span>
        </div>
      )}
    </div>
  );
}
