import { COPY } from '../i18n.ts';
import type { LangCode } from '../types.ts';

export type ActivePage = 'landing' | 'pre' | 'wizard' | 'results' | 'courses' | 'admin';

interface HeaderProps {
  lang: LangCode;
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onStartFlow: () => void;
}

export function Header({ lang, activePage, onNavigate, onStartFlow }: HeaderProps) {
  const t = COPY[lang];

  return (
    <header className="no-print border-b-2 border-[#14281D] bg-[#FAF6EF]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-2xl font-bold tracking-tight text-[#14281D] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#B84A27] transition-colors"
        >
          Raah
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 sm:gap-7 text-sm sm:text-base font-medium text-[#485B4F]"
        >
          <button
            type="button"
            onClick={() => {
              onNavigate('landing');
              setTimeout(() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
            className="hidden sm:inline-block hover:text-[#14281D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navHow}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className={`hover:text-[#14281D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'courses' ? 'text-[#14281D] underline font-semibold' : ''
            }`}
          >
            {t.navCourses}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`hover:text-[#14281D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'admin' ? 'text-[#14281D] underline font-semibold' : ''
            }`}
          >
            {t.navAdmin}
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartFlow}
            className="zine-btn zine-btn-primary px-4 py-2 text-sm sm:text-base min-h-[42px] cursor-pointer"
          >
            {t.navStart}
          </button>
        </div>
      </div>
    </header>
  );
}
