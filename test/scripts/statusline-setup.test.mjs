import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const scripts = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'plugins', 'nisse', 'scripts')
const pluginRoot = join(scripts, '..')
const OLD = { type: 'command', command: 'echo old' }

// A fake home folder with its own settings.json, so the real one is never touched
function sandbox(settingsText) {
  const home = mkdtempSync(join(tmpdir(), 'nisse-home-'))
  const data = join(home, 'plugin-data')
  const settingsPath = join(home, '.claude', 'settings.json')
  mkdirSync(join(home, '.claude'), { recursive: true })
  if (settingsText !== undefined) writeFileSync(settingsPath, settingsText)

  const run = (action) =>
    execFileSync('node', [join(scripts, 'statusline-setup.mjs'), action, pluginRoot, data], {
      env: { ...process.env, HOME: home },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  const read = () => JSON.parse(readFileSync(settingsPath, 'utf8'))
  const raw = () => readFileSync(settingsPath, 'utf8')

  return { run, read, raw, data }
}

test('install backs up the old status line, and uninstall restores it', () => {
  const box = sandbox(JSON.stringify({ model: 'opus', statusLine: OLD }))
  box.run('install')
  assert.match(box.read().statusLine.command, /statusline\.mjs/)
  assert.equal(box.read().statusLine.refreshInterval, 1)
  assert.equal(box.read().model, 'opus')

  box.run('uninstall')
  assert.deepEqual(box.read().statusLine, OLD)
  assert.equal(box.read().model, 'opus')
})

test('installing twice keeps the original backup', () => {
  const box = sandbox(JSON.stringify({ statusLine: OLD }))
  box.run('install')
  box.run('install')
  box.run('uninstall')
  assert.deepEqual(box.read().statusLine, OLD)
})

test('uninstall removes the key when there was no status line before', () => {
  const box = sandbox(JSON.stringify({ model: 'opus' }))
  box.run('install')
  box.run('uninstall')
  assert.equal('statusLine' in box.read(), false)
})

test('works when settings.json does not exist yet', () => {
  const box = sandbox()
  box.run('install')
  assert.match(box.read().statusLine.command, /statusline\.mjs/)
})

test('uninstall leaves a status line that is not ours alone', () => {
  const box = sandbox(JSON.stringify({ statusLine: OLD }))
  box.run('uninstall')
  assert.deepEqual(box.read().statusLine, OLD)
})

test('install copies the script to the data folder', () => {
  const box = sandbox(JSON.stringify({}))
  box.run('install')
  assert.ok(existsSync(join(box.data, 'statusline', 'statusline.mjs')))
  assert.ok(existsSync(join(box.data, 'statusline', 'lib', 'jul.mjs')))
  assert.ok(existsSync(join(box.data, 'statusline', 'lib', 'snow.mjs')))
})

test('a broken settings.json is never overwritten', () => {
  const broken = '{ "model": "opus", oops'
  const box = sandbox(broken)
  assert.throws(() => box.run('install'))
  assert.equal(box.raw(), broken)
})
