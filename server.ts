import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { apiRouter } from './server/routes.ts';
import { seedCoursesIfEmpty } from './server/seed.ts';

const PORT = Number(process.env.PORT || 3000);

async function startServer(): Promise<void> {
  const seededCount = seedCoursesIfEmpty();
  if (seededCount > 0) {
    console.log(`Seeded ${seededCount} curated free courses on startup.`);
  }

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', apiRouter);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Raah server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Raah server:', err);
  process.exit(1);
});
