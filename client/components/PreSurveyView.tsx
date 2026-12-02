import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { COPY } from '../i18n.ts';
import type { LangCode, PrePostSurvey } from '../types.ts';

interface PreSurveyViewProps {
  lang: LangCode;
  onToggleLang: () => void;
  onComplete: (sessionId: string, firstName: string, preSurvey: PrePostSurvey) => void;
  onBack: () => void;
}

export function PreSurveyView({
  lang,
  onToggleLang,
  onComplete,
  onBack,
}: PreSurveyViewProps) {
  const t = COPY[lang];
  const [firstName, setFirstName] = useState('');
  const [q1, setQ1] = useState<number>(2);
  const [q2, setQ2] = useState<number>(2);
  const [q3, setQ3] = useState<number>(2);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          languagePref: lang,
          preSurvey: { q1, q2, q3 },
        }),
      });
      const data = (await res.json()) as { sessionId?: string; error?: string };
      if (!res.ok || !data.sessionId) {
        throw new Error(data.error || 'Could not start session. Please try again.');
      }
      onComplete(data.sessionId, firstName.trim(), { q1, q2, q3 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderScale = (
    questionId: string,
    label: string,
    value: number,
    onChange: (n: number) => void,
  ) => (
    <fieldset className="space-y-3">
      <legend className="text-base sm:text-lg font-semibold text-[#14281D]">{label}</legend>
      <div className="grid grid-cols-5 gap-2 sm:gap-3" role="radiogroup" aria-labelledby={questionId}>
        {[1, 2, 3, 4, 5].map((num) => {
          const selected = value === num;
          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(num)}
              className={`min-h-[52px] rounded-md border-2 border-[#14281D] px-2 py-2 text-center transition-all cursor-pointer ${
                selected
                  ? 'bg-[#E89B2D] text-[#14281D] font-bold shadow-[2px_2px_0px_#14281D]'
                  : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
              }`}
            >
              <span className="font-mono-tabular block text-lg leading-none">{num}</span>
              <span className="block text-[11px] sm:text-xs leading-tight mt-1">
                {t.scale1to5[num - 1]}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 pt-6 pb-16">
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-[#485B4F] hover:text-[#14281D] underline underline-offset-4 min-h-[40px] cursor-pointer"
        >
          ← {t.backBtn}
        </button>
        <button
          type="button"
          onClick={onToggleLang}
          className="zine-btn zine-btn-secondary px-3 py-1.5 text-sm min-h-[38px] cursor-pointer"
        >
          {t.langSwitchLabel}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="zine-card p-6 sm:p-8"
      >
        <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#2B6E6B] font-semibold mb-2">
          {t.preKicker}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-2">
          {t.preTitle}
        </h1>
        <p className="text-base text-[#485B4F] mb-6">{t.preSub}</p>

        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label
              htmlFor="student-first-name"
              className="block text-sm font-semibold text-[#14281D] mb-1.5"
            >
              {t.firstNameLabel}
            </label>
            <input
              id="student-first-name"
              type="text"
              maxLength={40}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={t.firstNamePlaceholder}
              className="w-full rounded-md border-2 border-[#14281D] bg-[#FFFDF9] px-3.5 py-2.5 text-base text-[#14281D] placeholder:text-[#485B4F]/60 min-h-[46px]"
            />
          </div>

          {renderScale('pre-q1', t.q1Label, q1, setQ1)}
          {renderScale('pre-q2', t.q2Label, q2, setQ2)}
          {renderScale('pre-q3', t.q3Label, q3, setQ3)}

          {error && (
            <div
              role="alert"
              className="rounded-md border-2 border-[#B84A27] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#B84A27]"
            >
              {error}
            </div>
          )}

          <div className="pt-2 space-y-4">
            <button
              type="submit"
              disabled={submitting}
              className="zine-btn zine-btn-primary w-full py-3.5 text-lg min-h-[52px] cursor-pointer disabled:opacity-60"
            >
              <span>{t.preContinueBtn}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <p className="text-xs sm:text-sm text-[#485B4F] leading-relaxed">
              {t.privacyNote}
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
