// An optional YYYY-MM-DD override becomes that day at noon; otherwise, right now.
// Shared so a Node script's process.env.NISSE_DATE and a mod's $.env.get('NISSE_DATE')
// (the mod has no `process` to read directly) land on the same date.
export function resolveDate(override) {
  return override ? new Date(`${override}T12:00:00`) : new Date()
}

// Today's date. Set NISSE_DATE=2026-12-13 to pretend it's another day (handy for screenshots).
export function today() {
  return resolveDate(typeof process === 'undefined' ? undefined : process.env.NISSE_DATE)
}

// Whole days until Christmas Eve (Dec 24), using local dates to avoid DST surprises.
export function daysUntilChristmasEve(now = today()) {
  const year = now.getFullYear()
  const todayUtc = Date.UTC(year, now.getMonth(), now.getDate())
  let eve = Date.UTC(year, 11, 24)
  if (todayUtc > eve) eve = Date.UTC(year + 1, 11, 24)
  return Math.round((eve - todayUtc) / 86_400_000)
}

const MONTHS = [
  'januar', 'februar', 'mars', 'april', 'mai', 'juni',
  'juli', 'august', 'september', 'oktober', 'november', 'desember',
]

const MONTHS_ABBR = [
  'jan.', 'feb.', 'mars', 'april', 'mai', 'juni',
  'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.',
]

// UTC timestamp of the first Sunday of Advent: the fourth Sunday before Dec 25,
// counting back three weeks from the Sunday on or before Dec 24.
function firstAdventSunday(year) {
  const christmasDay = Date.UTC(year, 11, 25)
  const christmasDow = new Date(christmasDay).getUTCDay()
  const fourthSunday = christmasDay - (christmasDow === 0 ? 7 : christmasDow) * 86_400_000
  return fourthSunday - 3 * 7 * 86_400_000
}

// How many Advent candles are lit, 0-4. Dec 24 through the rest of December is
// always 4, so Christmas week never depends on which weekday the Sundays fell on.
export function adventCandlesLit(now = today()) {
  const month = now.getMonth()
  const day = now.getDate()
  if (month === 11 && day >= 24) return 4

  const todayUtc = Date.UTC(now.getFullYear(), month, day)
  const firstSunday = firstAdventSunday(now.getFullYear())
  let lit = 0
  for (let i = 0; i < 4; i++) {
    if (todayUtc >= firstSunday + i * 7 * 86_400_000) lit = i + 1
  }
  return lit
}

// Text for the "I dag" tab: which Advent Sunday we're on, or when the first one is
export function adventLabel(now = today()) {
  const lit = adventCandlesLit(now)
  if (lit > 0) return `${lit}. søndag i advent`

  const firstSunday = new Date(firstAdventSunday(now.getFullYear()))
  return `Advent starter ${firstSunday.getUTCDate()}. ${MONTHS_ABBR[firstSunday.getUTCMonth()]}`
}

// Greeting shown when a session starts. `hour` is always the real wall clock,
// never NISSE_DATE's fixed noon, since only the film's actual time of day matters here.
export function christmasGreeting(now = today(), hour = new Date().getHours()) {
  const month = now.getMonth()
  const day = now.getDate()

  if (month === 11 && day === 24) {
    const filmNote =
      hour >= 8 && hour < 11
        ? ' Tre nøtter til Askepott pleier å gå på NRK1 klokka elleve.'
        : ''
    return `🎁 God jul! Det er julaften i dag.${filmNote}`
  }
  if (month === 11 && day > 24) return '🎄 God jul! Nissen tar seg en velfortjent pause i verkstedet.'

  const days = daysUntilChristmasEve(now)
  if (days === 1) return '🎄 Lillejulaften! Bare én dag igjen til julaften.'
  return `🎄 ${days} dager til julaften. Nissen er klar i verkstedet.`
}

// Short label for the status line and the workshop pane
export function countdownLabel(now = today()) {
  const month = now.getMonth()
  const day = now.getDate()

  if (month === 11 && day === 24) return '🎁 Julaften!'
  if (month === 11 && day > 24) return '🎄 God jul!'

  const days = daysUntilChristmasEve(now)
  if (days === 1) return '🎄 Lillejulaften!'
  return `🎄 ${days} dager til julaften`
}
