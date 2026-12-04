import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  isAskepottMode,
  isSoundOff,
  setAskepottMode,
  setSoundOff,
} from '../../plugins/nisse/scripts/lib/sound.mjs'

const setupScript = fileURLToPath(
  new URL('../../plugins/nisse/scripts/sound-setup.mjs', import.meta.url),
)
const runSetup = (action, dataDir) =>
  execFileSync('node', [setupScript, action, dataDir], { encoding: 'utf8' })

test('sound is on by default, and the toggle flips both ways', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'nisse-sound-'))
  assert.equal(isSoundOff(dataDir), false)

  setSoundOff(dataDir, true)
  assert.equal(isSoundOff(dataDir), true)

  setSoundOff(dataDir, false)
  assert.equal(isSoundOff(dataDir), false)
})

test('turning it off works even when the data folder does not exist yet', () => {
  const dataDir = join(mkdtempSync(join(tmpdir(), 'nisse-sound-')), 'nested')
  setSoundOff(dataDir, true)
  assert.equal(isSoundOff(dataDir), true)
})

test('Askepott mode is off by default, and the marker flips both ways', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'nisse-sound-'))
  assert.equal(isAskepottMode(dataDir), false)

  setAskepottMode(dataDir, true)
  assert.equal(isAskepottMode(dataDir), true)

  setAskepottMode(dataDir, false)
  assert.equal(isAskepottMode(dataDir), false)
})

// /nisse:lyd substitutes ${ARGUMENTS} to an empty string when none is given.
// Three modes: "av" turns it off, "askepott" turns it on in Askepott mode,
// anything else (including no argument) turns it on in the normal mode.
test('the CLI: "av" turns it off, "askepott" switches the voice, anything else is normal', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'nisse-sound-'))

  runSetup('av', dataDir)
  assert.equal(isSoundOff(dataDir), true)

  runSetup('', dataDir)
  assert.equal(isSoundOff(dataDir), false)
  assert.equal(isAskepottMode(dataDir), false)

  runSetup('askepott', dataDir)
  assert.equal(isSoundOff(dataDir), false)
  assert.equal(isAskepottMode(dataDir), true)

  // Plain /nisse:lyd goes back to normal, even from Askepott mode
  runSetup('', dataDir)
  assert.equal(isAskepottMode(dataDir), false)

  // /nisse:lyd av still turns it off even while in Askepott mode
  runSetup('askepott', dataDir)
  runSetup('av', dataDir)
  assert.equal(isSoundOff(dataDir), true)
  assert.equal(isAskepottMode(dataDir), true)

  runSetup('på', dataDir)
  assert.equal(isSoundOff(dataDir), false)
  assert.equal(isAskepottMode(dataDir), false)
})
