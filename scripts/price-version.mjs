// Confirm a production deploy contains the exact offer and history files pushed by the weekly job.
import { createHash } from 'node:crypto'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'

const version = createHash('sha256')
for (const name of ['offers', 'price-history']) {
  const bytes = readFileSync(`data/snapshot/${name}.json`)
  JSON.parse(bytes)
  version.update(bytes)
}
const file = 'public/price-version.txt'
const tmp = file + '.' + process.pid
writeFileSync(tmp, version.digest('hex') + '\n')
renameSync(tmp, file)
