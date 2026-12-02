import crypto from 'node:crypto';
import express from 'express';
import {
  claimInitialAdminPassword,
  getAdminAuthStatus,
  issueAdminToken,
  requireAdmin,
  verifyAdminPassword,
  verifyAdminToken,
} from './auth.ts';
import { db } from './db.ts';
import { generatePersonalizedRoadmap } from './recommender.ts';
import type {
  Course,
  CourseLevel,
  DeviceAccess,
  InterestOption,
  InternetQuality,
  LangCode,
  StudentProfile,
  Track,
} from './types.ts';

export const apiRouter = express.Router();

const VALID_TRACKS = new Set<Track>(['coding', 'design', 'data', 'marketing']);
const VALID_LEVELS = new Set<CourseLevel>(['beginner', 'intermediate', 'job-ready']);
const VALID_INTERESTS = new Set<InterestOption>(['coding', 'design', 'data', 'marketing', 'not_sure']);
const VALID_DEVICES = new Set<DeviceAccess>(['phone_only', 'shared_computer', 'own_laptop']);
const VALID_INTERNET = new Set<InternetQuality>(['low_data', 'steady_data']);
const VALID_EDUCATION = new Set<string>([
  'Class 8-10',
  'Class 11-12',
  'Diploma',
  'Undergraduate',
  'Other',
]);

function isValidRating(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

// 1. POST /api/session — Create anonymous session with optional first name & pre-awareness survey
apiRouter.post('/session', (req, res) => {
  const { firstName, languagePref, preSurvey } = req.body ?? {};

  if (
    !preSurvey ||
    !isValidRating(preSurvey.q1, 1, 5) ||
    !isValidRating(preSurvey.q2, 1, 5) ||
    !isValidRating(preSurvey.q3, 1, 5)
  ) {
    res.status(400).json({ error: 'Please answer all 3 quick awareness questions (1-5).' });
    return;
  }

  const cleanName =
    typeof firstName === 'string' && firstName.trim().length > 0
      ? firstName.trim().slice(0, 40)
      : null;
  const lang: LangCode = languagePref === 'hi' ? 'hi' : 'en';
  const sessionId = crypto.randomUUID();

  db.prepare(`
    INSERT INTO sessions (id, first_name, language_pref, pre_q1, pre_q2, pre_q3)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(sessionId, cleanName, lang, preSurvey.q1, preSurvey.q2, preSurvey.q3);

  res.status(201).json({ sessionId });
});

// 2. POST /api/roadmap — Save wizard answers & generate hybrid roadmap
apiRouter.post('/roadmap', async (req, res) => {
  try {
    const { sessionId, profile, lang } = req.body ?? {};
    if (typeof sessionId !== 'string' || sessionId.trim().length < 10) {
      res.status(400).json({ error: 'Valid session ID is required.' });
      return;
    }

    const existing = db
      .prepare('SELECT id FROM sessions WHERE id = ?')
      .get(sessionId) as { id: string } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Session not found. Please start again.' });
      return;
    }

    if (!profile || typeof profile !== 'object') {
      res.status(400).json({ error: 'Student diagnostic answers are required.' });
      return;
    }

    const p = profile as Partial<StudentProfile>;
    if (
      !p.educationLevel ||
      !VALID_EDUCATION.has(p.educationLevel) ||
      !p.interest ||
      !VALID_INTERESTS.has(p.interest) ||
      !isValidRating(p.basicsComputer, 1, 4) ||
      !isValidRating(p.basicsEnglish, 1, 4) ||
      !isValidRating(p.basicsMath, 1, 4) ||
      typeof p.weeklyHours !== 'number' ||
      ![2, 4, 6, 8].includes(p.weeklyHours) ||
      !p.deviceAccess ||
      !VALID_DEVICES.has(p.deviceAccess) ||
      !p.internetQuality ||
      !VALID_INTERNET.has(p.internetQuality)
    ) {
      res.status(400).json({ error: 'Please complete all diagnostic steps before generating.' });
      return;
    }

    const validProfile: StudentProfile = {
      educationLevel: p.educationLevel,
      interest: p.interest,
      basicsComputer: p.basicsComputer,
      basicsEnglish: p.basicsEnglish,
      basicsMath: p.basicsMath,
      weeklyHours: p.weeklyHours,
      deviceAccess: p.deviceAccess,
      internetQuality: p.internetQuality,
    };

    const targetLang: LangCode = lang === 'hi' ? 'hi' : 'en';
    const roadmap = await generatePersonalizedRoadmap(validProfile, targetLang);

    db.prepare(`
      UPDATE sessions
      SET
        language_pref = ?,
        education_level = ?,
        interest = ?,
        basics_computer = ?,
        basics_english = ?,
        basics_math = ?,
        weekly_hours = ?,
        device_access = ?,
        internet_quality = ?,
        assigned_track = ?,
        assigned_level = ?,
        week_count = ?,
        wizard_completed = 1,
        roadmap_generated = 1,
        roadmap_source = ?,
        roadmap_json = ?
      WHERE id = ?
    `).run(
      targetLang,
      validProfile.educationLevel,
      validProfile.interest,
      validProfile.basicsComputer,
      validProfile.basicsEnglish,
      validProfile.basicsMath,
      validProfile.weeklyHours,
      validProfile.deviceAccess,
      validProfile.internetQuality,
      roadmap.track,
      roadmap.level,
      roadmap.weekCount,
      roadmap.source,
      JSON.stringify(roadmap),
      sessionId,
    );

    res.json({ sessionId, roadmap });
  } catch (err) {
    console.error('Error generating roadmap:', err);
    res.status(500).json({ error: 'Something went wrong while building your path. Please try again.' });
  }
});

// 3. POST /api/feedback — Save post-awareness survey, helpfulness & optional comment
apiRouter.post('/feedback', (req, res) => {
  const { sessionId, postSurvey, helpful, comment } = req.body ?? {};
  if (typeof sessionId !== 'string' || sessionId.trim().length < 10) {
    res.status(400).json({ error: 'Valid session ID is required.' });
    return;
  }

  const session = db
    .prepare('SELECT id FROM sessions WHERE id = ?')
    .get(sessionId) as { id: string } | undefined;

  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  if (
    !postSurvey ||
    !isValidRating(postSurvey.q1, 1, 5) ||
    !isValidRating(postSurvey.q2, 1, 5) ||
    !isValidRating(postSurvey.q3, 1, 5) ||
    !isValidRating(helpful, 1, 5)
  ) {
    res.status(400).json({ error: 'Please rate all questions from 1 to 5.' });
    return;
  }

  const cleanComment =
    typeof comment === 'string' && comment.trim().length > 0
      ? comment.trim().slice(0, 600)
      : null;

  db.prepare(`
    INSERT INTO feedback (session_id, post_q1, post_q2, post_q3, helpful, comment)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(session_id) DO UPDATE SET
      post_q1 = excluded.post_q1,
      post_q2 = excluded.post_q2,
      post_q3 = excluded.post_q3,
      helpful = excluded.helpful,
      comment = excluded.comment
  `).run(sessionId, postSurvey.q1, postSurvey.q2, postSurvey.q3, helpful, cleanComment);

  res.json({ ok: true });
});

// 4. GET /api/courses/public — Public read-only catalog of active free courses
apiRouter.get('/courses/public', (_req, res) => {
  const courses = db
    .prepare(
      'SELECT id, title, provider, url, track, level, language, duration, mobile_friendly, has_certificate, last_verified FROM courses WHERE is_active = 1 ORDER BY track, level, id',
    )
    .all() as Course[];
  res.json({ courses });
});

// ================= ADMIN AUTH & DASHBOARD =================

apiRouter.get('/admin/auth-status', (req, res) => {
  const status = getAdminAuthStatus();
  const authHeader = req.headers.authorization;
  const authenticated =
    Boolean(authHeader?.startsWith('Bearer ')) &&
    verifyAdminToken(authHeader!.slice('Bearer '.length).trim());
  res.json({ ...status, authenticated });
});

apiRouter.post('/admin/setup', async (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Choose an admin password with at least 8 characters.' });
    return;
  }
  const claimed = await claimInitialAdminPassword(password);
  if (!claimed) {
    res.status(409).json({ error: 'Admin password is already configured. Please sign in.' });
    return;
  }
  const token = issueAdminToken();
  res.status(201).json({ token });
});

apiRouter.post('/admin/login', async (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== 'string' || password.length === 0) {
    res.status(400).json({ error: 'Please enter the admin password.' });
    return;
  }
  const valid = await verifyAdminPassword(password);
  if (!valid) {
    res.status(401).json({ error: 'Incorrect password. Please try again.' });
    return;
  }
  const token = issueAdminToken();
  res.json({ token });
});

apiRouter.get('/admin/stats', requireAdmin, (_req, res) => {
  const totals = db
    .prepare(`
      SELECT
        COUNT(*) AS totalSessions,
        SUM(CASE WHEN roadmap_generated = 1 THEN 1 ELSE 0 END) AS roadmapsGenerated,
        SUM(CASE WHEN wizard_completed = 1 THEN 1 ELSE 0 END) AS completedCount
      FROM sessions
    `)
    .get() as {
    totalSessions: number;
    roadmapsGenerated: number | null;
    completedCount: number | null;
  };

  const totalSessions = totals.totalSessions || 0;
  const roadmapsGenerated = totals.roadmapsGenerated || 0;
  const completedCount = totals.completedCount || 0;
  const completionRate =
    totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  const helpfulRow = db
    .prepare('SELECT AVG(helpful) AS avgHelpful, COUNT(*) AS feedbackCount FROM feedback')
    .get() as { avgHelpful: number | null; feedbackCount: number };

  const avgHelpfulness =
    helpfulRow.avgHelpful !== null ? Number(helpfulRow.avgHelpful.toFixed(2)) : 0;

  const overallPaired = db
    .prepare(`
      SELECT
        AVG((s.pre_q1 + s.pre_q2 + s.pre_q3) / 3.0) AS preAvg,
        AVG((f.post_q1 + f.post_q2 + f.post_q3) / 3.0) AS postAvg,
        COUNT(*) AS count
      FROM feedback f
      JOIN sessions s ON s.id = f.session_id
    `)
    .get() as { preAvg: number | null; postAvg: number | null; count: number };

  const trackRows = db
    .prepare(`
      SELECT
        s.assigned_track AS track,
        AVG((s.pre_q1 + s.pre_q2 + s.pre_q3) / 3.0) AS preAvg,
        AVG((f.post_q1 + f.post_q2 + f.post_q3) / 3.0) AS postAvg,
        COUNT(*) AS count
      FROM feedback f
      JOIN sessions s ON s.id = f.session_id
      WHERE s.assigned_track IS NOT NULL
      GROUP BY s.assigned_track
    `)
    .all() as Array<{ track: Track; preAvg: number; postAvg: number; count: number }>;

  const trackMap = new Map(trackRows.map((r) => [r.track, r]));
  const awarenessByTrack = (['coding', 'design', 'data', 'marketing'] as Track[]).map((t) => {
    const r = trackMap.get(t);
    return {
      track: t,
      preAvg: r ? Number(r.preAvg.toFixed(2)) : 0,
      postAvg: r ? Number(r.postAvg.toFixed(2)) : 0,
      count: r ? r.count : 0,
    };
  });

  const recentFeedback = db
    .prepare(`
      SELECT
        f.id,
        COALESCE(s.first_name, 'Anonymous') AS firstName,
        COALESCE(s.assigned_track, 'unassigned') AS track,
        s.education_level AS educationLevel,
        ROUND((s.pre_q1 + s.pre_q2 + s.pre_q3) / 3.0, 2) AS preAvg,
        ROUND((f.post_q1 + f.post_q2 + f.post_q3) / 3.0, 2) AS postAvg,
        f.helpful,
        f.comment,
        f.created_at AS createdAt
      FROM feedback f
      JOIN sessions s ON s.id = f.session_id
      ORDER BY f.created_at DESC, f.id DESC
      LIMIT 50
    `)
    .all();

  res.json({
    cards: {
      totalSessions,
      roadmapsGenerated,
      completionRate,
      avgHelpfulness,
      feedbackCount: helpfulRow.feedbackCount || 0,
    },
    awarenessOverall: {
      preAvg: overallPaired.preAvg !== null ? Number(overallPaired.preAvg.toFixed(2)) : 0,
      postAvg: overallPaired.postAvg !== null ? Number(overallPaired.postAvg.toFixed(2)) : 0,
      count: overallPaired.count || 0,
    },
    awarenessByTrack,
    recentFeedback,
  });
});

apiRouter.get('/admin/courses', requireAdmin, (_req, res) => {
  const courses = db
    .prepare('SELECT * FROM courses ORDER BY is_active DESC, track ASC, level ASC, id ASC')
    .all() as Course[];
  res.json({ courses });
});

apiRouter.post('/admin/courses', requireAdmin, (req, res) => {
  const {
    title,
    provider,
    url,
    track,
    level,
    language,
    duration,
    mobile_friendly,
    has_certificate,
    last_verified,
  } = req.body ?? {};

  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    typeof provider !== 'string' ||
    provider.trim().length < 2 ||
    typeof url !== 'string' ||
    !isValidHttpUrl(url.trim()) ||
    !VALID_TRACKS.has(track) ||
    !VALID_LEVELS.has(level) ||
    typeof language !== 'string' ||
    language.trim().length < 2 ||
    typeof duration !== 'string' ||
    duration.trim().length < 2
  ) {
    res.status(400).json({ error: 'Please fill all course fields with a valid http/https URL.' });
    return;
  }

  const verifiedDate =
    typeof last_verified === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(last_verified)
      ? last_verified
      : new Date().toISOString().slice(0, 10);

  const result = db
    .prepare(`
      INSERT INTO courses (
        title, provider, url, track, level, language, duration,
        mobile_friendly, has_certificate, is_active, last_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `)
    .run(
      title.trim().slice(0, 140),
      provider.trim().slice(0, 80),
      url.trim().slice(0, 300),
      track,
      level,
      language.trim().slice(0, 40),
      duration.trim().slice(0, 40),
      mobile_friendly ? 1 : 0,
      has_certificate ? 1 : 0,
      verifiedDate,
    );

  const created = db
    .prepare('SELECT * FROM courses WHERE id = ?')
    .get(result.lastInsertRowid) as Course;

  res.status(201).json({ course: created });
});

apiRouter.put('/admin/courses/:id', requireAdmin, (req, res) => {
  const courseId = Number(req.params.id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    res.status(400).json({ error: 'Invalid course ID.' });
    return;
  }

  const existing = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as Course | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Course not found.' });
    return;
  }

  const body = req.body ?? {};
  const nextTitle = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : existing.title;
  const nextProvider =
    typeof body.provider === 'string' ? body.provider.trim().slice(0, 80) : existing.provider;
  const nextUrl = typeof body.url === 'string' ? body.url.trim().slice(0, 300) : existing.url;

  if (!nextTitle || !nextProvider || !isValidHttpUrl(nextUrl)) {
    res.status(400).json({ error: 'Title, provider, and a valid http/https URL are required.' });
    return;
  }

  const nextTrack: Track = VALID_TRACKS.has(body.track) ? body.track : existing.track;
  const nextLevel: CourseLevel = VALID_LEVELS.has(body.level) ? body.level : existing.level;
  const nextLanguage =
    typeof body.language === 'string' && body.language.trim()
      ? body.language.trim().slice(0, 40)
      : existing.language;
  const nextDuration =
    typeof body.duration === 'string' && body.duration.trim()
      ? body.duration.trim().slice(0, 40)
      : existing.duration;
  const nextMobile =
    typeof body.mobile_friendly === 'boolean' || typeof body.mobile_friendly === 'number'
      ? body.mobile_friendly
        ? 1
        : 0
      : existing.mobile_friendly;
  const nextCert =
    typeof body.has_certificate === 'boolean' || typeof body.has_certificate === 'number'
      ? body.has_certificate
        ? 1
        : 0
      : existing.has_certificate;
  const nextActive =
    typeof body.is_active === 'boolean' || typeof body.is_active === 'number'
      ? body.is_active
        ? 1
        : 0
      : existing.is_active;
  const nextVerified =
    typeof body.last_verified === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.last_verified)
      ? body.last_verified
      : new Date().toISOString().slice(0, 10);

  db.prepare(`
    UPDATE courses
    SET
      title = ?,
      provider = ?,
      url = ?,
      track = ?,
      level = ?,
      language = ?,
      duration = ?,
      mobile_friendly = ?,
      has_certificate = ?,
      is_active = ?,
      last_verified = ?
    WHERE id = ?
  `).run(
    nextTitle,
    nextProvider,
    nextUrl,
    nextTrack,
    nextLevel,
    nextLanguage,
    nextDuration,
    nextMobile,
    nextCert,
    nextActive,
    nextVerified,
    courseId,
  );

  const updated = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as Course;
  res.json({ course: updated });
});
