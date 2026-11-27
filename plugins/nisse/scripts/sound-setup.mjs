import { setSoundOff } from './lib/sound.mjs'

const [action, dataDir] = process.argv.slice(2)

if (!dataDir) {
  console.error('Bruk: sound-setup.mjs <av> <dataDir>')
  process.exit(1)
}

if (action === 'av') {
  setSoundOff(dataDir, true)
  console.log('🔕 Lyden er skrudd av. Kjør /nisse:lyd for å skru den på igjen.')
} else {
  setSoundOff(dataDir, false)
  console.log('🔔 Lyden er skrudd på.')
}
