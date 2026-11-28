// Runs before `next build`: syncs the database schema (additive changes only —
// Prisma refuses anything that would lose data) and fills in defaults.
import { execSync } from 'node:child_process'

if (process.env.SKIP_DB_SYNC === '1') {
  console.log('SKIP_DB_SYNC=1 — skipping database sync.')
  process.exit(0)
}

// Schema changes need a direct (unpooled) connection. Vercel's Neon/Postgres
// integration provides one under these names; otherwise use DATABASE_URL.
const directUrl =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL

if (!directUrl) {
  console.warn('⚠️  DATABASE_URL is not set — skipping database sync. The site needs a database to run.')
  process.exit(0)
}

const env = { ...process.env, DATABASE_URL: directUrl }
const run = (cmd) => execSync(cmd, { stdio: 'inherit', env })
try {
  run('npx prisma db push --skip-generate')
  run('npm run db:seed')
} catch {
  console.error('\n❌ Database sync failed. Check DATABASE_URL, or set SKIP_DB_SYNC=1 to build without syncing.')
  process.exit(1)
}
