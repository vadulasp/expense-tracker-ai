import clsx from "clsx";
import { CATEGORY_BADGE_CLASSES } from "@/lib/constants";
import type { Category } from "@/lib/types";

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        CATEGORY_BADGE_CLASSES[category]
      )}
    >
      {category}
    </span>
  );
}
