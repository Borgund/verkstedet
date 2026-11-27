import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// A marker file's presence means the sound is off - no JSON to get corrupted
function markerPath(dataDir) {
  return join(dataDir, 'sound-off')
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
