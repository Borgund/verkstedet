import { cpSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { christmasGreeting } from './lib/jul.mjs'

const root = process.env.CLAUDE_PLUGIN_ROOT
const data = process.env.CLAUDE_PLUGIN_DATA
const installDir = data ? join(data, 'statusline') : null

// If the status line is installed, refresh its copy from this plugin version
if (root && installDir && existsSync(installDir)) {
  try {
    cpSync(join(root, 'scripts', 'statusline.mjs'), join(installDir, 'statusline.mjs'))
    cpSync(join(root, 'scripts', 'lib', 'jul.mjs'), join(installDir, 'lib', 'jul.mjs'))
  } catch {}
}

// systemMessage is shown to the user, not sent to the model
process.stdout.write(JSON.stringify({ systemMessage: christmasGreeting() }))
