import { spawn } from 'node:child_process'
import { isAskepottMode, isSoundOff } from './lib/sound.mjs'

const [dataDir] = process.argv.slice(2)

// macOS only: soft bell, then a line in the Norwegian voice if it's installed.
// Detached so the hook returns immediately and never slows Claude down.
if (process.platform === 'darwin' && !(dataDir && isSoundOff(dataDir))) {
  const phrase = dataDir && isAskepottMode(dataDir) ? 'Askepott!' : 'Ho ho ho'
  const sound = [
    'afplay /System/Library/Sounds/Glass.aiff',
    `say -v Nora "${phrase}" 2>/dev/null || say "${phrase}"`,
  ].join('; ')

  spawn('sh', ['-c', sound], { detached: true, stdio: 'ignore' }).unref()
}
