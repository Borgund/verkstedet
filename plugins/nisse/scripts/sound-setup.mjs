import { setAskepottMode, setSoundOff } from './lib/sound.mjs'

const [action, dataDir] = process.argv.slice(2)

if (!dataDir) {
  console.error('Bruk: sound-setup.mjs <av|askepott> <dataDir>')
  process.exit(1)
}

if (action === 'av') {
  setSoundOff(dataDir, true)
  console.log('🔕 Lyden er skrudd av. Kjør /nisse:lyd for å skru den på igjen.')
} else if (action === 'askepott') {
  setSoundOff(dataDir, false)
  setAskepottMode(dataDir, true)
  console.log('🧦 Nå roper Claude «Askepott!» i stedet for «Ho ho ho». Kjør /nisse:lyd for å gå tilbake.')
} else {
  setSoundOff(dataDir, false)
  setAskepottMode(dataDir, false)
  console.log('🔔 Lyden er skrudd på.')
}
