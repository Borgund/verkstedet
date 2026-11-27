// Today's date. Set NISSE_DATE=2026-12-13 to pretend it's another day (handy for screenshots).
// Mods run without Node's `process` global, so this also has to work for register.js importing it.
export function today() {
  const override = typeof process === 'undefined' ? undefined : process.env.NISSE_DATE
  return override ? new Date(`${override}T12:00:00`) : new Date()
}

// Whole days until Christmas Eve (Dec 24), using local dates to avoid DST surprises.
export function daysUntilChristmasEve(now = today()) {
  const year = now.getFullYear()
  const todayUtc = Date.UTC(year, now.getMonth(), now.getDate())
  let eve = Date.UTC(year, 11, 24)
  if (todayUtc > eve) eve = Date.UTC(year + 1, 11, 24)
  return Math.round((eve - todayUtc) / 86_400_000)
}

// Greeting shown when a session starts
export function christmasGreeting(now = today()) {
  const month = now.getMonth()
  const day = now.getDate()

  if (month === 11 && day === 24) return '🎁 God jul! Det er julaften i dag.'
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
