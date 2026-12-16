import { useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useAuth } from "@/store/auth";
import { useSettings } from "@/store/settings";

export function Landing() {
  const t = useT();
  const { lang, rate, set: setSettings } = useSettings();
  const user = useAuth((s) => s.user);
  const [mobileNav, setMobileNav] = useState(false);
  const [activeCase, setActiveCase] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const isUr = lang === "ur";

  const useCases = [
    {
      title: isUr ? "بچے اور آٹزم صارفین" : "Autistic & Non-Speaking Children",
      desc: isUr
        ? "پُرسکون رنگ، بڑے تصویری کارڈز اور روزانہ کا بصری شیڈول جو بے چینی کم کرتا ہے۔"
        : "Calm visual hierarchy, large 48px+ picture cards, and predictable daily schedules that reduce overwhelm.",
      metricLabel: isUr ? "بنیادی الفاظ کے کارڈز" : "Starter Vocabulary Cards",
      metricVal: "56+",
      subLabel: isUr ? "اردو گرامر ترتیب" : "Smart Urdu SOV Grammar",
    },
    {
      title: isUr ? "والدین اور گھریلو نگہبان" : "Families & Home Caregivers",
      desc: isUr
        ? "خاندان کے افراد، کھانوں اور پسندیدہ جگہوں کی اصل تصاویر شامل کریں، اردو اور انگریزی دونوں میں۔"
        : "Add real family photos, favourite foods, and custom phrases in both English and Urdu — stored safely offline.",
      metricLabel: isUr ? "آف لائن دستیابی" : "Offline Availability",
      metricVal: "100%",
      subLabel: isUr ? "بغیر انٹرنیٹ اور اکاؤنٹ" : "Works with zero internet",
    },
    {
      title: isUr ? "اسپیچ کلینکس اور خصوصی اسکول" : "Speech Clinics & Special Schools",
      desc: isUr
        ? "ایک ہی ڈیوائس پر متعدد طلبہ کے پروفائلز، ہائی کنٹراسٹ موڈ اور ڈیٹا ایکسپورٹ کی سہولت۔"
        : "Switch communicator profiles in one tap, adjust speech speed & high-contrast themes, and export progress JSON.",
      metricLabel: isUr ? "رسائی کے معیارات" : "Touch Target Minimum",
      metricVal: "48px",
      subLabel: isUr ? "اسکرین ریڈر اور RTL سپورٹ" : "Full RTL & Screen-Reader Ready",
    },
  ];

  const modalities = [
    { icon: "💬", label: isUr ? "تصویری کارڈز" : "Picture Cards" },
    { icon: "🔊", label: isUr ? "اردو آواز" : "Urdu Speech" },
    { icon: "🗣️", label: isUr ? "انگریزی آواز" : "English TTS" },
    { icon: "🎙️", label: isUr ? "صوتی احکامات" : "Voice Control" },
    { icon: "🆘", label: isUr ? "ہنگامی مدد" : "Emergency SOS" },
    { icon: "📷", label: isUr ? "ذاتی تصاویر" : "Photo Cards" },
    { icon: "📅", label: isUr ? "روزانہ معمول" : "Daily Routine" },
    { icon: "😊", label: isUr ? "احساسات" : "Feelings Board" },
    { icon: "🤟", label: isUr ? "اشاروں کی زبان" : "PSL Signs v1.5" },
    { icon: "📴", label: isUr ? "آف لائن PWA" : "Offline PWA" },
    { icon: "👁️", label: isUr ? "نمایاں رنگ" : "High Contrast" },
    { icon: "🔒", label: isUr ? "نجی اور محفوظ" : "On-Device Privacy" },
  ];

  const testimonials = [
    {
      name: "Sana Mahmood",
      role: isUr ? "والدہ · لاہور" : "Parent & Caregiver · Lahore",
      initials: "SM",
      tone: "bg-teal text-white",
      featured: true,
      quote: isUr
        ? "سہارا نے ہمارے بیٹے کو پہلی بار اردو میں اپنی ضرورت بتانے کا موقع دیا۔ انٹرنیٹ نہ ہونے پر بھی یہ بالکل ٹھیک کام کرتا ہے۔"
        : "SAHAARA gave our son an immediate way to ask for water, food, and comfort in Urdu and English — even when our internet is out.",
    },
    {
      name: "Dr. Hira Siddiqui",
      role: isUr ? "اسپیچ اینڈ لینگویج پیتھالوجسٹ" : "Speech-Language Pathologist · Islamabad",
      initials: "HS",
      tone: "bg-royal text-white",
      featured: true,
      quote: isUr
        ? "اردو جملوں کی درست ترتیب (مجھے پانی چاہیے) اور پُرسکون ڈیزائن کلینک میں بچوں کے لیے بے حد مددگار ہے۔"
        : "Automatic Urdu dative grammar ('مجھے پانی چاہیے') and calm colour-coded AAC categories save weeks of setup in therapy sessions.",
    },
    {
      name: "Usman Farooq",
      role: isUr ? "خصوصی تعلیم کے استاد" : "Special Education Teacher · Karachi",
      initials: "UF",
      tone: "bg-amber text-ink",
      quote: isUr
        ? "کلاس روم کے ٹیبلیٹ پر ہر طالب علم کا الگ پروفائل اور روزانہ کا شیڈول رکھنا بہت آسان ہو گیا ہے۔"
        : "Switching between student profiles on a shared classroom tablet takes one tap, and the visual routine keeps mornings calm.",
    },
    {
      name: "Zainab Raza",
      role: isUr ? "نگہبان · راولپنڈی" : "Family Caregiver · Rawalpindi",
      initials: "ZR",
      tone: "bg-coral text-white",
      quote: isUr
        ? "ہنگامی بٹن ہمیشہ سامنے رہتا ہے اور اپنی فیملی کی تصاویر والے کارڈز بنانا بے حد سادہ ہے۔"
        : "Having the one-tap Emergency SOS bar always visible gives our whole family peace of mind during stressful moments.",
    },
    {
      name: "Kamran Ali",
      role: isUr ? "بحالی معالج" : "Rehab Coordinator · Peshawar",
      initials: "KA",
      tone: "bg-ink text-white",
      quote: isUr
        ? "بڑے بٹن، ہائی کنٹراسٹ موڈ اور آواز کی رفتار کنٹرول کرنے کی سہولت فالج کے مریضوں کے لیے بہترین ہے۔"
        : "Large touch targets, adjustable speech rate, and high-contrast mode make it immediately usable for post-stroke adults too.",
    },
  ];

  const plans = [
    {
      name: isUr ? "مہمان موڈ" : "Guest Mode",
      sub: isUr ? "فوری استعمال، بغیر اکاؤنٹ" : "Instant access on any device",
      price: isUr ? "مفت" : "$0",
      period: isUr ? "/ ہمیشہ" : "/ forever",
      cta: isUr ? "ابھی بات شروع کریں" : "Start Talking Free",
      to: "/board",
      highlight: false,
      features: isUr
        ? ["56+ اردو اور انگریزی کارڈز", "جملہ ساز اور آواز (TTS)", "ایک کلک ہنگامی جملے", "100% آف لائن، ڈیوائس پر محفوظ", "کوئی سائن اَپ ضروری نہیں"]
        : ["56+ English & Urdu starter cards", "Smart sentence builder & speech", "One-tap Emergency SOS phrases", "100% offline on-device storage", "Zero sign-up required"],
    },
    {
      name: isUr ? "نگہبان اور خاندان" : "Family & Caregiver",
      sub: isUr ? "ذاتی کارڈز اور متعدد پروفائلز" : "Personalised cards & routines",
      price: isUr ? "مفت" : "$0",
      period: isUr ? "/ اوپن سورس" : "/ open access",
      cta: isUr ? "ڈیش بورڈ کھولیں" : "Open Caregiver Workspace",
      to: "/dashboard",
      highlight: true,
      badge: isUr ? "تجویز کردہ" : "Popular",
      features: isUr
        ? ["مہمان موڈ کی تمام سہولیات", "ذاتی تصاویر کے ساتھ کسٹم کارڈز", "متعدد صارف پروفائلز", "روزانہ کا تصویری معمول (شیڈول)", "صوتی احکامات اور JSON بیک اَپ"]
        : ["Everything in Guest Mode", "Custom photo cards (family, food)", "Multiple communicator profiles", "Interactive daily visual routine", "Voice commands & JSON data export"],
    },
    {
      name: isUr ? "ڈیمو تھراپسٹ" : "Clinic & Educator Demo",
      sub: isUr ? "اسکولز اور کلینکس کے لیے" : "Try the signed-in workspace",
      price: isUr ? "مفت" : "$0",
      period: isUr ? "/ ڈیمو" : "/ instant demo",
      cta: isUr ? "ڈیمو لاگ اِن آزمائیں" : "Try 1-Click Demo Login",
      to: "/login",
      highlight: false,
      features: isUr
        ? ["فوری ڈیمو نگہبان / معالج لاگ اِن", "ہائی کنٹراسٹ اور بڑا متن موڈ", "محفوظ شدہ پسندیدہ جملے", "کیمرہ اشارہ پری ویو (PSL v1.5)", "مکمل پرائیویسی: ویڈیو اپ لوڈ نہیں ہوتی"]
        : ["1-click Caregiver & Therapist login", "High-contrast & text-scaling tools", "Saved favourite sentences & history", "On-device PSL camera preview (v1.5)", "Strict privacy: no audio/video uploads"],
    },
    {
      name: isUr ? "اوپن سورس کمیونٹی" : "Self-Host & Schools",
      sub: isUr ? "GPL-3.0 آزاد لائسنس" : "Deploy on Vercel + Neon free tiers",
      price: isUr ? "آزاد" : "GPLv3",
      period: "",
      cta: isUr ? "گٹ ہب دیکھیں" : "Explore Workspace",
      to: "/caregiver",
      highlight: false,
      features: isUr
        ? ["مکمل اوپن سورس کوڈ (GPL-3.0)", "Vercel + Neon Postgres بیک اینڈ", "Capacitor اینڈرائیڈ ایپ ریڈی", "مقامی آواز کی ریکارڈنگ سپورٹ", "کمیونٹی کے ساتھ مل کر بہتری"]
        : ["100% open-source GPL-3.0 codebase", "Vercel Functions + Neon Postgres API", "Capacitor Android app architecture", "Custom offline audio file support", "Built with Pakistani educators & families"],
    },
  ];

  const faqs = [
    {
      q: isUr ? "کیا سہارا انٹرنیٹ کے بغیر کام کرتا ہے؟" : "Does SAHAARA work completely offline without internet?",
      a: isUr
        ? "جی ہاں! سہارا ایک آف لائن فرسٹ PWA ہے۔ پہلی بار کھلنے کے بعد کارڈز، جملہ ساز، آواز، ہنگامی جملے اور روزانہ کا معمول انٹرنیٹ اور اکاؤنٹ کے بغیر کام کرتے ہیں۔"
        : "Yes. SAHAARA is an offline-first Progressive Web App (PWA). Starter cards, custom device cards, sentence building, speech synthesis, daily routines, and Emergency SOS all work with zero internet and no account.",
    },
    {
      q: isUr ? "اردو اور انگریزی دونوں زبانیں کیسے کام کرتی ہیں؟" : "How does bilingual English and Urdu (RTL) communication work?",
      a: isUr
        ? "آپ اوپر موجود بٹن سے کسی بھی وقت اردو یا انگریزی منتخب کر سکتے ہیں۔ اردو میں صفحہ دائیں سے بائیں (RTL) ہو جاتا ہے اور جملے درست اردو گرامر (مثلاً 'مجھے پانی چاہیے') کے مطابق بنتے ہیں۔"
        : "Switch between English and Urdu in one tap from any screen. In Urdu mode, the entire layout flips cleanly to right-to-left (RTL) with Noto Naskh Arabic typography and automatic Urdu SOV/dative sentence ordering.",
    },
    {
      q: isUr ? "کیا کیمرہ یا مائیکروفون کی ریکارڈنگ سرور پر بھیجی جاتی ہے؟" : "Are camera video or microphone audio ever uploaded to a server?",
      a: isUr
        ? "ہرگز نہیں۔ سہارا کے بنیادی اصولوں کے مطابق کیمرہ اور مائیکروفون کا ڈیٹا صرف آپ کی ڈیوائس پر ہی پروسیس ہوتا ہے اور کبھی سرور پر اپ لوڈ نہیں کیا جاتا۔"
        : "Never. By strict architectural rule, microphone voice commands and camera sign-language previews run strictly on your device and are never uploaded to our servers.",
    },
    {
      q: isUr ? "میں ڈیمو لاگ اِن اور ڈیش بورڈ کیسے چیک کروں؟" : "How can I test the Caregiver login and full sidebar dashboard?",
      a: isUr
        ? "اوپر 'لاگ اِن' پر کلک کریں اور 'ڈیمو نگہبان' منتخب کریں، یا براہِ راست 'ڈیش بورڈ کھولیں' بٹن دبائیں جہاں بائیں جانب تمام فیچرز کا سائیڈ بار موجود ہے۔"
        : "Click 'Login' in the top bar and pick one of the 1-click Demo accounts (Caregiver or Speech Therapist), or click 'Open Dashboard' directly to explore every feature from the left sidebar.",
    },
  ];

  return (
    <div id="top" className="min-h-dvh bg-white text-ink">
      {/* Sticky SaaS Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-sky-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal text-base font-bold text-white shadow-xs">
              S
            </span>
            <span>{t("appName")}</span>
          </Link>

          <nav aria-label="Landing" className="hidden items-center gap-7 text-sm font-bold text-ink/75 md:flex">
            <a href="#top" className="text-royal transition hover:text-royal-dark">
              {t("home")}
            </a>
            <a href="#features" className="transition hover:text-ink">
              {isUr ? "فیچرز" : "Features"}
            </a>
            <a href="#use-cases" className="transition hover:text-ink">
              {isUr ? "استعمال" : "Use Cases"}
            </a>
            <a href="#access" className="transition hover:text-ink">
              {isUr ? "رسائی" : "Free Access"}
            </a>
            <a href="#faq" className="transition hover:text-ink">
              {isUr ? "سوالات" : "FAQ"}
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 sm:flex">
            <button
              type="button"
              onClick={() => setSettings({ lang: lang === "en" ? "ur" : "en" })}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-ink transition hover:border-teal"
              aria-label={t("language")}
            >
              {lang === "en" ? "اردو" : "English"}
            </button>
            <Link
              to="/login"
              className="min-h-10 inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-ink transition hover:bg-mist"
            >
              {user ? user.name.split(" ")[0] : t("login")}
            </Link>
            <Link
              to="/dashboard"
              className="min-h-10 inline-flex items-center rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-ink/90"
            >
              {t("openDashboard")}
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setSettings({ lang: lang === "en" ? "ur" : "en" })}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold"
            >
              {lang === "en" ? "اردو" : "EN"}
            </button>
            <button
              type="button"
              aria-expanded={mobileNav}
              aria-label={t("menu")}
              onClick={() => setMobileNav(!mobileNav)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl font-bold"
            >
              {mobileNav ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {mobileNav && (
          <div className="space-y-2 border-t border-slate-100 bg-white px-4 py-4 sm:hidden">
            <div className="grid grid-cols-2 gap-2 text-sm font-bold">
              <a href="#features" onClick={() => setMobileNav(false)} className="rounded-xl bg-mist px-3 py-2.5">
                {isUr ? "فیچرز" : "Features"}
              </a>
              <a href="#use-cases" onClick={() => setMobileNav(false)} className="rounded-xl bg-mist px-3 py-2.5">
                {isUr ? "استعمال" : "Use Cases"}
              </a>
              <a href="#access" onClick={() => setMobileNav(false)} className="rounded-xl bg-mist px-3 py-2.5">
                {isUr ? "مفت رسائی" : "Free Access"}
              </a>
              <a href="#faq" onClick={() => setMobileNav(false)} className="rounded-xl bg-mist px-3 py-2.5">
                {isUr ? "سوالات" : "FAQ"}
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileNav(false)}
                className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 font-bold"
              >
                {t("login")}
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileNav(false)}
                className="flex min-h-11 items-center justify-center rounded-xl bg-ink font-bold text-white"
              >
                {t("dashboard")}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 1. Sky-Cloud Hero Section */}
      <section className="sky-hero-bg overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            {/* Avatar / Trust pill */}
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-sky-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-ink/80 shadow-xs sm:text-sm">
              <span className="flex -space-x-1.5 rtl:space-x-reverse" aria-hidden>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal text-[11px] text-white ring-2 ring-white">
                  A
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal text-[11px] text-white ring-2 ring-white">
                  H
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber text-[11px] text-ink ring-2 ring-white">
                  U
                </span>
              </span>
              <span>
                {isUr
                  ? "اردو اور انگریزی معاون رابطہ · 100% مفت اور آف لائن"
                  : "Bilingual Urdu & English AAC · Offline-First & Free Forever"}
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl lg:leading-[1.12]">
              {isUr ? "ہر آواز کو بااختیار بنائیں آسان اور پُرسکون رابطے کے ساتھ" : "Empower Every Voice With Smarter Communication"}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink/70 sm:text-lg">
              {isUr
                ? "بولنے میں دشواری رکھنے والے افراد کے لیے تصویری کارڈز، اردو اور انگریزی جملہ ساز، صوتی احکامات اور روزانہ کا معمول — سب ایک ہی سادہ ڈیش بورڈ میں۔"
                : "An assistive communication platform with picture cards, smart Urdu & English sentence building, voice commands, and caregiver tools — all in one calm, intuitive workspace."}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/dashboard"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-royal px-6 py-3 text-base font-bold text-white shadow-lg shadow-royal/25 transition hover:bg-royal-dark active:scale-[0.98]"
              >
                {isUr ? "ڈیش بورڈ شروع کریں" : "Get Started Free"}
              </Link>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    isUr ? "سہارا میں خوش آمدید۔ ہر آواز سنے جانے کے لائق ہے۔" : "Welcome to SAHAARA. Every voice deserves to be heard.",
                    lang,
                    rate,
                  )
                }
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-5 py-3 text-base font-bold text-ink shadow-xs transition hover:border-teal hover:bg-white active:scale-[0.98]"
              >
                <span aria-hidden>▶</span> {isUr ? "آواز کا ڈیمو سنیں" : "Hear Live Voice Demo"}
              </button>
            </div>
          </div>

          {/* Floating Hero Dashboard Preview Mockup */}
          <div className="mx-auto mt-12 max-w-5xl rounded-3xl border border-sky-200/90 bg-white/95 p-3 shadow-2xl shadow-sky-900/10 sm:mt-14 sm:p-5">
            <div className="grid gap-4 rounded-2xl border border-slate-100 bg-mist/60 p-3 sm:p-4 md:grid-cols-[13rem_1fr_13.5rem]">
              {/* Preview Left Sidebar */}
              <div className="hidden rounded-2xl border border-slate-200/70 bg-white p-3.5 md:block">
                <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal text-xs font-bold text-white">
                    S
                  </span>
                  <span className="text-sm font-bold">SAHAARA</span>
                </div>
                <div className="space-y-1 text-xs font-bold">
                  <div className="flex items-center gap-2 rounded-xl bg-royal/10 px-2.5 py-2 text-royal">
                    <span>📊</span> {t("dashboard")}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-ink/70">
                    <span>💬</span> {t("board")}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-ink/70">
                    <span>😊</span> {t("feelings")}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-ink/70">
                    <span>🖼️</span> {t("myCards")}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-ink/70">
                    <span>📅</span> {t("routine")}
                  </div>
                </div>
              </div>

              {/* Preview Center Sentence & Cards */}
              <div className="rounded-2xl border border-slate-200/70 bg-white p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink/50">
                    {isUr ? "لائیو جملہ ساز (کلک کر کے سنیں)" : "Live Interactive Preview — Tap to Hear"}
                  </span>
                  <span className="rounded-full bg-c-action/60 px-2.5 py-0.5 text-xs font-bold text-ink">
                    EN + اردو
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-mist/70 px-3.5 py-2.5">
                  <span className="text-base font-bold">
                    {isUr ? "🙋 مجھے  +  💧 پانی  +  🤲 چاہیے" : "🙋 I  +  🤲 want  +  💧 water"}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(isUr ? "مجھے پانی چاہیے" : "I want water", lang, rate)}
                    className="rounded-lg bg-amber px-3 py-1.5 text-xs font-bold text-ink shadow-xs transition hover:brightness-95"
                  >
                    🔊 {t("speak")}
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[
                    { emoji: "✅", en: "Yes", ur: "ہاں", bg: "bg-c-core" },
                    { emoji: "💧", en: "Water", ur: "پانی", bg: "bg-c-thing" },
                    { emoji: "🆘", en: "Help", ur: "مدد", bg: "bg-c-feel" },
                    { emoji: "💛", en: "Thanks", ur: "شکریہ", bg: "bg-c-people" },
                  ].map((item) => (
                    <button
                      key={item.en}
                      type="button"
                      onClick={() => speakText(isUr ? item.ur : item.en, lang, rate)}
                      className={`${item.bg} flex flex-col items-center justify-center rounded-xl border border-ink/10 p-2.5 text-center transition active:scale-95`}
                    >
                      <span className="text-2xl" aria-hidden>
                        {item.emoji}
                      </span>
                      <span className="mt-1 text-xs font-bold">{isUr ? item.ur : item.en}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Right Metric Gauge Card */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white p-4 text-center">
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-8 border-royal/20">
                  <div className="absolute inset-0 rounded-full border-8 border-teal border-b-transparent border-s-transparent" />
                  <div>
                    <span className="block text-xl font-bold text-ink">100%</span>
                    <span className="block text-[11px] font-bold text-ink/60">
                      {isUr ? "آف لائن" : "Offline"}
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-xs font-bold text-ink/75">
                  {isUr ? "PWA + فوری اردو آواز" : "PWA Ready · Instant Speech"}
                </p>
              </div>
            </div>
          </div>

          {/* Pillars / Standards Strip */}
          <div className="mt-12 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/50">
              {isUr
                ? "عالمی رسائی اور پرائیویسی کے اصولوں پر تیار کردہ"
                : "Built around accessibility standards for families, schools & speech therapists"}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              {[
                "🌐 English & اردو RTL",
                "📴 Offline-First PWA",
                "♿ WCAG 48px+ Targets",
                "🔒 Zero Video/Audio Uploads",
                "📱 Mobile & Laptop Ready",
              ].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-ink/75 shadow-2xs"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Everything You Need Section (3 Visual SaaS Cards) */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isUr ? "پُراعتماد رابطے کے لیے ہر ضروری سہولت" : "Everything You Need for Everyday Communication"}
            </h2>
            <p className="mt-3 text-base text-ink/70 sm:text-lg">
              {isUr
                ? "تصویری کارڈز سے لے کر نگہبان ٹولز اور روزانہ کے شیڈول تک — ہر فیچر سادہ اور قابلِ بھروسہ ہے۔"
                : "Thoughtfully designed modules that help non-speaking users express needs, feelings, and routines effortlessly."}
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {/* Card 1 */}
            <div className="group flex flex-col rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-5 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 p-4">
                <div className="rounded-xl border border-white bg-white p-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink/55">Talk Board · EN/UR</span>
                    <span className="rounded-md bg-royal px-2 py-0.5 text-[11px] font-bold text-white">56+ Cards</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-ink">مجھے پانی چاہیے</p>
                  <div className="mt-3 flex gap-1.5">
                    <span className="rounded-lg bg-c-people px-2.5 py-1 text-xs font-bold">🙋 I / میں</span>
                    <span className="rounded-lg bg-c-action px-2.5 py-1 text-xs font-bold">🤲 want</span>
                    <span className="rounded-lg bg-c-thing px-2.5 py-1 text-xs font-bold">💧 water</span>
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold">{isUr ? "دو لسانی ٹاک بورڈ اور جملہ ساز" : "Smart Bilingual Talk Board"}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                {isUr
                  ? "رنگین AAC کارڈز دبائیں اور خودکار اردو و انگریزی گرامر کے ساتھ مکمل جملے بولیں۔"
                  : "Tap colour-coded AAC cards to compose and speak natural English and grammatically ordered Urdu sentences."}
              </p>
              <Link to="/board" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-royal hover:underline">
                {isUr ? "ٹاک بورڈ کھولیں" : "Open Talk Board"} →
              </Link>
            </div>

            {/* Card 2 */}
            <div className="group flex flex-col rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
                <div className="space-y-2 rounded-xl border border-white bg-white p-3 shadow-xs">
                  {[
                    { init: "A", name: "Ali Raza · اردو", badge: "Active", bg: "bg-c-people" },
                    { init: "S", name: "Sara Khan · English", badge: "Switch", bg: "bg-c-core" },
                    { init: "H", name: "Hamza · اردو", badge: "Switch", bg: "bg-c-feel" },
                  ].map((p) => (
                    <div key={p.name} className="flex items-center justify-between rounded-lg bg-mist/70 px-2.5 py-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`${p.bg} flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold`}>
                          {p.init}
                        </span>
                        <span className="text-xs font-bold">{p.name}</span>
                      </div>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-teal">{p.badge}</span>
                    </div>
                  ))}
                </div>
              </div>
              <h3 className="text-xl font-bold">{isUr ? "پروفائلز اور ذاتی تصویری کارڈز" : "Caregiver Profiles & Custom Cards"}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                {isUr
                  ? "ہر فرد کے لیے الگ پروفائل بنائیں اور گھر کے افراد یا کھانوں کی اصل تصاویر سے نئے کارڈز شامل کریں۔"
                  : "Manage multiple communicator profiles on one device and create custom photo cards for familiar people and places."}
              </p>
              <Link to="/caregiver" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal hover:underline">
                {isUr ? "نگہبان مرکز دیکھیں" : "Manage Profiles"} →
              </Link>
            </div>

            {/* Card 3 */}
            <div className="group flex flex-col rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4">
                <div className="space-y-2 rounded-xl border border-white bg-white p-3 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>📅 Daily Routine</span>
                    <span className="text-teal">75% Done</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-mist">
                    <div className="h-full w-3/4 rounded-full bg-teal" />
                  </div>
                  <div className="space-y-1 pt-1 text-xs font-bold">
                    <div className="flex justify-between text-ink/55">
                      <span>🌅 Wake up · اٹھنا</span>
                      <span>✓</span>
                    </div>
                    <div className="flex justify-between text-ink">
                      <span>🏫 Go to school · اسکول جانا</span>
                      <span className="text-amber">Next</span>
                    </div>
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold">{isUr ? "روزانہ معمول، آواز اور ہنگامی مدد" : "Visual Routines, Voice & SOS"}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                {isUr
                  ? "تصویری شیڈول کے ذریعے دن کو منظم رکھیں، صوتی احکامات استعمال کریں اور ہنگامی جملے ایک کلک پر پائیں۔"
                  : "Guide daily transitions with interactive picture schedules, hands-free voice commands, and one-tap Emergency SOS."}
              </p>
              <Link to="/routine" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-ink hover:underline">
                {isUr ? "روزانہ معمول کھولیں" : "Explore Daily Routine"} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Built for Multiple Use Cases (Split Section with Right Dashboard Preview) */}
      <section id="use-cases" className="border-y border-slate-100 bg-mist/50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isUr ? "مختلف ضروریات کے مطابق تیار کردہ" : "Built for Every Communication Setting"}
            </h2>
            <p className="mt-3 text-base text-ink/70">
              {isUr
                ? "گھر، اسکول اور اسپیچ تھراپی کلینک — ہر ماحول کے لیے موزوں۔"
                : "Designed alongside caregivers and educators so the same calm workspace adapts to home, school, and clinic use."}
            </p>

            <div className="mt-7 space-y-3">
              {useCases.map((uc, idx) => {
                const selected = activeCase === idx;
                return (
                  <button
                    key={uc.title}
                    type="button"
                    onClick={() => setActiveCase(idx)}
                    className={`w-full rounded-2xl border-s-4 p-4 text-start transition ${
                      selected
                        ? "border-s-royal bg-white shadow-md shadow-sky-950/5"
                        : "border-s-transparent bg-white/50 hover:bg-white"
                    }`}
                  >
                    <h3 className="text-lg font-bold text-ink">{uc.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/70">{uc.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Workspace Card */}
          <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-100/70 via-indigo-50/50 to-white p-4 shadow-xl shadow-sky-900/5 sm:p-6">
            <div className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-[11rem_1fr]">
              <div className="space-y-1.5 border-b border-slate-100 pb-3 sm:border-e sm:border-b-0 sm:pe-3 sm:pb-0">
                <div className="flex items-center gap-2 pb-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal text-xs font-bold text-white">
                    S
                  </span>
                  <span className="text-sm font-bold">SAHAARA</span>
                </div>
                {[
                  { icon: "📊", label: t("dashboard"), active: true },
                  { icon: "💬", label: t("board"), active: false },
                  { icon: "🧑‍🤝‍🧑", label: t("caregiver"), active: false },
                  { icon: "📅", label: t("routine"), active: false },
                  { icon: "⚙️", label: t("settings"), active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
                      item.active ? "bg-royal/10 text-royal" : "text-ink/65"
                    }`}
                  >
                    <span aria-hidden>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">{useCases[activeCase].title}</span>
                  <span className="rounded-full bg-c-action/60 px-2.5 py-0.5 text-xs font-bold text-ink">
                    {useCases[activeCase].subLabel}
                  </span>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-mist/60 p-4">
                  <span className="text-xs font-bold text-ink/60">{useCases[activeCase].metricLabel}</span>
                  <p className="mt-1 text-3xl font-bold text-teal">{useCases[activeCase].metricVal}</p>
                  <p className="mt-1 text-xs font-bold text-emerald-700">✓ {isUr ? "فوری استعمال کے لیے تیار" : "Ready out of the box"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-10 items-center rounded-xl bg-royal px-4 py-2 text-xs font-bold text-white transition hover:bg-royal-dark"
                  >
                    {t("openDashboard")} →
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-ink transition hover:border-teal"
                  >
                    {t("demoLoginTitle")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Sky-Gradient Modality & Capabilities Grid */}
      <section className="sky-band-bg py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h2 className="mx-auto max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
            {isUr ? "ہر طریقۂ رابطہ ایک ہی جگہ مربوط" : "Every Communication Modality in One Place"}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-ink/70">
            {isUr
              ? "کارڈز، آواز، صوتی احکامات، ہنگامی مدد اور اشاروں کی زبان — بغیر کسی پیچیدگی کے۔"
              : "Combine touch cards, bilingual speech, voice commands, photo cards, and upcoming Pakistani Sign Language recognition without switching apps."}
          </p>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
            {modalities.map((m) => (
              <div
                key={m.label}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/90 bg-white/90 p-3.5 shadow-md shadow-sky-900/5 backdrop-blur"
              >
                <span className="text-2xl sm:text-3xl" aria-hidden>
                  {m.icon}
                </span>
                <span className="text-[11px] font-bold leading-tight text-ink/80 sm:text-xs">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <Link
              to="/dashboard"
              className="inline-flex min-h-11 items-center rounded-xl bg-royal px-6 py-3 text-sm font-bold text-white shadow-md shadow-royal/20 transition hover:bg-royal-dark"
            >
              {isUr ? "تمام فیچرز ڈیش بورڈ میں دیکھیں" : "Explore All 10 Workspace Modules"}
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Community Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isUr ? "والدین، اساتذہ اور معالجین کا اعتماد" : "Trusted by Families, Educators & Therapists"}
            </h2>
            <p className="mt-3 text-base text-ink/70">
              {isUr
                ? "پاکستان بھر میں گھروں، اسکولوں اور کلینکس کے لیے ڈیزائن کیا گیا۔"
                : "Built for real-world moments at home, in classrooms, and in speech therapy sessions."}
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {testimonials.slice(0, 2).map((item) => (
              <div key={item.name} className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <div>
                  <p className="text-sm text-amber" aria-label="5 out of 5 stars">
                    ★★★★★
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-ink/85">“{item.quote}”</p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <span className={`${item.tone} flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold`}>
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.name}</p>
                    <p className="text-xs text-ink/60">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {testimonials.slice(2).map((item) => (
              <div key={item.name} className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div>
                  <p className="text-xs text-amber" aria-label="5 out of 5 stars">
                    ★★★★★
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink/80">“{item.quote}”</p>
                </div>
                <div className="mt-5 flex items-center gap-2.5 pt-2">
                  <span className={`${item.tone} flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold`}>
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">{item.name}</p>
                    <p className="text-[11px] text-ink/60">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Free & Open Access Tiers */}
      <section id="access" className="border-t border-slate-100 bg-mist/45 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isUr ? "ہر فرد کے لیے سادہ اور مفت رسائی" : "Simple, Free & Open Access for Everyone"}
            </h2>
            <p className="mt-3 text-base text-ink/70">
              {isUr
                ? "سہارا ایک عوامی فلاحی اور اوپن سورس منصوبہ ہے — کوئی پوشیدہ فیس نہیں۔"
                : "Communication is a human right. Choose how you want to use SAHAARA — every mode is free."}
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`flex flex-col rounded-3xl bg-white p-6 ${
                  p.highlight
                    ? "border-2 border-royal shadow-xl shadow-royal/10"
                    : "border border-slate-200/90 shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-ink">{p.name}</h3>
                  {p.badge && (
                    <span className="rounded-full bg-royal/10 px-2.5 py-0.5 text-xs font-bold text-royal">{p.badge}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-ink/60">{p.sub}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-ink">{p.price}</span>
                  {p.period && <span className="text-xs font-bold text-ink/55">{p.period}</span>}
                </div>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink/80">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-0.5 text-xs font-bold text-royal" aria-hidden>
                        ✓
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={p.to}
                  className={`mt-6 flex min-h-11 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    p.highlight
                      ? "bg-royal text-white shadow-md shadow-royal/20 hover:bg-royal-dark"
                      : "border border-slate-200 bg-white text-ink hover:border-teal hover:bg-mist"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section id="faq" className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[20rem_1fr]">
          <div className="space-y-5">
            <h2 className="text-3xl font-bold tracking-tight">
              {isUr ? "اکثر پوچھے گئے سوالات" : "Frequently Asked Questions"}
            </h2>
            <div className="rounded-3xl border border-sky-100 bg-mist/70 p-5">
              <p className="text-sm font-bold text-ink">
                {isUr ? "فوری آزمانا چاہتے ہیں؟" : "Want to see it in action right now?"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                {isUr
                  ? "ڈیمو لاگ اِن یا مہمان موڈ کھولیں — کسی سیٹ اَپ کی ضرورت نہیں۔"
                  : "Jump straight into the interactive dashboard or try our 1-click Demo Caregiver login."}
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-royal px-4 py-2 text-xs font-bold text-white transition hover:bg-royal-dark"
              >
                {t("demoLoginTitle")}
              </Link>
            </div>
          </div>

          <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200/90 bg-white px-6">
            {faqs.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={f.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex min-h-11 w-full items-center justify-between gap-4 text-start text-base font-bold text-ink"
                  >
                    <span>{f.q}</span>
                    <span aria-hidden className="text-xl text-royal">
                      {open ? "−" : "+"}
                    </span>
                  </button>
                  {open && <p className="mt-2 pb-1 text-sm leading-relaxed text-ink/75">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Bottom Sky-Gradient CTA */}
      <section className="sky-band-bg py-16 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {isUr ? "آج ہی ہر آواز کو سہارا دیں" : "Start Communicating Confidently With SAHAARA"}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-ink/70">
            {isUr
              ? "موبائل، ٹیبلیٹ اور لیپ ٹاپ پر یکساں طور پر تیز، سادہ اور آف لائن۔"
              : "Open the workspace immediately as a guest or sign in with a one-click demo caregiver account."}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex min-h-12 items-center rounded-xl bg-royal px-6 py-3 text-base font-bold text-white shadow-md shadow-royal/20 transition hover:bg-royal-dark"
            >
              {t("openDashboard")}
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-12 items-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-base font-bold text-ink transition hover:border-teal"
            >
              {t("login")} / Demo
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Clean Multi-Column Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <div className="inline-flex items-center gap-2.5 text-xl font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal text-sm font-bold text-white">
                S
              </span>
              <span>{t("appName")}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">
              {t("tagline")} {isUr ? "یہ ایک معاون رابطہ ایپ ہے، طبی تشخیصی آلہ نہیں۔" : "An open-source assistive communication aid, not a medical or diagnostic product."}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink/55">
              {isUr ? "بات چیت" : "Communicate"}
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-bold text-ink/80">
              <li>
                <Link to="/dashboard" className="hover:text-teal">{t("dashboard")}</Link>
              </li>
              <li>
                <Link to="/board" className="hover:text-teal">{t("board")}</Link>
              </li>
              <li>
                <Link to="/feelings" className="hover:text-teal">{t("feelings")}</Link>
              </li>
              <li>
                <Link to="/emergency" className="text-coral hover:underline">{t("emergency")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink/55">
              {isUr ? "نگہداشت اور ٹولز" : "Caregiver & Tools"}
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-bold text-ink/80">
              <li>
                <Link to="/my-cards" className="hover:text-teal">{t("myCards")}</Link>
              </li>
              <li>
                <Link to="/routine" className="hover:text-teal">{t("routine")}</Link>
              </li>
              <li>
                <Link to="/voice" className="hover:text-teal">{t("voice")}</Link>
              </li>
              <li>
                <Link to="/sign" className="hover:text-teal">{t("sign")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink/55">
              {isUr ? "اکاؤنٹ اور رسائی" : "Account & Settings"}
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-bold text-ink/80">
              <li>
                <Link to="/login" className="hover:text-teal">{t("login")}</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal">{t("register")}</Link>
              </li>
              <li>
                <Link to="/caregiver" className="hover:text-teal">{t("caregiver")}</Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-teal">{t("settings")}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 pt-6 text-xs text-ink/60 sm:px-6">
          <span>© {new Date().getFullYear()} SAHAARA · Zebuilders Pakistan · GPL-3.0-or-later</span>
          <a href="#top" className="font-bold text-royal hover:underline">
            {isUr ? "اوپر جائیں ↑" : "Back to top ↑"}
          </a>
        </div>
      </footer>
    </div>
  );
}
