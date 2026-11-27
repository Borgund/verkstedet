import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const [action, pluginRoot, dataDir] = process.argv.slice(2)

if (!pluginRoot || !dataDir) {
  console.error('Bruk: statusline-setup.mjs <install|uninstall> <pluginRoot> <dataDir>')
  process.exit(1)
}

const settingsPath = join(homedir(), '.claude', 'settings.json')
const installDir = join(dataDir, 'statusline')
const backupPath = join(dataDir, 'statusline-backup.json')
const command = `node "${join(installDir, 'statusline.mjs')}"`

function readSettings() {
  if (!existsSync(settingsPath)) return {}
  return JSON.parse(readFileSync(settingsPath, 'utf8'))
}

function writeSettings(settings) {
  mkdirSync(join(homedir(), '.claude'), { recursive: true })
  writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n')
}

function isOurs(statusLine) {
  return statusLine?.command === command
}

// Copy the script to the data folder, which survives plugin updates
function copyFiles() {
  mkdirSync(join(installDir, 'lib'), { recursive: true })
  cpSync(join(pluginRoot, 'scripts', 'statusline.mjs'), join(installDir, 'statusline.mjs'))
  cpSync(join(pluginRoot, 'scripts', 'lib', 'jul.mjs'), join(installDir, 'lib', 'jul.mjs'))
  cpSync(join(pluginRoot, 'scripts', 'lib', 'snow.mjs'), join(installDir, 'lib', 'snow.mjs'))
}

function install() {
  const settings = readSettings()
  copyFiles()

  if (isOurs(settings.statusLine)) {
    console.log('Julestatuslinjen er allerede installert. Filene er oppdatert.')
    return
  }

  // Only back up once, so running setup twice never overwrites the original
  if (!existsSync(backupPath)) {
    writeFileSync(backupPath, JSON.stringify({ statusLine: settings.statusLine ?? null }, null, 2))
  }

  settings.statusLine = { type: 'command', command, refreshInterval: 1 }
  writeSettings(settings)
  console.log('🎄 Julestatuslinjen er hengt opp. Kjør /nisse:pynt-av for å få tilbake den gamle.')
}

function uninstall() {
  const settings = readSettings()

  if (!isOurs(settings.statusLine)) {
    console.log('Statuslinjen din er ikke nissens, så den får være i fred.')
    return
  }

  const backup = existsSync(backupPath)
    ? JSON.parse(readFileSync(backupPath, 'utf8'))
    : { statusLine: null }

  if (backup.statusLine) settings.statusLine = backup.statusLine
  else delete settings.statusLine

  writeSettings(settings)
  rmSync(backupPath, { force: true })
  rmSync(installDir, { recursive: true, force: true })

  console.log(
    backup.statusLine
      ? 'Julestatuslinjen er pakket ned, og den gamle er tilbake.'
      : 'Julestatuslinjen er pakket ned.',
  )
}

try {
  if (action === 'install') install()
  else if (action === 'uninstall') uninstall()
  else {
    console.error('Ukjent handling. Bruk install eller uninstall.')
    process.exit(1)
  }
} catch (error) {
  // If settings.json can't be parsed, nothing is written
  console.error(`Klarte ikke å oppdatere ${settingsPath}: ${error.message}`)
  process.exit(1)
}
