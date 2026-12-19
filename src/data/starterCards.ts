import type { Card, Category, Phrase } from "@/logic/types";

// Starter library. Emoji are TEMPORARY pictures until the open symbol set is chosen.
// Urdu wording must be reviewed by a native speaker (see docs/CONTENT_GUIDE.md).
// Feelings use gender-neutral Urdu sentences on purpose.

export const categories: Category[] = [
  { id: "core", en: "Core words", ur: "بنیادی الفاظ", emoji: "💬" },
  { id: "food", en: "Food & drink", ur: "کھانا پینا", emoji: "🍽️" },
  { id: "people", en: "People", ur: "لوگ", emoji: "👨‍👩‍👧" },
  { id: "places", en: "Places", ur: "جگہیں", emoji: "🏠" },
  { id: "activities", en: "Things I do", ur: "کام", emoji: "🏃" },
  { id: "feelings", en: "Feelings", ur: "احساسات", emoji: "😊" },
];

export const starterCards: Card[] = [
  // Core
  { id: "i", category: "core", role: "subject", en: "I", ur: "میں", urDative: "مجھے", emoji: "🙋" },
  { id: "you", category: "core", role: "subject", en: "You", ur: "آپ", urDative: "آپ کو", emoji: "🫵" },
  { id: "want", category: "core", role: "verb", dative: true, en: "want", ur: "چاہیے", spokenUr: "چاہیے", emoji: "🤲" },
  { id: "need", category: "core", role: "verb", dative: true, en: "need", ur: "ضرورت", spokenUr: "چاہیے", emoji: "☝️" },
  { id: "like", category: "core", role: "verb", dative: true, en: "like", ur: "پسند", spokenUr: "پسند ہے", emoji: "👍" },
  { id: "more", category: "core", role: "modifier", en: "more", ur: "مزید", emoji: "➕" },
  { id: "help", category: "core", role: "standalone", en: "Help", ur: "مدد", spokenEn: "I need help", spokenUr: "مجھے مدد چاہیے", emoji: "🆘" },
  { id: "yes", category: "core", role: "standalone", en: "Yes", ur: "ہاں", emoji: "✅" },
  { id: "no", category: "core", role: "standalone", en: "No", ur: "نہیں", emoji: "❌" },
  { id: "stop", category: "core", role: "standalone", en: "Stop", ur: "رکیں", emoji: "✋" },
  { id: "please", category: "core", role: "standalone", en: "Please", ur: "براہِ کرم", emoji: "🙏" },
  { id: "thanks", category: "core", role: "standalone", en: "Thank you", ur: "شکریہ", emoji: "💛" },

  // Food & drink
  { id: "water", category: "food", role: "object", en: "water", ur: "پانی", emoji: "💧" },
  { id: "food", category: "food", role: "object", en: "food", ur: "کھانا", emoji: "🍛" },
  { id: "milk", category: "food", role: "object", en: "milk", ur: "دودھ", emoji: "🥛" },
  { id: "juice", category: "food", role: "object", en: "juice", ur: "جوس", emoji: "🧃" },
  { id: "bread", category: "food", role: "object", en: "bread", ur: "روٹی", emoji: "🫓" },
  { id: "rice", category: "food", role: "object", en: "rice", ur: "چاول", emoji: "🍚" },
  { id: "fruit", category: "food", role: "object", en: "fruit", ur: "پھل", emoji: "🍎" },
  { id: "tea", category: "food", role: "object", en: "tea", ur: "چائے", emoji: "🍵" },

  // People
  { id: "mother", category: "people", role: "object", en: "mother", ur: "امی", emoji: "👩" },
  { id: "father", category: "people", role: "object", en: "father", ur: "ابو", emoji: "👨" },
  { id: "brother", category: "people", role: "object", en: "brother", ur: "بھائی", emoji: "👦" },
  { id: "sister", category: "people", role: "object", en: "sister", ur: "بہن", emoji: "👧" },
  { id: "teacher", category: "people", role: "object", en: "teacher", ur: "استاد", emoji: "🧑‍🏫" },
  { id: "friend", category: "people", role: "object", en: "friend", ur: "دوست", emoji: "🧑‍🤝‍🧑" },
  { id: "doctor", category: "people", role: "object", en: "doctor", ur: "ڈاکٹر", emoji: "🧑‍⚕️" },

  // Places
  { id: "home", category: "places", role: "object", en: "home", ur: "گھر", emoji: "🏠" },
  { id: "school", category: "places", role: "object", en: "school", ur: "سکول", emoji: "🏫" },
  { id: "bathroom", category: "places", role: "object", en: "bathroom", ur: "واش روم", emoji: "🚻" },
  { id: "outside", category: "places", role: "object", en: "outside", ur: "باہر", emoji: "🌳" },
  { id: "hospital", category: "places", role: "object", en: "hospital", ur: "ہسپتال", emoji: "🏥" },
  { id: "park", category: "places", role: "object", en: "park", ur: "پارک", emoji: "🛝" },

  // Things I do (English adds "to" after want/need/like)
  { id: "eat", category: "activities", role: "action", en: "eat", ur: "کھانا", emoji: "😋" },
  { id: "drink", category: "activities", role: "action", en: "drink", ur: "پینا", emoji: "🥤" },
  { id: "play", category: "activities", role: "action", en: "play", ur: "کھیلنا", emoji: "🧸" },
  { id: "sleep", category: "activities", role: "action", en: "sleep", ur: "سونا", emoji: "😴" },
  { id: "go", category: "activities", role: "action", en: "go", ur: "جانا", emoji: "🚶" },
  { id: "read", category: "activities", role: "action", en: "read", ur: "پڑھنا", emoji: "📖" },
  { id: "watch", category: "activities", role: "action", en: "watch", ur: "دیکھنا", emoji: "📺" },

  // Feelings: each speaks a full sentence on its own
  { id: "happy", category: "feelings", role: "standalone", en: "Happy", ur: "خوش", spokenEn: "I am feeling happy", spokenUr: "میں خوش ہوں", emoji: "😊" },
  { id: "sad", category: "feelings", role: "standalone", en: "Sad", ur: "اداس", spokenEn: "I am feeling sad", spokenUr: "میں اداس ہوں", emoji: "😢" },
  { id: "angry", category: "feelings", role: "standalone", en: "Angry", ur: "غصہ", spokenEn: "I am feeling angry", spokenUr: "مجھے غصہ آ رہا ہے", emoji: "😠" },
  { id: "scared", category: "feelings", role: "standalone", en: "Scared", ur: "ڈر", spokenEn: "I am scared, please stay with me.", spokenUr: "مجھے ڈر لگ رہا ہے، براہِ کرم میرے پاس رہیں۔", emoji: "😨" },
  { id: "tired", category: "feelings", role: "standalone", en: "Tired", ur: "تھکاوٹ", spokenEn: "I am feeling tired", spokenUr: "مجھے تھکاوٹ ہے", emoji: "🥱" },
  { id: "worried", category: "feelings", role: "standalone", en: "Worried", ur: "فکر", spokenEn: "I am feeling worried", spokenUr: "مجھے فکر ہے", emoji: "😟" },
  { id: "confused", category: "feelings", role: "standalone", en: "Confused", ur: "الجھن", spokenEn: "I am feeling confused", spokenUr: "میں الجھن میں ہوں", emoji: "😕" },
  { id: "excited", category: "feelings", role: "standalone", en: "Excited", ur: "پرجوش", spokenEn: "I am feeling excited", spokenUr: "میں پرجوش ہوں", emoji: "🤩" },
  { id: "pain", category: "feelings", role: "standalone", en: "Pain", ur: "درد", spokenEn: "I am in pain, please check on me.", spokenUr: "مجھے درد ہو رہا ہے، براہِ کرم مجھے دیکھیں۔", emoji: "🤕" },
  { id: "sick", category: "feelings", role: "standalone", en: "Sick", ur: "بیمار", spokenEn: "I feel dizzy or unwell, and I need medical help.", spokenUr: "میری طبیعت خراب ہے، مجھے طبی مدد چاہیے۔", emoji: "🤒" },
  { id: "overwhelmed", category: "feelings", role: "standalone", en: "Overwhelmed", ur: "گھبراہٹ", spokenEn: "I am overwhelmed, please give me a moment.", spokenUr: "میں گھبرا رہا/رہی ہوں، مجھے تھوڑا وقت دیں۔", emoji: "😵‍💫" },
  { id: "too-loud", category: "feelings", role: "standalone", en: "Too loud", ur: "بہت شور", spokenEn: "It is too loud, I need quiet right now.", spokenUr: "یہاں بہت شور ہے، مجھے فوراً خاموشی چاہیے۔", emoji: "🔇" },
  { id: "comfortable", category: "feelings", role: "standalone", en: "Comfortable", ur: "آرام", spokenEn: "I am comfortable", spokenUr: "مجھے آرام ہے", emoji: "😌" },
  { id: "uncomfortable", category: "feelings", role: "standalone", en: "Uncomfortable", ur: "بے آرامی", spokenEn: "I am uncomfortable", spokenUr: "مجھے بے آرامی ہے", emoji: "😣" },
];

export const emergencyPhrases: Phrase[] = [
  { id: "e-help", en: "I need help.", ur: "مجھے مدد چاہیے", emoji: "🆘" },
  { id: "e-pain", en: "I am in pain, please check on me.", ur: "مجھے درد ہو رہا ہے، براہِ کرم مجھے دیکھیں۔", emoji: "🤕" },
  { id: "e-family", en: "Please call my family.", ur: "براہِ کرم میرے گھر والوں کو بلائیں", emoji: "📞" },
  { id: "e-doctor", en: "I feel unwell. Please get medical help.", ur: "میری طبیعت خراب ہے، براہِ کرم طبی مدد بلائیں۔", emoji: "🧑‍⚕️" },
  { id: "e-lost", en: "I am lost.", ur: "مجھے راستہ نہیں معلوم", emoji: "🧭" },
  { id: "e-please", en: "I am scared, please stay with me and help me.", ur: "مجھے ڈر لگ رہا ہے، براہِ کرم میرے پاس رہیں اور میری مدد کریں۔", emoji: "🙏" },
];
