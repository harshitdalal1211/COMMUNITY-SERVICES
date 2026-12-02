import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SEED_COURSES } from './coursesData.ts';
import { db } from './db.ts';

export function seedCoursesIfEmpty(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number };
  if (row.count > 0) {
    return 0;
  }

  const insert = db.prepare(`
    INSERT INTO courses (
      title, provider, url, track, level, language, duration,
      mobile_friendly, has_certificate, is_active, last_verified
    ) VALUES (
      @title, @provider, @url, @track, @level, @language, @duration,
      @mobile_friendly, @has_certificate, 1, @last_verified
    )
  `);

  const insertMany = db.transaction((items: typeof SEED_COURSES) => {
    for (const item of items) {
      insert.run(item);
    }
    return items.length;
  });

  return insertMany(SEED_COURSES);
}

// Allow standalone CLI execution: `npx tsx server/seed.ts` or `npm run seed`
const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const inserted = seedCoursesIfEmpty();
  if (inserted > 0) {
    console.log(`Seeded ${inserted} curated free courses into Raah SQLite database.`);
  } else {
    console.log('Courses table already populated; skipping seed.');
  }
}
