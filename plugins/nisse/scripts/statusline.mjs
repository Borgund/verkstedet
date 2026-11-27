import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { countdownLabel } from './lib/jul.mjs'

const DIM = '\x1b[2m'
const WHITE = '\x1b[97m'
const GREEN = '\x1b[32m'
const YELLOW = '\x1b[33m'
const RED = '\x1b[31m'
const RESET = '\x1b[0m'

// Terminal width of a string: emoji count as 2, colour codes as 0
function visibleWidth(text) {
  let width = 0
  for (const char of text.replace(/\x1b\[[0-9;]*m/g, '')) {
    const code = char.codePointAt(0)
    if (code === 0xfe0f) continue
    width += code >= 0x1f000 ? 2 : 1
  }
  return width
}

// A strip of snow that drifts one column per second.
// Each column's flake is decided by a hash of (column + time), so the pattern scrolls.
function snowfall(width, tick) {
  let sky = ''
  for (let i = 0; i < width; i++) {
    const n = (Math.imul(i + tick, 2654435761) >>> 16) % 100
    if (n < 4) sky += `${WHITE}❄${RESET}`
    else if (n < 9) sky += `${DIM}·${RESET}`
    else sky += ' '
  }
  return sky
}

// git is too slow to run every second, so cache the branch for 5 seconds per session
function gitBranch(dir, sessionId) {
  const cacheFile = join(tmpdir(), `nisse-branch-${sessionId}`)
  try {
    if (existsSync(cacheFile) && Date.now() - statSync(cacheFile).mtimeMs < 5000) {
      return readFileSync(cacheFile, 'utf8')
    }
  } catch {}

  let branch = ''
  try {
    branch = execFileSync('git', ['branch', '--show-current'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {}

  try {
    writeFileSync(cacheFile, branch)
  } catch {}
  return branch
}

// Context usage as five cookies, 20% each
function cookieBar(percent) {
  const filled = Math.min(5, Math.round(percent / 20))
  const cookies = '🍪'.repeat(filled) + `${DIM}${'· '.repeat(5 - filled)}${RESET}`
  const color = percent >= 85 ? RED : percent >= 60 ? YELLOW : GREEN
  return `${cookies} ${color}${percent}%${RESET}`
}

try {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  const columns = Number(process.env.COLUMNS) || 80
  const tick = Math.floor(Date.now() / 1000)

  const label = countdownLabel()
  const skyWidth = Math.max(0, Math.min(columns - visibleWidth(label) - 6, 60))
  const sky = `${label}  ${snowfall(skyWidth, tick)}`

  const dir = input.workspace?.current_dir ?? input.cwd ?? process.cwd()
  const branch = gitBranch(dir, input.session_id ?? 'test')
  const place = `📁 ${basename(dir)}` + (branch ? ` 🌿 ${branch}` : '')

  // used_percentage can be null before the first reply
  const percent = Math.round(input.context_window?.used_percentage ?? 0)
  const separator = `${DIM} │ ${RESET}`

  console.log(sky)
  console.log(place + separator + cookieBar(percent))
} catch {
  // Never leave the status line blank: fall back to the countdown alone
  console.log(countdownLabel())
}
