import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// A marker file's presence means the sound is off - no JSON to get corrupted
function markerPath(dataDir) {
  return join(dataDir, 'sound-off')
}

// A second, independent marker: present means "say Askepott! instead of Ho ho ho"
function askepottMarkerPath(dataDir) {
  return join(dataDir, 'sound-askepott')
}

export function isSoundOff(dataDir) {
  return existsSync(markerPath(dataDir))
}

export function setSoundOff(dataDir, off) {
  if (off) {
    mkdirSync(dataDir, { recursive: true })
    writeFileSync(markerPath(dataDir), '')
  } else {
    rmSync(markerPath(dataDir), { force: true })
  }
}

export function isAskepottMode(dataDir) {
  return existsSync(askepottMarkerPath(dataDir))
}

export function setAskepottMode(dataDir, on) {
  if (on) {
    mkdirSync(dataDir, { recursive: true })
    writeFileSync(askepottMarkerPath(dataDir), '')
  } else {
    rmSync(askepottMarkerPath(dataDir), { force: true })
  }
}
