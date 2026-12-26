// Identify the published live offer and history files.
import { createHash } from 'node:crypto'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'

const version = createHash('sha256')
for (const name of ['offers', 'price-history']) {
  const bytes = readFileSync(`data/live/${name}.json`)
  JSON.parse(bytes)
  version.update(bytes)
}
const file = 'public/price-version.txt'
const tmp = file + '.' + process.pid
writeFileSync(tmp, version.digest('hex') + '\n')
renameSync(tmp, file)
