# verkstedet

A Claude Code plugin marketplace with one plugin, `nisse` (in `plugins/nisse/`), built for a
Norwegian Christmas blog post titled "Så gjør vi så når vi pynter vår Claude".

## Conventions

- Code, comments and README in English. Everything the user sees (descriptions,
  greetings, toasts, pane text, julevask report) in Norwegian bokmål.
- Node.js only, no npm dependencies. Scripts are ES modules (`.mjs`).
- Christmas Eve, December 24, is the target date everywhere.
- `NISSE_DATE=YYYY-MM-DD` overrides today's date in all date logic (for screenshots).
- Plugin and marketplace names must not start with `claude-`.

## Layout

- `.claude-plugin/marketplace.json`: the `verkstedet` marketplace
- `plugins/nisse/themes/klassisk-jul.json`: colour theme
- `plugins/nisse/output-styles/rampenissen.md`: output style
- `plugins/nisse/skills/julevask/`: `/nisse:julevask`, room-by-room cleanup
- `plugins/nisse/skills/pynt/` and `pynt-av/`: install and remove the status line
- `plugins/nisse/hooks/hooks.json`: classic hooks (SessionStart, Notification) plus `modules`
- `plugins/nisse/hooks/register.js`: the mod (spinner, toast, `/nisse:verksted` pane)
- `plugins/nisse/scripts/`: Node scripts (date logic, hooks, status line, setup)
- `plugins/nisse/tests/`: mod tests - stay inside the plugin folder, see Notes below
- `plugins/nisse/.claude-plugin/icon.png`: plugin directory listing icon
- `scripts/make-icon.mjs`: builds the icon above, kept out of what installers get
- `test/scripts/`: Node tests for `plugins/nisse/scripts/`, kept out of what installers get
- `demo/pepperkakebyen/`: a local fixture with planted mess for testing julevask by hand.
  Gitignored, not part of the published repo - see Expected julevask findings below

## Commands

```bash
claude plugin validate .
claude plugin validate ./plugins/nisse
node --test test/scripts/*.test.mjs
(cd plugins/nisse && claude plugin test)
```

## Notes

Tested with Claude Code v2.1.332. The mod was first written from the docs alone, then checked
against `claude plugin test` and real `--plugin-dir` sessions (the generated types at
`plugins/nisse/.claude-plugin/types/claude-code/` never appeared in this environment, so this is
empirical, not type-checked). Mods API things worth knowing:

- `turn.start`/`turn.complete` (with `durationMs`, `isAborted`) and the Spinner's
  `word, message, suffix, mode` props are right as written.
- `turn.start`, `tool.call` and `turn.complete` all also fire for a subagent's own turn, marked
  by an `agentId` the main turn doesn't have. `register.js` skips those, so a subagent running
  mid-turn can't reset the gift count, steal the spinner word, or toast on its own. This was a
  real bug, confirmed by spawning a real subagent and inspecting the raw events.
- `jul.mjs`'s `process.env.NISSE_DATE` read is guarded with `typeof process === 'undefined'`,
  because the mod runs it with no `process` global (no `node:fs` either - a hooks module can
  only import its own files by relative path and `claude-code`). This was the actual cause of
  3 failing `claude plugin test` cases.
- `$.prompt.submit` queues until the session is idle rather than interrupting or refusing;
  fine for the wishlist button as written, since the pane only opens between turns.
- A gating hook (one that can decide a call's outcome, like `tool.call`) that throws without a
  `.catch` just fails open - the call goes through as if the mod weren't there. `register.js`'s
  `tool.call` hook now has an explicit no-op `.catch` so that's a choice, not an accident.
- `claude plugin test [dir]` needs `dir` to be the plugin folder itself: it loads
  `hooks/hooks.json` from `dir` and only runs `*.test.ts`/`*.test.tsx` found under that same
  `dir`. There's no flag to point it at a plugin and a separate test folder - confirmed by
  trying it. That's why `plugins/nisse/tests/` can't move out next to `test/scripts/`.

## Expected julevask findings in demo/pepperkakebyen

- Kjøkkenbenken: `debugger` and `console.debug` in city.js, `console.log` in houses.js.
  cli.js output is "trolig med vilje".
- Loftet: the TODO and FIXME in houses.js.
- Kjelleren: lodash, moment, left-pad unused. chalk and eslint are used.
- Støvete kroker: `meltHouse` export, `old-recipes.js` file.
- Skuffen med rot: the `oldIcingRecipe` block.
