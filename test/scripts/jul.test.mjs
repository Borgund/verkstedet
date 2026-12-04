import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  adventCandlesLit,
  adventLabel,
  christmasGreeting,
  countdownLabel,
  daysUntilChristmasEve,
} from '../../plugins/nisse/scripts/lib/jul.mjs'

const day = (iso) => new Date(`${iso}T12:00:00`)

test('counts the days until Christmas Eve', () => {
  assert.equal(daysUntilChristmasEve(day('2026-11-26')), 28)
  assert.equal(daysUntilChristmasEve(day('2026-12-13')), 11)
  assert.equal(daysUntilChristmasEve(day('2026-12-24')), 0)
})

test('rolls over to next year after Christmas', () => {
  assert.equal(daysUntilChristmasEve(day('2026-12-25')), 364)
  assert.equal(daysUntilChristmasEve(day('2027-01-01')), 357)
})

test('is not fooled by daylight saving time', () => {
  // Summer time starts in Norway on March 29, 2026
  assert.equal(
    daysUntilChristmasEve(day('2026-03-30')),
    daysUntilChristmasEve(day('2026-03-29')) - 1,
  )
})

test('has special labels for the last days', () => {
  assert.equal(countdownLabel(day('2026-12-13')), '🎄 11 dager til julaften')
  assert.equal(countdownLabel(day('2026-12-23')), '🎄 Lillejulaften!')
  assert.equal(countdownLabel(day('2026-12-24')), '🎁 Julaften!')
  assert.equal(countdownLabel(day('2026-12-26')), '🎄 God jul!')
})

test('greets with the countdown', () => {
  assert.match(christmasGreeting(day('2026-12-13')), /11 dager til julaften/)
  assert.match(christmasGreeting(day('2026-12-23')), /Lillejulaften/)
})

test('mentions the film on Christmas Eve morning only, regardless of NISSE_DATE\'s fixed hour', () => {
  assert.doesNotMatch(christmasGreeting(day('2026-12-24'), 7), /Askepott/)
  assert.match(christmasGreeting(day('2026-12-24'), 8), /Tre nøtter til Askepott pleier å gå på NRK1 klokka elleve/)
  assert.match(christmasGreeting(day('2026-12-24'), 10), /Askepott/)
  assert.doesNotMatch(christmasGreeting(day('2026-12-24'), 11), /Askepott/)
  assert.doesNotMatch(christmasGreeting(day('2026-12-13'), 9), /Askepott/)
})

test('lights one advent candle per Sunday, then four from Christmas Eve on', () => {
  assert.equal(adventCandlesLit(day('2026-11-28')), 0)
  assert.equal(adventCandlesLit(day('2026-11-29')), 1)
  assert.equal(adventCandlesLit(day('2026-12-13')), 3)
  assert.equal(adventCandlesLit(day('2026-12-20')), 4)
  assert.equal(adventCandlesLit(day('2026-12-24')), 4)
})

test('names which advent sunday it is, or a short date before the first one', () => {
  assert.equal(adventLabel(day('2026-11-28')), 'Advent starter 29. nov.')
  assert.equal(adventLabel(day('2026-11-29')), '1. søndag i advent')
  assert.equal(adventLabel(day('2026-12-13')), '3. søndag i advent')
  assert.equal(adventLabel(day('2026-12-24')), '4. søndag i advent')
})
