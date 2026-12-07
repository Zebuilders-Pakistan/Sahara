// Default picture schedule. Urdu wording must be reviewed by a native speaker (docs/CONTENT_GUIDE.md).
export interface RoutineStep {
  id: string;
  emoji: string;
  en: string;
  ur: string;
}

export const defaultRoutine: RoutineStep[] = [
  { id: "wake", emoji: "🌅", en: "Wake up", ur: "اٹھنا" },
  { id: "brush", emoji: "🪥", en: "Brush teeth", ur: "دانت صاف کرنا" },
  { id: "breakfast", emoji: "🍳", en: "Eat breakfast", ur: "ناشتہ کرنا" },
  { id: "school", emoji: "🏫", en: "Go to school", ur: "اسکول جانا" },
  { id: "lunch", emoji: "🍛", en: "Eat lunch", ur: "دوپہر کا کھانا" },
  { id: "play", emoji: "⚽", en: "Play time", ur: "کھیلنے کا وقت" },
  { id: "dinner", emoji: "🍽️", en: "Eat dinner", ur: "رات کا کھانا" },
  { id: "sleep", emoji: "🛏️", en: "Go to sleep", ur: "سونا" },
];
