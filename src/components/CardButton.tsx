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
      return c.role === "verb" ? "bg-c-action" : c.role === "subject" ? "bg-c-people" : "bg-c-core";
  }
}

interface Props {
  card: Card;
  lang: Lang;
  onClick: (c: Card) => void;
  small?: boolean;
}

export function CardButton({ card, lang, onClick, small }: Props) {
  const label = lang === "ur" ? card.ur : card.en;
  const [failedSymbolUrl, setFailedSymbolUrl] = useState<string | null>(null);
  const showSymbol = card.symbolUrl && failedSymbolUrl !== card.symbolUrl;
  return (
    <button
      type="button"
      onClick={() => onClick(card)}
      aria-label={label}
      className={`${cardColor(card)} flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-ink/20 p-2 text-ink transition active:scale-95 ${
        small ? "min-h-20 min-w-20" : "min-h-28"
      }`}
    >
      {card.imageData ? (
        <img src={card.imageData} alt="" className={small ? "h-10 w-10 rounded object-cover" : "h-14 w-14 rounded object-cover"} />
      ) : showSymbol ? (
        <img
          src={card.symbolUrl}
          alt=""
          onError={() => setFailedSymbolUrl(card.symbolUrl ?? null)}
          className={small ? "h-10 w-10 rounded object-contain" : "h-14 w-14 rounded object-contain"}
        />
      ) : (
        <span aria-hidden className={small ? "text-3xl" : "text-5xl"}>
          {card.emoji}
        </span>
      )}
      <span className={`${small ? "text-sm" : "text-lg"} font-bold leading-tight`}>{label}</span>
    </button>
  );
}
