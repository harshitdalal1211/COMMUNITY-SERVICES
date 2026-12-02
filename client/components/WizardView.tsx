import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { COPY } from '../i18n.ts';
import type {
  DeviceAccess,
  InterestOption,
  InternetQuality,
  LangCode,
  RoadmapResult,
  StudentProfile,
} from '../types.ts';

interface WizardViewProps {
  lang: LangCode;
  sessionId: string;
  onToggleLang: () => void;
  onRoadmapReady: (roadmap: RoadmapResult, profile: StudentProfile) => void;
  onBackToPre: () => void;
}

export function WizardView({
  lang,
  sessionId,
  onToggleLang,
  onRoadmapReady,
  onBackToPre,
}: WizardViewProps) {
  const t = COPY[lang];
  const [step, setStep] = useState<number>(1);
  const [educationLevel, setEducationLevel] = useState<string>('Class 11-12');
  const [interest, setInterest] = useState<InterestOption>('not_sure');
  const [basicsComputer, setBasicsComputer] = useState<number>(2);
  const [basicsEnglish, setBasicsEnglish] = useState<number>(2);
  const [basicsMath, setBasicsMath] = useState<number>(2);
  const [weeklyHours, setWeeklyHours] = useState<number>(4);
  const [deviceAccess, setDeviceAccess] = useState<DeviceAccess>('phone_only');
  const [internetQuality, setInternetQuality] = useState<InternetQuality>('low_data');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    const profile: StudentProfile = {
      educationLevel,
      interest,
      basicsComputer,
      basicsEnglish,
      basicsMath,
      weeklyHours,
      deviceAccess,
      internetQuality,
    };

    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          profile,
          lang,
        }),
      });
      const data = (await res.json()) as { roadmap?: RoadmapResult; error?: string };
      if (!res.ok || !data.roadmap) {
        throw new Error(data.error || 'Could not generate roadmap. Please try again.');
      }
      onRoadmapReady(data.roadmap, profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 sm:px-6 pt-12 pb-20">
        <div className="zine-card p-8 text-left space-y-4">
          <div className="inline-flex items-center gap-3 text-[#B84A27]">
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            <span className="font-mono-tabular text-sm font-semibold uppercase tracking-wider">
              Raah
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D]">
            {t.loadingTitle}
          </h2>
          <p className="text-base text-[#485B4F] leading-relaxed">{t.loadingDesc}</p>
        </div>
      </div>
    );
  }

  const renderBasicsRow = (
    label: string,
    value: number,
    onChange: (n: number) => void,
  ) => (
    <fieldset className="space-y-2.5">
      <legend className="text-base font-semibold text-[#14281D]">{label}</legend>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {t.basicsScale.map((opt) => {
          const active = value === opt.score;
          return (
            <button
              key={opt.score}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.score)}
              className={`min-h-[48px] rounded-md border-2 border-[#14281D] px-3 py-2 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#E89B2D] text-[#14281D] font-bold shadow-[2px_2px_0px_#14281D]'
                  : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
              }`}
            >
              <span className="font-mono-tabular text-xs mr-1.5">{opt.score}.</span>
              <span className="text-sm">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 pt-6 pb-16">
      {/* Top progress & language bar */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <span className="font-mono-tabular text-sm font-semibold text-[#2B6E6B]">
          {t.wizardStepOf.replace('{n}', String(step))}
        </span>
        <button
          type="button"
          onClick={onToggleLang}
          className="zine-btn zine-btn-secondary px-3 py-1.5 text-sm min-h-[38px] cursor-pointer"
        >
          {t.langSwitchLabel}
        </button>
      </div>

      {/* Crisp ink progress bar */}
      <div
        className="w-full h-3 bg-[#F3ECE0] border-2 border-[#14281D] rounded-sm mb-6 overflow-hidden"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={5}
      >
        <div
          className="h-full bg-[#2B6E6B] transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${step / 5})` }}
        />
      </div>

      <div className="zine-card p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.16 }}
          >
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-1.5">
                    {t.step1Q}
                  </h1>
                  <p className="text-base text-[#485B4F]">{t.step1Hint}</p>
                </div>
                <div className="space-y-2.5" role="radiogroup" aria-label={t.step1Q}>
                  {t.educationOptions.map((opt) => {
                    const active = educationLevel === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setEducationLevel(opt.value)}
                        className={`w-full min-h-[52px] rounded-md border-2 border-[#14281D] px-4 py-3 text-left text-base font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#E89B2D] text-[#14281D] shadow-[3px_3px_0px_#14281D]'
                            : 'bg-[#FFFDF9] text-[#14281D] hover:bg-[#F3ECE0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-1.5">
                    {t.step2Q}
                  </h1>
                  <p className="text-base text-[#485B4F]">{t.step2Hint}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={t.step2Q}>
                  {t.interestOptions.map((opt) => {
                    const active = interest === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setInterest(opt.value as InterestOption)}
                        className={`min-h-[68px] rounded-md border-2 border-[#14281D] px-4 py-3 text-left transition-all cursor-pointer ${
                          opt.value === 'not_sure' ? 'sm:col-span-2' : ''
                        } ${
                          active
                            ? 'bg-[#E89B2D] text-[#14281D] shadow-[3px_3px_0px_#14281D]'
                            : 'bg-[#FFFDF9] text-[#14281D] hover:bg-[#F3ECE0]'
                        }`}
                      >
                        <span className="block text-base font-bold">{opt.label}</span>
                        <span className="block text-sm text-[#14281D]/80 mt-0.5">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-1.5">
                    {t.step3Q}
                  </h1>
                  <p className="text-base text-[#485B4F]">{t.step3Hint}</p>
                </div>
                {renderBasicsRow(t.computerLabel, basicsComputer, setBasicsComputer)}
                {renderBasicsRow(t.englishLabel, basicsEnglish, setBasicsEnglish)}
                {renderBasicsRow(t.mathLabel, basicsMath, setBasicsMath)}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-1.5">
                    {t.step4Q}
                  </h1>
                  <p className="text-base text-[#485B4F]">{t.step4Hint}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={t.step4Q}>
                  {t.hoursOptions.map((opt) => {
                    const active = weeklyHours === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setWeeklyHours(opt.value)}
                        className={`min-h-[68px] rounded-md border-2 border-[#14281D] px-4 py-3 text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#E89B2D] text-[#14281D] shadow-[3px_3px_0px_#14281D]'
                            : 'bg-[#FFFDF9] text-[#14281D] hover:bg-[#F3ECE0]'
                        }`}
                      >
                        <span className="block font-mono-tabular text-base font-bold">
                          {opt.label}
                        </span>
                        <span className="block text-sm text-[#14281D]/80 mt-0.5">{opt.note}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-1.5">
                    {t.step5Q}
                  </h1>
                  <p className="text-base text-[#485B4F]">{t.step5Hint}</p>
                </div>

                <fieldset className="space-y-2.5">
                  <legend className="text-base font-semibold text-[#14281D]">{t.deviceLabel}</legend>
                  <div className="space-y-2.5">
                    {t.deviceOptions.map((opt) => {
                      const active = deviceAccess === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setDeviceAccess(opt.value as DeviceAccess)}
                          className={`w-full min-h-[48px] rounded-md border-2 border-[#14281D] px-4 py-2.5 text-left text-base font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#E89B2D] text-[#14281D] shadow-[2px_2px_0px_#14281D]'
                              : 'bg-[#FFFDF9] text-[#14281D] hover:bg-[#F3ECE0]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="space-y-2.5">
                  <legend className="text-base font-semibold text-[#14281D]">
                    {t.internetLabel}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {t.internetOptions.map((opt) => {
                      const active = internetQuality === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setInternetQuality(opt.value as InternetQuality)}
                          className={`min-h-[48px] rounded-md border-2 border-[#14281D] px-4 py-2.5 text-left text-base font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#E89B2D] text-[#14281D] shadow-[2px_2px_0px_#14281D]'
                              : 'bg-[#FFFDF9] text-[#14281D] hover:bg-[#F3ECE0]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-md border-2 border-[#B84A27] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#B84A27]"
          >
            {error}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#14281D]/15 pt-5">
          <button
            type="button"
            onClick={() => {
              if (step === 1) {
                onBackToPre();
              } else {
                setStep((s) => s - 1);
              }
            }}
            className="zine-btn zine-btn-secondary px-4 py-2.5 text-base min-h-[46px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backBtn}</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="zine-btn zine-btn-primary px-6 py-2.5 text-base min-h-[46px] cursor-pointer"
            >
              <span>{t.nextBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              className="zine-btn zine-btn-primary px-6 py-2.5 text-base min-h-[48px] cursor-pointer"
            >
              <span>{t.generateBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
