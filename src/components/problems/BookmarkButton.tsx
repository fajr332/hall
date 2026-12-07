"use client";

import { Icon } from "@/components/layout/Icon";
import { useFavorites } from "@/lib/favorites";

export function BookmarkButton({
  problemId,
  label,
}: {
  problemId: number;
  label: string;
}) {
  const { ids, toggle } = useFavorites();
  const isSaved = ids.includes(problemId);

  return (
    <button
      type="button"
      className="retro-nav bookmark-button"
      aria-label={isSaved ? `إلغاء حفظ المشكلة ${label}` : `حفظ المشكلة ${label}`}
      aria-pressed={isSaved}
      onClick={() => toggle(problemId)}
    >
      <Icon name="bookmark" />
    </button>
  );
}