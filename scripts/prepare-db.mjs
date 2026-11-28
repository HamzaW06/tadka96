// Runs before `next build`: syncs the database schema (additive changes only —
// Prisma refuses anything that would lose data) and fills in defaults.
import { execSync } from 'node:child_process'

if (!process.env.DATABASE_URL) {
  console.warn('⚠️  DATABASE_URL is not set — skipping database sync. The site needs a database to run.')
  process.exit(0)
}
if (process.env.SKIP_DB_SYNC === '1') {
  console.log('SKIP_DB_SYNC=1 — skipping database sync.')
  process.exit(0)
}

const run = (cmd) => execSync(cmd, { stdio: 'inherit' })
try {
  run('npx prisma db push --skip-generate')
  run('npm run db:seed')
} catch {
  console.error('\n❌ Database sync failed. Check DATABASE_URL, or set SKIP_DB_SYNC=1 to build without syncing.')
  process.exit(1)
}
