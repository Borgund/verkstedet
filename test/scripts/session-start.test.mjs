import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { STATUSLINE_FILES } from '../../plugins/nisse/scripts/lib/statusline-files.mjs'

const scripts = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'plugins', 'nisse', 'scripts')
const pluginRoot = join(scripts, '..')

test('session-start refreshes every file the status line needs, when it is installed', () => {
  const data = mkdtempSync(join(tmpdir(), 'nisse-data-'))
  const installDir = join(data, 'statusline')
  mkdirSync(installDir, { recursive: true })

  execFileSync('node', [join(scripts, 'session-start.mjs')], {
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: pluginRoot, CLAUDE_PLUGIN_DATA: data },
    encoding: 'utf8',
  })

  for (const relPath of STATUSLINE_FILES) {
    assert.ok(existsSync(join(installDir, relPath)), `missing ${relPath}`)
  }
})
