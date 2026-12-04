import { expect, test } from 'claude-code/testing'
import { NUT_NUMBER_WORDS, NUT_THRESHOLDS, NUTS } from '../hooks/register.js'

// What Claude Code passes to a ui.render hook for our pane
const PANE = {
  plugin: 'nisse',
  component: 'Pane',
  requestId: 'verksted',
  viewport: { columns: 100, rows: 30 },
  props: {
    title: 'Verkstedet',
    isFocused: true,
    bodyColumns: 60,
    placement: 'inline',
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

// Stub $.store with a Map, so the test can read what the mod saved
function stubStore(on: any) {
  const saved = new Map<string, any>()
  on('store.get', ($: any, e: any) => ({ value: saved.get(e.key) }))
  on('store.set', ($: any, e: any) => {
    saved.set(e.key, e.value)
    return { value: undefined }
  })
  return saved
}

test('the I dag tab shows the countdown and the stats', async ($, on) => {
  stubStore(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /julaften|Julaften|God jul/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Runder med Claude/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Ingen gaver ennå' })).toBeDefined()
})

test('the gift pile caps at 10 and counts the rest as +N', async ($, on) => {
  stubStore(on)
  on('tool.call', () => ({ result: 'ok' }))
  for (let i = 0; i < 12; i++) await $.tool.call({ tool: 'Read', file_path: 'README.md' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^🎁{10} \+2$/u })).toBeDefined()
})

test('a wish can be added, fulfilled and deleted', async ($, on) => {
  const saved = stubStore(on)
  const prompts: string[] = []
  on('ui.close', () => ({ value: undefined }))
  on('prompt.submit', ($: any, e: any) => {
    prompts.push(e.text)
    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-onskeliste' })
  expect(await ui.find({ type: 'Text', text: 'Kjære nissen, jeg ønsker meg:' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Nissen venter på ønskene dine.' })).toBeDefined()

  // Add a wish
  await ui.input({ key: 'nytt-onske', text: 'skriv tester for houses.js' })
  const [wish] = saved.get('wishes')
  expect(wish).toMatchObject({ text: 'skriv tester for houses.js', sent: false })

  // Fulfil it: marked as sent (📬, not 📮 Send any more), and sent to Claude as a prompt
  await ui.press({ key: `oppfyll-${wish.id}` })
  expect(saved.get('wishes')[0].sent).toBe(true)
  expect(prompts).toEqual(['Oppfyll dette ønsket fra ønskelisten: skriv tester for houses.js'])
  expect(await ui.find({ type: 'Text', text: '📬' })).toBeDefined()

  // Delete it
  await ui.press({ key: `slett-${wish.id}` })
  expect(saved.get('wishes')).toEqual([])
})

test('an empty wish is ignored', async ($, on) => {
  const saved = stubStore(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-onskeliste' })
  await ui.input({ key: 'nytt-onske', text: '   ' })
  expect(saved.get('wishes')).toBeUndefined()
})

test('nøtteskrinet (tab 3) shows no nuts cracked at zero gifts', async ($, on) => {
  stubStore(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-notteskrinet' })

  expect(await ui.find({ type: 'Text', text: 'Tre nøtter til Askepott:' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: `🌰 ${NUT_THRESHOLDS[0]} gaver igjen` })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Knekt/ })).toBeUndefined()
})

test('each nut cracks at its own threshold, with a toast', async ($, on) => {
  stubStore(on)
  on('tool.call', () => ({ result: 'ok' }))
  const toasts: string[] = []
  on('ui.toast', ($: any, e: any) => {
    toasts.push(e.text)
    return { value: undefined }
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-notteskrinet' })

  let packed = 0
  for (const [i, threshold] of NUT_THRESHOLDS.entries()) {
    for (; packed < threshold; packed++) {
      await $.tool.call({ tool: 'Read', file_path: 'README.md' })
    }
    expect(await ui.find({ type: 'Text', text: `🌰 Knekt: ${NUTS[i].garment}` })).toBeDefined()
    expect(toasts[i]).toBe(`🌰 Nøtt nummer ${NUT_NUMBER_WORDS[i]} er knekt: ${NUTS[i].garment}!`)
  }
  expect(toasts.length).toBe(NUT_THRESHOLDS.length)
})
