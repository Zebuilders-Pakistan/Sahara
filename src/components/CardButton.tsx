import { useState } from "react";
import type { Card, Lang } from "@/logic/types";

export function cardColor(c: Card): string {
  switch (c.category) {
    case "feelings":
      return "bg-c-feel";
    case "places":
      return "bg-c-place";
    case "people":
      return "bg-c-people";
    case "food":
      return "bg-c-thing";
    case "activities":
      return "bg-c-action";
    default:
      return c.role === "verb"
        ? "bg-c-action"
        : c.role === "subject"
          ? "bg-c-people"
          : "bg-c-core";
  }
}

interface Props {
  card: Card;
  lang: Lang;
  onClick: (c: Card) => void;
  small?: boolean;
  large?: boolean;
  dualLanguage?: boolean;
}

export function CardButton({
  card,
  lang,
  onClick,
  small,
  large,
  dualLanguage,
}: Props) {
  const label = lang === "ur" ? card.ur : card.en;
  const ariaLabel = dualLanguage ? `${card.en}, ${card.ur}` : label;
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageUrl =
    (card.imageData && failedImageUrl !== card.imageData ? card.imageData : null) ??
    (card.symbolUrl && failedImageUrl !== card.symbolUrl ? card.symbolUrl : null);
  const isPhoto = imageUrl !== null && imageUrl === card.imageData;

  return (
    <button
      type="button"
      onClick={() => onClick(card)}
      aria-label={ariaLabel}
      className={`${cardColor(card)} flex w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-ink/20 p-2 text-ink transition active:scale-95 ${
        small ? "min-h-20 min-w-20" : large ? "min-h-36" : "min-h-28"
      }`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          onError={() => setFailedImageUrl(imageUrl)}
          className={`${small ? "h-10 w-10" : "h-14 w-14"} rounded ${
            isPhoto ? "object-cover" : "object-contain"
          }`}
        />
      ) : (
        <span aria-hidden className={small ? "text-3xl" : "text-5xl"}>
          {card.emoji}
        </span>
      )}

      {dualLanguage ? (
        <span
          className={`${
            small ? "text-sm" : "text-lg"
          } flex flex-col gap-0.5 text-center font-bold leading-tight`}
        >
          <span dir="ltr">{card.en}</span>
          <span dir="rtl" lang="ur">
            {card.ur}
          </span>
        </span>
      ) : (
        <span className={`${small ? "text-sm" : "text-lg"} font-bold leading-tight`}>
          {label}
        </span>
      )}
    </button>
  );
}
