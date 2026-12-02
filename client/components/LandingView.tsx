import { ArrowRight, BookOpen } from 'lucide-react';
import { COPY } from '../i18n.ts';
import type { LangCode } from '../types.ts';
import { CompassDoodle, CurvedTrailArrow, HandDivider, HandUnderline } from './Doodles.tsx';

interface LandingViewProps {
  lang: LangCode;
  onToggleLang: () => void;
  onStart: () => void;
  onBrowseCourses: () => void;
}

export function LandingView({
  lang,
  onToggleLang,
  onStart,
  onBrowseCourses,
}: LandingViewProps) {
  const t = COPY[lang];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-16">
      {/* Language toggle bar below header */}
      <div className="flex items-center justify-between border-b border-[#14281D]/15 pb-3 mb-8 sm:mb-12">
        <span className="text-sm text-[#485B4F] font-medium">{t.heroKicker}</span>
        <button
          type="button"
          onClick={onToggleLang}
          className="zine-btn zine-btn-secondary px-3 py-1.5 text-sm min-h-[38px] cursor-pointer"
        >
          {t.langSwitchLabel}
        </button>
      </div>

      {/* Asymmetrical Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 text-left">
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.14] tracking-tight text-[#14281D]">
            {t.heroTitle}
          </h1>
          <HandUnderline className="w-56 sm:w-72 h-4 mt-2 mb-6" />

          <p className="text-lg sm:text-xl leading-relaxed text-[#485B4F] max-w-2xl mb-8">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-4">
            <button
              type="button"
              onClick={onStart}
              className="zine-btn zine-btn-primary px-7 py-3.5 text-lg min-h-[52px] cursor-pointer"
            >
              <span>{t.heroStartBtn}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onBrowseCourses}
              className="inline-flex items-center gap-2 px-3 py-2 text-base font-semibold text-[#2B6E6B] hover:text-[#14281D] underline underline-offset-4 min-h-[44px] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{t.heroBrowseLink}</span>
            </button>
          </div>

          <p className="text-sm text-[#485B4F]">{t.noSignupNote}</p>
        </div>

        {/* Right Zine Notebook Sample Card */}
        <div className="lg:col-span-5">
          <div className="zine-card p-6 sm:p-7 relative bg-[#FFFDF9]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#2B6E6B] font-medium">
                {t.sampleCardKicker}
              </p>
              <CompassDoodle className="w-12 h-12 shrink-0 -mt-1" />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14281D] mb-2">
              {t.sampleCardTitle}
            </h2>
            <p className="text-base text-[#485B4F] leading-relaxed mb-5">
              {t.sampleCardGoal}
            </p>

            <div className="border-t border-dashed border-[#14281D]/30 pt-3 text-sm text-[#14281D]/80 font-medium">
              {t.sampleCardMeta}
            </div>
          </div>
        </div>
      </section>

      <HandDivider className="my-12 sm:my-16" />

      {/* 3 Short Steps */}
      <section id="how-it-works" aria-labelledby="steps-heading">
        <h2
          id="steps-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-8"
        >
          {t.stepsHeading}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="zine-card-soft p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-tabular text-lg font-bold text-[#B84A27]">
                {t.step1Num}
              </span>
              <CurvedTrailArrow className="w-10 h-5 hidden md:block" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#14281D] mb-2">
              {t.step1Title}
            </h3>
            <p className="text-base text-[#485B4F] leading-relaxed">{t.step1Desc}</p>
          </div>

          <div className="zine-card-soft p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-tabular text-lg font-bold text-[#2B6E6B]">
                {t.step2Num}
              </span>
              <CurvedTrailArrow className="w-10 h-5 hidden md:block" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#14281D] mb-2">
              {t.step2Title}
            </h3>
            <p className="text-base text-[#485B4F] leading-relaxed">{t.step2Desc}</p>
          </div>

          <div className="zine-card-soft p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-tabular text-lg font-bold text-[#14281D]">
                {t.step3Num}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#14281D] mb-2">
              {t.step3Title}
            </h3>
            <p className="text-base text-[#485B4F] leading-relaxed">{t.step3Desc}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
