import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { christmasGreeting } from './lib/jul.mjs'
import { STATUSLINE_FILES } from './lib/statusline-files.mjs'

const root = process.env.CLAUDE_PLUGIN_ROOT
const data = process.env.CLAUDE_PLUGIN_DATA
const installDir = data ? join(data, 'statusline') : null

// If the status line is installed, refresh its copy from this plugin version
if (root && installDir && existsSync(installDir)) {
  try {
    for (const relPath of STATUSLINE_FILES) {
      const dest = join(installDir, relPath)
      mkdirSync(dirname(dest), { recursive: true })
      cpSync(join(root, 'scripts', relPath), dest)
    }
  } catch {}
}

// systemMessage is shown to the user, not sent to the model
process.stdout.write(JSON.stringify({ systemMessage: christmasGreeting() }))
