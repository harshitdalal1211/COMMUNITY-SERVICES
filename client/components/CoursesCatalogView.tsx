import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY, LEVEL_LABELS, TRACK_LABELS } from '../i18n.ts';
import type { Course, LangCode, Track } from '../types.ts';

interface CoursesCatalogViewProps {
  lang: LangCode;
  onToggleLang: () => void;
  onBack: () => void;
}

export function CoursesCatalogView({ lang, onToggleLang, onBack }: CoursesCatalogViewProps) {
  const t = COPY[lang];
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trackFilter, setTrackFilter] = useState<'all' | Track>('all');
  const [hindiOnly, setHindiOnly] = useState(false);
  const [mobileOnly, setMobileOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/courses/public')
      .then((res) => res.json())
      .then((data: { courses?: Course[] }) => {
        if (!cancelled) {
          setCourses(data.courses ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load courses right now.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = courses.filter((c) => {
    if (trackFilter !== 'all' && c.track !== trackFilter) return false;
    if (hindiOnly && !c.language.toLowerCase().includes('hindi')) return false;
    if (mobileOnly && !c.mobile_friendly) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 pb-16">
      <div className="flex items-center justify-between gap-4 mb-6">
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

      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14281D] mb-2">
        {t.catalogTitle}
      </h1>
      <p className="text-base text-[#485B4F] max-w-2xl mb-6">{t.catalogNote}</p>

      {/* Interactive Filter Controls */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {(['all', 'coding', 'design', 'data', 'marketing'] as const).map((tr) => {
          const active = trackFilter === tr;
          return (
            <button
              key={tr}
              type="button"
              onClick={() => setTrackFilter(tr)}
              className={`min-h-[42px] rounded-md border-2 border-[#14281D] px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#E89B2D] text-[#14281D] shadow-[2px_2px_0px_#14281D]'
                  : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
              }`}
            >
              {tr === 'all' ? t.allTracks : TRACK_LABELS[lang][tr]}
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={hindiOnly}
          onClick={() => setHindiOnly((v) => !v)}
          className={`min-h-[42px] rounded-md border-2 border-[#14281D] px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
            hindiOnly
              ? 'bg-[#2B6E6B] text-[#FFFDF9] shadow-[2px_2px_0px_#14281D]'
              : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
          }`}
        >
          Hindi / Bilingual
        </button>

        <button
          type="button"
          aria-pressed={mobileOnly}
          onClick={() => setMobileOnly((v) => !v)}
          className={`min-h-[42px] rounded-md border-2 border-[#14281D] px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
            mobileOnly
              ? 'bg-[#2B6E6B] text-[#FFFDF9] shadow-[2px_2px_0px_#14281D]'
              : 'bg-[#FFFDF9] text-[#485B4F] hover:bg-[#F3ECE0]'
          }`}
        >
          {t.mobileYes}
        </button>
      </div>

      {loading && <p className="text-base text-[#485B4F]">Loading courses...</p>}
      {error && (
        <p role="alert" className="text-base font-medium text-[#B84A27]">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((course) => (
            <article key={course.id} className="zine-card p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tabular text-[#2B6E6B] font-semibold mb-1">
                  {TRACK_LABELS[lang][course.track]} · {LEVEL_LABELS[lang][course.level] ?? course.level}
                </p>
                <h2 className="font-display text-lg font-bold text-[#14281D] mb-2 leading-snug">
                  {course.title}
                </h2>
                <p className="text-sm text-[#485B4F]">
                  {course.provider} · {course.language} · {course.duration} ·{' '}
                  {course.mobile_friendly ? t.mobileYes : t.mobileNo} ·{' '}
                  <span className="font-semibold text-[#14281D]">
                    {course.has_certificate ? t.freeCertYes : t.freeCertNo}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#14281D]/15 pt-3">
                <span className="font-mono-tabular text-xs text-[#485B4F]">
                  Verified {course.last_verified}
                </span>
                <a
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B84A27] hover:underline underline-offset-4"
                >
                  <span>{t.openCourse}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
