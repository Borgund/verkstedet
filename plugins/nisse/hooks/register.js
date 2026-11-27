import { countdownLabel } from '../scripts/lib/jul.mjs'

// Festive spinner words, one picked at random per turn
export const WORDS = [
  'Pakker inn gaver',
  'Mater reinsdyrene',
  'Rører i grøten',
  'Baker pepperkaker',
  'Henger opp julestjerna',
  'Pynter treet',
  'Sjekker ønskelista',
  'Leter etter mandelen',
  'Skrur på julelysene',
  'Fyrer i peisen',
  'Sorterer gavene',
  'Varmer gløggen',
  'Måker snø',
]

// true: the gift count starts over every turn. false: it keeps growing all session.
const RESET_EACH_TURN = true

// A turn counts as "long" if it hits either threshold
const LONG_TURN_SECONDS = 30
const MANY_GIFTS = 5

// The pane's id, used to open it and to recognise it when drawing
const PANE = 'verksted'

// This turn
let gifts = 0
let word = pickWord()

// This session (module variables reset when the mod reloads during development)
let totalGifts = 0
let turns = 0
let longestTurn = 0

// Which tab the pane shows
let tab = 'idag'

// Wishes are saved with $.store, so they survive restarts.
// Each wish: { id, text, sent }
let wishes = []

function pickWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)]
}

// 1 -> "1 sekund", 42 -> "42 sekunder", 125 -> "2 min 5 sek"
function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} ${seconds === 1 ? 'sekund' : 'sekunder'}`
  return `${Math.floor(seconds / 60)} min ${seconds % 60} sek`
}

function giftsText(n) {
  return `${n} ${n === 1 ? 'gave' : 'gaver'}`
}

// One "label  value" line in the stats tab
function statRow(Box, Text, label, value) {
  return Box({
    flexDirection: 'row',
    columnGap: 1,
    children: [
      Text({ dimColor: true, children: [label] }),
      Text({ bold: true, children: [value] }),
    ],
  })
}

// Change the saved wish list safely. Reads the store fresh first, because
// several Claude Code sessions can share the same store.
async function updateWishes($, change) {
  const saved = await $.store.get('wishes')
  wishes = change(Array.isArray(saved) ? saved : [])
  $.ui.invalidate('ui.render')
  await $.store.set('wishes', wishes)
}

export function register(on) {
  // Session start: add the /nisse:verksted command and load saved wishes
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'verksted',
      description: 'Åpner nissens verksted',
    })
    const saved = await $.store.get('wishes')
    if (Array.isArray(saved)) wishes = saved
    return next(e)
  })

  // New turn: new word, and maybe a fresh gift count.
  // Subagents get their own turn.start too (marked by agentId) - their word
  // and gift count aren't ours to touch while the main turn is still running.
  on('turn.start', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    word = pickWord()
    if (RESET_EACH_TURN) gifts = 0
    $.ui.invalidate('ui.render')
    return next(e)
  })

  // Every tool call is a wrapped gift - except a subagent's own, which aren't ours to count.
  // This hook never denies the call, so if it throws, just let the call through anyway.
  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    gifts += 1
    totalGifts += 1
    $.ui.invalidate('ui.render')
    return next(e)
  }).catch(async ($, e, next) => next(e))

  // Turn done: update the stats, and toast if it was a long one.
  // Interrupted turns and subagent turns don't count.
  on('turn.complete', async ($, e, next) => {
    if (e.isAborted || e.agentId !== undefined) return next(e)

    const seconds = Math.round(e.durationMs / 1000)
    turns += 1
    longestTurn = Math.max(longestTurn, seconds)

    if (seconds >= LONG_TURN_SECONDS || gifts >= MANY_GIFTS) {
      $.ui.toast(`🎁 Ferdig! ${giftsText(gifts)} pakket på ${formatDuration(seconds)}`)
    }

    $.ui.invalidate('ui.render')
    return next(e)
  })

  // /nisse:verksted opens the pane
  on('command.run', { command: 'verksted' }, async ($) => {
    await $.ui.open({ id: PANE, title: 'Verkstedet', focus: true, closeOnEscape: true })
    // Print nothing in the transcript
    return {}
  })

  // Keep Claude Code's spinner, but swap the word and add the gift count
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const suffix = gifts > 0 ? ` · 🎁 ${giftsText(gifts)} pakket…` : e.props.suffix
    return next({ ...e, props: { ...e.props, word, suffix } })
  })

  // Draw the pane
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    // Leave other mods' panes alone
    if (e.requestId !== PANE) return next(e)

    const { Box, Text, Button, Input } = $.ui.resolve(e)
    const redraw = () => $.ui.invalidate('ui.render')

    // There's no tabs element, so each tab is a plain button
    const tabButton = (name, label, hotkey) =>
      Button({
        key: `tab-${name}`,
        label,
        hotkey,
        plain: true,
        dimColor: tab !== name,
        onPress: () => {
          tab = name
          redraw()
        },
      })

    const today = [
      Text({ bold: true, color: 'claude', children: [countdownLabel()] }),
      Text({ children: [' '] }),
      statRow(Box, Text, '🎁 Gaver pakket denne økten:', String(totalGifts)),
      statRow(Box, Text, '🔁 Runder med Claude:', String(turns)),
      statRow(Box, Text, '⏱️  Lengste runde:', turns > 0 ? formatDuration(longestTurn) : '-'),
    ]

    const sentCount = wishes.filter((wish) => wish.sent).length

    const wishlist = [
      Input({
        key: 'nytt-onske',
        label: 'Ønske',
        placeholder: 'Skriv et ønske og trykk Enter',
        // Always drawn empty, which clears the field after each submit
        value: '',
        submitLabel: 'legg til',
        autoFocus: true,
        onSubmit: async (value) => {
          const text = value.trim()
          if (!text) return
          const id = Date.now().toString(36)
          await updateWishes($, (list) => [...list, { id, text, sent: false }])
        },
      }),
      Text({ children: [' '] }),

      wishes.length === 0
        ? Text({ dimColor: true, children: ['Ønskelisten er tom. Hva ønsker du deg?'] })
        : Text({
            dimColor: true,
            children: [`${wishes.length} ønsker, ${sentCount} sendt til nissen`],
          }),

      // One row per wish. Keys use the wish id, not the index,
      // so deleting one wish never mixes up the buttons of the others.
      ...wishes.map((wish) =>
        Box({
          flexDirection: 'row',
          columnGap: 1,
          children: [
            wish.sent
              ? Text({ color: 'success', children: ['✓'] })
              : Button({
                  key: `oppfyll-${wish.id}`,
                  label: '🎁 Oppfyll',
                  onPress: async () => {
                    await updateWishes($, (list) =>
                      list.map((w) => (w.id === wish.id ? { ...w, sent: true } : w)),
                    )
                    await $.ui.close({ id: PANE })
                    await $.prompt.submit({
                      text: `Oppfyll dette ønsket fra ønskelisten: ${wish.text}`,
                    })
                  },
                }),
            Text({ dimColor: wish.sent, children: [wish.text] }),
            Button({
              key: `slett-${wish.id}`,
              label: 'x',
              plain: true,
              onPress: () => updateWishes($, (list) => list.filter((w) => w.id !== wish.id)),
            }),
          ],
        }),
      ),
    ]

    return Box({
      flexDirection: 'column',
      children: [
        Box({
          flexDirection: 'row',
          columnGap: 3,
          children: [tabButton('idag', 'I dag', '1'), tabButton('onskeliste', 'Ønskeliste', '2')],
        }),
        Text({ children: [' '] }),
        ...(tab === 'idag' ? today : wishlist),
      ],
    })
  })
}
