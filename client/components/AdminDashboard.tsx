import { Download, Edit2, LogOut, Plus, Power } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { AdminStats, Course, CourseLevel, Track } from '../types.ts';

interface AdminDashboardProps {
  onBack: () => void;
}

const TRACK_NAMES: Record<Track, string> = {
  coding: 'Coding',
  design: 'Design',
  data: 'Data',
  marketing: 'Marketing',
};

function sanitizeCsvCell(val: string | number | null | undefined): string {
  const s = String(val ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    provider: '',
    url: '',
    track: 'coding' as Track,
    level: 'beginner' as CourseLevel,
    language: 'English',
    duration: '10 hours',
    mobile_friendly: true,
    has_certificate: false,
    last_verified: new Date().toISOString().slice(0, 10),
  });
  const [courseSaveError, setCourseSaveError] = useState<string | null>(null);
  const [savingCourse, setSavingCourse] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data: { configured: boolean }) => {
        setConfigured(data.configured);
      })
      .catch(() => {
        setConfigured(true);
      });
  }, []);

  const loadDashboardData = useCallback(async (authToken: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const headers = { Authorization: `Bearer ${authToken}` };
      const [statsRes, coursesRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/courses', { headers }),
      ]);
      if (statsRes.status === 401 || coursesRes.status === 401) {
        setToken(null);
        throw new Error('Session expired. Please sign in again.');
      }
      if (!statsRes.ok || !coursesRes.ok) {
        throw new Error('Could not load dashboard metrics.');
      }
      const statsJson = (await statsRes.json()) as AdminStats;
      const coursesJson = (await coursesRes.json()) as { courses: Course[] };
      setStats(statsJson);
      setCourses(coursesJson.courses);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to load data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadDashboardData(token);
    }
  }, [token, loadDashboardData]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Setup failed.');
      }
      setConfigured(true);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Sign-in failed.');
      }
      setPassword('');
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!stats) return;
    const headers = [
      'ID',
      'Date',
      'First Name',
      'Track',
      'Education',
      'Pre Avg',
      'Post Avg',
      'Helpfulness (1-5)',
      'Comment',
    ];
    const rows = stats.recentFeedback.map((f) => [
      sanitizeCsvCell(f.id),
      sanitizeCsvCell(f.createdAt),
      sanitizeCsvCell(f.firstName),
      sanitizeCsvCell(f.track),
      sanitizeCsvCell(f.educationLevel),
      sanitizeCsvCell(f.preAvg),
      sanitizeCsvCell(f.postAvg),
      sanitizeCsvCell(f.helpful),
      sanitizeCsvCell(f.comment ?? ''),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `raah-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openAddCourse = () => {
    setEditingCourse(null);
    setCourseSaveError(null);
    setCourseForm({
      title: '',
      provider: '',
      url: '',
      track: 'coding',
      level: 'beginner',
      language: 'English',
      duration: '10 hours',
      mobile_friendly: true,
      has_certificate: false,
      last_verified: new Date().toISOString().slice(0, 10),
    });
    setShowCourseForm(true);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCourseSaveError(null);
    setCourseForm({
      title: c.title,
      provider: c.provider,
      url: c.url,
      track: c.track,
      level: c.level,
      language: c.language,
      duration: c.duration,
      mobile_friendly: Boolean(c.mobile_friendly),
      has_certificate: Boolean(c.has_certificate),
      last_verified: c.last_verified,
    });
    setShowCourseForm(true);
  };

  const handleSaveCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCourseSaveError(null);
    setSavingCourse(true);
    try {
      const endpoint = editingCourse
        ? `/api/admin/courses/${editingCourse.id}`
        : '/api/admin/courses';
      const method = editingCourse ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(courseForm),
      });
      const data = (await res.json()) as { course?: Course; error?: string };
      if (!res.ok || !data.course) {
        throw new Error(data.error || 'Could not save course.');
      }
      setShowCourseForm(false);
      await loadDashboardData(token);
    } catch (err) {
      setCourseSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleToggleActive = async (c: Course) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/courses/${c.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: c.is_active ? 0 : 1 }),
      });
      if (res.ok) {
        await loadDashboardData(token);
      }
    } catch {
      // handled on reload
    }
  };

  if (configured === null) {
    return (
      <div className="mx-auto max-w-md px-4 pt-12">
        <p className="text-base text-[#485B4F]">Checking admin status...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 pt-10 pb-20">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-[#485B4F] hover:text-[#14281D] underline underline-offset-4 mb-6 cursor-pointer"
        >
          ← Back to Raah
        </button>

        <div className="zine-card p-6 sm:p-8">
          <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#2B6E6B] font-semibold mb-2">
            Community Admin
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14281D] mb-2">
            {configured ? 'Admin Sign In' : 'Set Admin Password'}
          </h1>
          <p className="text-sm text-[#485B4F] mb-6">
            {configured
              ? 'Enter the coordinator password to view impact metrics and manage free courses.'
              : 'First-time setup: create a coordinator password (at least 8 characters) to lock this dashboard.'}
          </p>

          <form onSubmit={configured ? handleLogin : handleSetup} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#14281D] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border-2 border-[#14281D] bg-[#FFFDF9] px-3.5 py-2.5 text-base min-h-[46px]"
              />
            </div>

            {!configured && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-sm font-semibold text-[#14281D] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-md border-2 border-[#14281D] bg-[#FFFDF9] px-3.5 py-2.5 text-base min-h-[46px]"
                />
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="rounded-md border-2 border-[#B84A27] bg-[#FFFDF9] px-3.5 py-2.5 text-sm font-medium text-[#B84A27]"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="zine-btn zine-btn-primary w-full py-3 text-base min-h-[48px] cursor-pointer disabled:opacity-60"
            >
              {configured ? 'Sign in' : 'Save password & open dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const chartGroups = stats
    ? [
        {
          label: 'Overall',
          pre: stats.awarenessOverall.preAvg,
          post: stats.awarenessOverall.postAvg,
          count: stats.awarenessOverall.count,
        },
        ...stats.awarenessByTrack.map((t) => ({
          label: TRACK_NAMES[t.track],
          pre: t.preAvg,
          post: t.postAvg,
          count: t.count,
        })),
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-20 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#14281D]/15 pb-4">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#2B6E6B] font-semibold">
            Raah Impact & Course Manager
          </p>
          <h1 className="font-display text-3xl font-bold text-[#14281D]">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setToken(null)}
            className="zine-btn zine-btn-secondary px-3.5 py-2 text-sm min-h-[42px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {dataLoading && !stats && <p className="text-base text-[#485B4F]">Loading metrics...</p>}
      {dataError && (
        <div
          role="alert"
          className="rounded-md border-2 border-[#B84A27] bg-[#FFFDF9] p-4 text-sm font-medium text-[#B84A27]"
        >
          {dataError}
        </div>
      )}

      {stats && (
        <>
          {/* 4 KPI Cards */}
          <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="zine-card p-5">
              <p className="text-sm text-[#485B4F] font-medium">Total Sessions</p>
              <p className="font-mono-tabular text-3xl font-bold text-[#14281D] mt-1">
                {stats.cards.totalSessions}
              </p>
            </div>
            <div className="zine-card p-5">
              <p className="text-sm text-[#485B4F] font-medium">Roadmaps Generated</p>
              <p className="font-mono-tabular text-3xl font-bold text-[#14281D] mt-1">
                {stats.cards.roadmapsGenerated}
              </p>
            </div>
            <div className="zine-card p-5">
              <p className="text-sm text-[#485B4F] font-medium">Wizard Completion Rate</p>
              <p className="font-mono-tabular text-3xl font-bold text-[#2B6E6B] mt-1">
                {stats.cards.completionRate}%
              </p>
            </div>
            <div className="zine-card p-5">
              <p className="text-sm text-[#485B4F] font-medium">
                Avg Helpfulness ({stats.cards.feedbackCount} replies)
              </p>
              <p className="font-mono-tabular text-3xl font-bold text-[#B84A27] mt-1">
                {stats.cards.avgHelpfulness} / 5
              </p>
            </div>
          </section>

          {/* Pre vs Post Awareness Chart */}
          <section className="zine-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14281D]">
                  Pre vs. Post Career Awareness (1–5 Scale)
                </h2>
                <p className="text-sm text-[#485B4F]">
                  Paired student surveys before starting the wizard vs. after receiving their roadmap.
                </p>
              </div>
              <div className="flex items-center gap-5 text-sm font-medium">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-3.5 h-3.5 border border-[#14281D] bg-[#E89B2D]" />
                  Pre-survey
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-3.5 h-3.5 border border-[#14281D] bg-[#2B6E6B]" />
                  Post-survey
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 680 250"
                className="w-full min-w-[520px] max-w-3xl h-auto"
                role="img"
                aria-label="Bar chart comparing pre and post awareness scores overall and per track"
              >
                {/* Y-axis grid lines 1..5 */}
                {[1, 2, 3, 4, 5].map((tick) => {
                  const y = 200 - (tick / 5) * 165;
                  return (
                    <g key={tick}>
                      <line
                        x1="44"
                        y1={y}
                        x2="660"
                        y2={y}
                        stroke="#14281D"
                        strokeOpacity="0.14"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="34"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#485B4F] text-[11px]"
                        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}
                <line x1="44" y1="200" x2="660" y2="200" stroke="#14281D" strokeWidth="2" />

                {chartGroups.map((g, idx) => {
                  const groupX = 74 + idx * 118;
                  const preH = (g.pre / 5) * 165;
                  const postH = (g.post / 5) * 165;
                  return (
                    <g key={g.label}>
                      {/* Pre bar */}
                      <rect
                        x={groupX}
                        y={200 - preH}
                        width="30"
                        height={Math.max(preH, 2)}
                        fill="#E89B2D"
                        stroke="#14281D"
                        strokeWidth="1.5"
                      />
                      <text
                        x={groupX + 15}
                        y={200 - preH - 6}
                        textAnchor="middle"
                        className="fill-[#14281D] text-[11px] font-medium"
                        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                      >
                        {g.pre > 0 ? g.pre.toFixed(1) : '—'}
                      </text>

                      {/* Post bar */}
                      <rect
                        x={groupX + 36}
                        y={200 - postH}
                        width="30"
                        height={Math.max(postH, 2)}
                        fill="#2B6E6B"
                        stroke="#14281D"
                        strokeWidth="1.5"
                      />
                      <text
                        x={groupX + 51}
                        y={200 - postH - 6}
                        textAnchor="middle"
                        className="fill-[#14281D] text-[11px] font-medium"
                        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                      >
                        {g.post > 0 ? g.post.toFixed(1) : '—'}
                      </text>

                      <text
                        x={groupX + 33}
                        y="222"
                        textAnchor="middle"
                        className="fill-[#14281D] text-[12px] font-semibold"
                      >
                        {g.label}
                      </text>
                      <text
                        x={groupX + 33}
                        y="238"
                        textAnchor="middle"
                        className="fill-[#485B4F] text-[10px]"
                        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                      >
                        n={g.count}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Recent Feedback Table */}
          <section className="zine-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-2xl font-bold text-[#14281D]">
                Recent Feedback Comments
              </h2>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={stats.recentFeedback.length === 0}
                className="zine-btn zine-btn-secondary px-4 py-2 text-sm min-h-[42px] cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download CSV</span>
              </button>
            </div>

            {stats.recentFeedback.length === 0 ? (
              <p className="text-sm text-[#485B4F]">
                No feedback responses submitted yet. Complete a student session to see entries here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b-2 border-[#14281D] text-xs uppercase tracking-wider text-[#485B4F]">
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 pr-4">Track</th>
                      <th className="py-2.5 pr-4">Pre → Post</th>
                      <th className="py-2.5 pr-4">Helpful</th>
                      <th className="py-2.5 pr-4">Comment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#14281D]/15">
                    {stats.recentFeedback.map((fb) => (
                      <tr key={fb.id}>
                        <td className="py-3 pr-4 font-medium text-[#14281D] whitespace-nowrap">
                          {fb.firstName}
                        </td>
                        <td className="py-3 pr-4 capitalize text-[#485B4F] whitespace-nowrap">
                          {fb.track}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular whitespace-nowrap">
                          {fb.preAvg} → {fb.postAvg}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular whitespace-nowrap">
                          {fb.helpful} / 5
                        </td>
                        <td className="py-3 pr-4 text-[#14281D] max-w-md">
                          {fb.comment || <span className="text-[#485B4F]">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Course Manager */}
      <section className="zine-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14281D]">
              Curated Course Manager ({courses.length})
            </h2>
            <p className="text-sm text-[#485B4F]">
              Note: Free course URLs and certificate policies change periodically — re-verify links every 90 days.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddCourse}
            className="zine-btn zine-btn-primary px-4 py-2 text-sm min-h-[42px] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add course</span>
          </button>
        </div>

        {showCourseForm && (
          <form
            onSubmit={handleSaveCourse}
            className="zine-card-soft p-5 mb-6 space-y-4"
          >
            <h3 className="font-display text-xl font-bold text-[#14281D]">
              {editingCourse ? 'Edit Course' : 'Add New Free Course'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Provider</label>
                <input
                  type="text"
                  required
                  value={courseForm.provider}
                  onChange={(e) => setCourseForm({ ...courseForm, provider: e.target.value })}
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Course URL (https://...)</label>
                <input
                  type="url"
                  required
                  value={courseForm.url}
                  onChange={(e) => setCourseForm({ ...courseForm, url: e.target.value })}
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Track</label>
                <select
                  value={courseForm.track}
                  onChange={(e) =>
                    setCourseForm({ ...courseForm, track: e.target.value as Track })
                  }
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                >
                  <option value="coding">Coding</option>
                  <option value="design">Design</option>
                  <option value="data">Data</option>
                  <option value="marketing">Marketing</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Level</label>
                <select
                  value={courseForm.level}
                  onChange={(e) =>
                    setCourseForm({ ...courseForm, level: e.target.value as CourseLevel })
                  }
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="job-ready">Job-ready</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Language</label>
                <input
                  type="text"
                  required
                  value={courseForm.language}
                  onChange={(e) => setCourseForm({ ...courseForm, language: e.target.value })}
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Duration</label>
                <input
                  type="text"
                  required
                  value={courseForm.duration}
                  onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Last Verified (YYYY-MM-DD)</label>
                <input
                  type="date"
                  value={courseForm.last_verified}
                  onChange={(e) =>
                    setCourseForm({ ...courseForm, last_verified: e.target.value })
                  }
                  className="w-full rounded border-2 border-[#14281D] bg-[#FFFDF9] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-6 pt-4">
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={courseForm.mobile_friendly}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, mobile_friendly: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#2B6E6B]"
                  />
                  Mobile-friendly
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={courseForm.has_certificate}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, has_certificate: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#2B6E6B]"
                  />
                  Free certificate
                </label>
              </div>
            </div>

            {courseSaveError && (
              <p role="alert" className="text-sm font-medium text-[#B84A27]">
                {courseSaveError}
              </p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingCourse}
                className="zine-btn zine-btn-primary px-4 py-2 text-sm min-h-[42px] cursor-pointer"
              >
                {editingCourse ? 'Update course' : 'Save course'}
              </button>
              <button
                type="button"
                onClick={() => setShowCourseForm(false)}
                className="zine-btn zine-btn-secondary px-4 py-2 text-sm min-h-[42px] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#14281D] text-xs uppercase tracking-wider text-[#485B4F]">
                <th className="py-2.5 pr-4">Course & Provider</th>
                <th className="py-2.5 pr-4">Track / Level</th>
                <th className="py-2.5 pr-4">Lang</th>
                <th className="py-2.5 pr-4">Verified</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14281D]/15">
              {courses.map((c) => (
                <tr key={c.id} className={c.is_active ? '' : 'opacity-60'}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#14281D]">{c.title}</p>
                    <p className="text-xs text-[#485B4F]">
                      {c.provider} · {c.duration}
                    </p>
                  </td>
                  <td className="py-3 pr-4 capitalize whitespace-nowrap">
                    {c.track} · {c.level}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">{c.language}</td>
                  <td className="py-3 pr-4 font-mono-tabular whitespace-nowrap">
                    {c.last_verified}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap font-medium">
                    {c.is_active ? 'Active' : 'Inactive'}
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCourse(c)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B6E6B] hover:underline cursor-pointer px-2 py-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84A27] hover:underline cursor-pointer px-2 py-1"
                      >
                        <Power className="w-3.5 h-3.5" aria-hidden="true" />
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
