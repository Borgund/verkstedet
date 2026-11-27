import { spawn } from 'node:child_process'
import { isSoundOff } from './lib/sound.mjs'

const [dataDir] = process.argv.slice(2)

// macOS only: soft bell, then "Ho ho ho" in the Norwegian voice if it's installed.
// Detached so the hook returns immediately and never slows Claude down.
if (process.platform === 'darwin' && !(dataDir && isSoundOff(dataDir))) {
  const sound = [
    'afplay /System/Library/Sounds/Glass.aiff',
    'say -v Nora "Ho ho ho" 2>/dev/null || say "Ho ho ho"',
  ].join('; ')

  spawn('sh', ['-c', sound], { detached: true, stdio: 'ignore' }).unref()
}
