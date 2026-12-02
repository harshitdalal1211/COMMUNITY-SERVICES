import { ExternalLink, MessageCircle, Printer, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { COPY, LEVEL_LABELS, TRACK_LABELS } from '../i18n.ts';
import type { LangCode, PrePostSurvey, RoadmapResult } from '../types.ts';
import { HandDivider, HandUnderline } from './Doodles.tsx';

interface RoadmapViewProps {
  lang: LangCode;
  sessionId: string;
  firstName: string;
  roadmap: RoadmapResult;
  onToggleLang: () => void;
  onStartOver: () => void;
}

export function RoadmapView({
  lang,
  sessionId,
  firstName,
  roadmap,
  onToggleLang,
  onStartOver,
}: RoadmapViewProps) {
  const t = COPY[lang];
  const trackLabel = TRACK_LABELS[lang][roadmap.track];
  const levelLabel = LEVEL_LABELS[lang][roadmap.level] ?? roadmap.level;

  const [postQ1, setPostQ1] = useState<number>(4);
  const [postQ2, setPostQ2] = useState<number>(4);
  const [postQ3, setPostQ3] = useState<number>(4);
  const [helpful, setHelpful] = useState<number>(4);
  const [comment, setComment] = useState<string>('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const buildWhatsAppHref = () => {
    const lines = [
      `${firstName ? `${firstName}'s ` : ''}Raah Learning Path: ${trackLabel} (${roadmap.weekCount} weeks)`,
      '',
      ...roadmap.weeks.map(
        (w) =>
          `Week ${w.week}: ${w.title} (${w.hours} hrs) - ${w.resources[0]?.title ?? ''}`,
      ),
      '',
      'All 100% free courses via Raah.',
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setSavingFeedback(true);
    const postSurvey: PrePostSurvey = { q1: postQ1, q2: postQ2, q3: postQ3 };
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          postSurvey,
          helpful,
          comment: comment.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not save feedback.');
      }
      setFeedbackSaved(true);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSavingFeedback(false);
    }
  };

  const renderPostScale = (
    id: string,
    label: string,
    value: number,
    onChange: (n: number) => void,
    labels: readonly string[],
  ) => (
    <fieldset className="space-y-2.5">
      <legend className="text-sm sm:text-base font-semibold text-[#14281D]">{label}</legend>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-labelledby={id}>
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(num)}
              className={`min-h-[48px] rounded-md border-2 border-[#14281D] px-1.5 py-2 text-center transition-all cursor-pointer ${
                active
                  ? 'bg-[#E89B2D] text-[#14281D] font-bold shadow-[2px_2px_0px_#14281D]'
                  : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
              }`}
            >
              <span className="font-mono-tabular block text-base leading-none">{num}</span>
              <span className="block text-[11px] leading-tight mt-1">{labels[num - 1]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-6 pb-20">
      {/* Top utility bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#485B4F] hover:text-[#14281D] underline underline-offset-4 min-h-[40px] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{t.startOverBtn}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="zine-btn zine-btn-secondary px-3 py-1.5 text-sm min-h-[38px] cursor-pointer"
        >
          {t.langSwitchLabel}
        </button>
      </div>

      {/* Results Header */}
      <section className="mb-8">
        <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#2B6E6B] font-semibold mb-2">
          {t.resultsKicker} · {levelLabel} · {roadmap.weekCount} {t.weekLabel}s
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14281D] leading-tight">
          {firstName ? `${firstName} — ` : ''}
          {trackLabel}
        </h1>
        <HandUnderline className="w-52 h-4 mt-1 mb-4" />
        <p className="text-lg text-[#485B4F] max-w-2xl leading-relaxed">{roadmap.trackIntro}</p>

        {/* Action buttons */}
        <div className="no-print flex flex-wrap items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="zine-btn zine-btn-secondary px-4 py-2.5 text-sm sm:text-base min-h-[46px] cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t.savePdfBtn}</span>
          </button>

          <a
            href={buildWhatsAppHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="zine-btn zine-btn-marigold px-4 py-2.5 text-sm sm:text-base min-h-[46px]"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t.shareWhatsappBtn}</span>
          </a>
        </div>
      </section>

      {/* Plain-language Skill Gaps Summary */}
      <section aria-labelledby="skill-gaps-title" className="zine-card-soft p-5 sm:p-6 mb-10">
        <h2
          id="skill-gaps-title"
          className="font-display text-xl font-bold text-[#14281D] mb-2"
        >
          {t.skillGapsHeading}
        </h2>
        <p className="text-base text-[#14281D]/90 leading-relaxed max-w-3xl">
          {roadmap.skillGapsSummary}
        </p>
        {roadmap.source === 'fallback' && (
          <p className="mt-2 text-xs text-[#485B4F]">{t.fallbackNote}</p>
        )}
      </section>

      {/* Hand-drawn Trail Map Timeline */}
      <section aria-label="Weekly learning trail" className="relative pl-6 sm:pl-10">
        {/* Hand-drawn dashed trail line */}
        <svg
          aria-hidden="true"
          className="absolute left-2.5 sm:left-4 top-4 bottom-6 w-4 h-[calc(100%-2rem)] pointer-events-none"
          preserveAspectRatio="none"
          viewBox="0 0 16 400"
        >
          <path
            d="M8 0 Q 13 60, 8 120 T 8 240 T 8 360 L 8 400"
            fill="none"
            stroke="#14281D"
            strokeWidth="2.5"
            strokeDasharray="7 7"
            strokeLinecap="round"
          />
        </svg>

        <div className="space-y-8">
          {roadmap.weeks.map((week, idx) => (
            <motion.article
              key={week.week}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.06, 0.36) }}
              className="relative"
            >
              {/* Numbered Stop Marker */}
              <div
                aria-hidden="true"
                className="absolute -left-[26px] sm:-left-[38px] top-5 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#14281D] bg-[#E89B2D] font-mono-tabular text-xs sm:text-sm font-bold text-[#14281D] shadow-[2px_2px_0px_#14281D]"
              >
                {String(week.week).padStart(2, '0')}
              </div>

              <div className="zine-card p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <span className="font-mono-tabular text-xs uppercase tracking-wider font-semibold text-[#B84A27]">
                    {t.weekLabel} {String(week.week).padStart(2, '0')}
                  </span>
                  <span className="font-mono-tabular text-xs font-medium text-[#485B4F]">
                    ~{week.hours} {t.hoursPerWeek}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14281D] mb-2">
                  {week.title}
                </h3>

                <p className="text-sm sm:text-base text-[#14281D]/90 mb-5">
                  <span className="font-semibold text-[#2B6E6B]">{t.outcomeLabel}: </span>
                  {week.goal}
                </p>

                {/* Free Courses for this week */}
                <div className="border-t border-dashed border-[#14281D]/25 pt-4 space-y-3">
                  {week.resources.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-[#14281D]/25 bg-[#FAF6EF] p-3.5"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="font-semibold text-base text-[#14281D] leading-snug">
                          {course.title}
                        </p>
                        {/* Zero-pill metadata separated by interpuncts */}
                        <p className="text-xs sm:text-sm text-[#485B4F]">
                          <span>{course.provider}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{course.language}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{course.duration}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{course.mobile_friendly ? t.mobileYes : t.mobileNo}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-medium text-[#2B6E6B]">
                            {course.has_certificate ? t.freeCertYes : t.freeCertNo}
                          </span>
                        </p>
                      </div>

                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="zine-btn zine-btn-secondary px-3.5 py-2 text-sm min-h-[42px] shrink-0"
                      >
                        <span>{t.openCourse}</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <HandDivider className="no-print my-12" />

      {/* Post-Awareness Survey */}
      <section className="no-print" aria-labelledby="post-survey-heading">
        {feedbackSaved ? (
          <div className="zine-card p-6 sm:p-8 bg-[#FFFDF9]">
            <h2 className="font-display text-2xl font-bold text-[#2B6E6B] mb-2">
              {t.feedbackSavedTitle}
            </h2>
            <p className="text-base text-[#485B4F]">{t.feedbackSavedDesc}</p>
          </div>
        ) : (
          <div className="zine-card p-6 sm:p-8">
            <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#2B6E6B] font-semibold mb-2">
              {t.postKicker}
            </p>
            <h2
              id="post-survey-heading"
              className="font-display text-2xl font-bold text-[#14281D] mb-6"
            >
              {t.postTitle}
            </h2>

            <form onSubmit={handleFeedbackSubmit} className="space-y-6">
              {renderPostScale('post-q1', t.q1Label, postQ1, setPostQ1, t.scale1to5)}
              {renderPostScale('post-q2', t.q2Label, postQ2, setPostQ2, t.scale1to5)}
              {renderPostScale('post-q3', t.q3Label, postQ3, setPostQ3, t.scale1to5)}
              {renderPostScale('post-helpful', t.helpfulLabel, helpful, setHelpful, t.helpfulScale)}

              <div>
                <label
                  htmlFor="feedback-comment"
                  className="block text-sm font-semibold text-[#14281D] mb-1.5"
                >
                  {t.commentLabel}
                </label>
                <textarea
                  id="feedback-comment"
                  rows={3}
                  maxLength={600}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t.commentPlaceholder}
                  className="w-full rounded-md border-2 border-[#14281D] bg-[#FFFDF9] p-3 text-base text-[#14281D] placeholder:text-[#485B4F]/60"
                />
              </div>

              {feedbackError && (
                <div
                  role="alert"
                  className="rounded-md border-2 border-[#B84A27] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#B84A27]"
                >
                  {feedbackError}
                </div>
              )}

              <button
                type="submit"
                disabled={savingFeedback}
                className="zine-btn zine-btn-primary px-6 py-3 text-base min-h-[48px] cursor-pointer disabled:opacity-60"
              >
                {t.submitFeedbackBtn}
              </button>
            </form>
          </div>
        )}

        <p className="mt-6 text-xs sm:text-sm text-[#485B4F] leading-relaxed">
          {t.privacyNote}
        </p>
      </section>
    </div>
  );
}
