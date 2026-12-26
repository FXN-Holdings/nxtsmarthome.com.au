import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'

test('failed revalidation restores prices and keeps the previous public version', t => {
  const root = mkdtempSync(tmpdir() + '/nxt-live-test-')
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const dir of ['scripts', 'bin', 'public', 'data/live', 'data/snapshot'])
    mkdirSync(root + '/' + dir, { recursive: true })
  for (const file of ['publish-live-data.sh', 'price-version.mjs'])
    copyFileSync(new URL(file, import.meta.url), root + '/scripts/' + file)
  const files = ['offers', 'merchants', 'products', 'price-history', 'coupons']
  for (const name of files) {
    writeFileSync(root + '/data/live/' + name + '.json', '[1]')
    writeFileSync(root + '/data/snapshot/' + name + '.json', '[2]')
  }
  writeFileSync(root + '/.env.local', 'REVALIDATE_SECRET=' + 'a'.repeat(32))
  writeFileSync(root + '/public/price-version.txt', 'previous')
  writeFileSync(root + '/bin/curl', `#!/bin/sh
cat >/dev/null
printf '{"revalidated":%s}' "$RESULT"
`, { mode: 0o755 })
  writeFileSync(root + '/bin/npm', '#!/bin/sh\n[ "$*" = "run media:sync" ] && [ "$FAIL_SYNC" != 1 ]\n', { mode: 0o755 })
  const failedSync = spawnSync('bash', ['scripts/publish-live-data.sh', '--revalidate'], {
    cwd: root, env: { ...process.env, PATH: root + '/bin:' + process.env.PATH, FAIL_SYNC: '1', RESULT: 'true' },
  })
  assert.notEqual(failedSync.status, 0)
  assert.equal(readFileSync(root + '/data/live/products.json', 'utf8'), '[1]')
  const deploy = spawnSync('bash', ['scripts/publish-live-data.sh', '--keep-prev'], { cwd: root })
  assert.equal(deploy.status, 0)
  for (const name of ['offers', 'price-history'])
    assert.equal(readFileSync(root + '/data/live/' + name + '.json', 'utf8'), '[1]')
  mkdirSync(root + '/approved')
  for (const name of ['offers', 'price-history'])
    writeFileSync(root + '/approved/' + name + '.json', '[3]')
  for (const success of [false, true]) {
    const run = spawnSync('bash', ['scripts/publish-live-data.sh', '--prices-from=' + root + '/approved'], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, PATH: root + '/bin:' + process.env.PATH, FAIL_SYNC: '1', RESULT: String(success) },
    })
    assert.equal(run.status, success ? 0 : 1, run.stderr)
    if (!success) assert.match(run.stderr, /Restoring previous live data/)
    for (const name of files)
      assert.equal(readFileSync(root + '/data/live/' + name + '.json', 'utf8'), ['offers', 'price-history'].includes(name) ? (success ? '[3]' : '[1]') : '[2]')
    const version = readFileSync(root + '/public/price-version.txt', 'utf8').trim()
    assert.equal(version, success ? createHash('sha256').update('[3][3]').digest('hex') : 'previous')
  }
})
