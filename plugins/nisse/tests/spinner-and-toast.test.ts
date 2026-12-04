import { expect, test } from 'claude-code/testing'
import { WORDS } from '../hooks/register.js'

// What Claude Code passes to a ui.render hook for the spinner
const SPINNER = {
  plugin: 'nisse',
  component: 'Spinner',
  requestId: 'main',
  viewport: { columns: 100, rows: 30 },
  props: { word: 'Thinking', message: '', suffix: '…', mode: 'thinking' },
} as const

// Answer the turn and tool events in Claude Code's place
function stubTurns(on: any) {
  on('turn.start', ($: any, e: any) => ({ turnId: e.turnId }))
  on('tool.call', () => ({ result: 'ok' }))
  on('turn.complete', () => ({ text: '' }))
}

// Collect the turn-completion toasts the mod shows. Nøtteskrinet's own "🌰" toasts
// are a separate concern (tested in verksted.test.ts) and would otherwise leak in
// here too, since totalGifts keeps growing across every test in this file.
function collectToasts(on: any) {
  const toasts: string[] = []
  on('ui.toast', ($: any, e: any) => {
    if (e.text.startsWith('🎁')) toasts.push(e.text)
    return { value: undefined }
  })
  return toasts
}

async function runTurn($: any, toolCalls: number, durationMs: number, isAborted = false) {
  await $.turn.start({ turnId: 't1' })
  for (let i = 0; i < toolCalls; i++) {
    await $.tool.call({ tool: 'Read', file_path: 'README.md' })
  }
  await $.turn.complete({ turnId: 't1', answer: '', durationMs, isAborted, usage: null })
}

test('a short turn with few gifts shows no toast', async ($, on) => {
  stubTurns(on)
  const toasts = collectToasts(on)
  await runTurn($, 4, 29_000)
  expect(toasts).toEqual([])
})

test('five gifts is enough for a toast', async ($, on) => {
  stubTurns(on)
  const toasts = collectToasts(on)
  await runTurn($, 5, 1_000)
  expect(toasts).toEqual(['🎁 Ferdig! 5 gaver pakket på 1 sekund'])
})

test('thirty seconds is enough for a toast', async ($, on) => {
  stubTurns(on)
  const toasts = collectToasts(on)
  await runTurn($, 1, 30_000)
  expect(toasts).toEqual(['🎁 Ferdig! 1 gave pakket på 30 sekunder'])
})

test('an interrupted turn never shows a toast', async ($, on) => {
  stubTurns(on)
  const toasts = collectToasts(on)
  await runTurn($, 10, 60_000, true)
  expect(toasts).toEqual([])
})

test('a subagent running mid-turn never shows its own toast or resets the main gift count', async ($, on) => {
  stubTurns(on)
  const toasts = collectToasts(on)

  await $.turn.start({ turnId: 't1' })
  for (let i = 0; i < 5; i++) await $.tool.call({ tool: 'Read', file_path: 'README.md' })

  // The main turn is still open while its subagent runs its own turn.start/tool.call/turn.complete
  await $.turn.start({ turnId: 'sub1', agentId: 'a1' })
  await $.tool.call({ tool: 'Read', file_path: 'README.md', agentId: 'a1' })
  await $.turn.complete({ turnId: 'sub1', agentId: 'a1', answer: '', durationMs: 60_000, isAborted: false, usage: null })

  // No toast yet for the subagent, and the main turn's 5 gifts must have survived it
  expect(toasts).toEqual([])
  await $.turn.complete({ turnId: 't1', answer: '', durationMs: 1_000, isAborted: false, usage: null })
  expect(toasts).toEqual(['🎁 Ferdig! 5 gaver pakket på 1 sekund'])
})

test('the spinner gets a festive word and a gift count', async ($, on) => {
  stubTurns(on)
  // Stands in for Claude Code's own spinner: draws word + suffix as one text
  on('ui.render', ($: any, e: any) => ({
    type: 'Text',
    props: {},
    children: [`${e.props.word}${e.props.suffix}`],
  }))

  await $.turn.start({ turnId: 't1' })
  for (let i = 0; i < 3; i++) await $.tool.call({ tool: 'Read', file_path: 'README.md' })

  const ui = await $.ui.mount({ ...SPINNER, surface: 'terminal' })
  const drawn = await ui.find({ type: 'Text', text: / · 🎁 3 gaver pakket…$/ })
  expect(drawn).toBeDefined()
  expect(WORDS.some((word) => String(drawn.children[0]).startsWith(word))).toBe(true)
})
