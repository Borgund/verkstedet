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
- `plugins/nisse/output-styles/rampenisse.md`: output style
- `plugins/nisse/skills/vask/`: `/nisse:vask`, room-by-room julevask cleanup
- `plugins/nisse/skills/pynt/`: `/nisse:pynt [av]` - install and remove the status line
- `plugins/nisse/skills/lyd/`: `/nisse:lyd [av]` - turn the notification sound on or off
- `plugins/nisse/hooks/hooks.json`: classic hooks (SessionStart, Notification) plus `modules`
- `plugins/nisse/hooks/register.js`: the mod (spinner, toast, `/nisse:verksted` pane with
  I dag/Ønskeliste/Nøtteskrinet tabs). `NUT_THRESHOLDS` (gift-count milestones) and `NUTS`
  (the three Askepott garments) live here, same as `WORDS` does for the spinner.
- `plugins/nisse/scripts/`: Node scripts (date logic, snow, sound toggle, hooks, status line, setup)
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
- `jul.mjs`'s `today()` guards `process.env.NISSE_DATE` with `typeof process === 'undefined'`,
  because the mod runs with no `process` global at all (no `node:fs` either - a hooks module can
  only import its own files by relative path and `claude-code`). This was the actual cause of
  3 failing `claude plugin test` cases early on. But that guard alone just makes the mod quietly
  ignore `NISSE_DATE` instead of crashing - it never reads the real value there, since `process`
  genuinely isn't present to read it from.
- Mods *can* read env vars, through `$.env.get(name)` - confirmed working in a real `--plugin-dir`
  session with `NISSE_DATE` set. `register.js`'s Pane hook calls it once per render and passes the
  resulting date down to `countdownLabel()`/`adventCandlesLit()`/`adventLabel()` as `now`, instead
  of relying on their `now = today()` default (which still only works for the Node scripts).
  **`claude plugin test`'s harness doesn't implement `$.env` at all yet** - not even with an
  `on('env.get', ...)` stub, it throws `$.env` is undefined - so this is wrapped in try/catch,
  falling back to the real date there. That's a real gap: there's no way to write a mod test that
  exercises the `NISSE_DATE` path, only to confirm (as the passing tests do) that its absence
  doesn't break anything.
- `${CLAUDE_PLUGIN_DATA}` expands inside a classic hook's `"command"` string in `hooks.json`, not
  just inside a SKILL.md's Bash-invoked command - confirmed by passing it to `notify.mjs` for the
  sound toggle. It is **not** set in the environment of a command run through the Bash tool itself.
- `plugin.json` also supports a `userConfig` block (user-set options, read via `register(on,
  options)`) as another way to pass a mod persistent configuration - not used here, since the
  sound toggle's plain marker-file approach was simpler for a single on/off flag, but worth
  knowing about for anything that needs a proper settings UI later.
- A SKILL.md's `$ARGUMENTS`/`${ARGUMENTS}` is a literal text substitution done before the command
  ever runs - confirmed with `disable-model-invocation: true` too, so a deterministic "run this
  exact command" skill can still take an argument. It's substituted as empty text when none is
  given, not left as a shell variable, so bash's own `${ARGUMENTS:-default}` fallback syntax does
  *not* work - that whole token is matched and replaced outright, default and all, before bash
  ever sees it. `/nisse:lyd [av|askepott]` handles "no argument" by having `sound-setup.mjs`
  itself branch on the raw text (`av` off, `askepott` the Askepott voice, anything else - empty
  text included - the normal voice), rather than relying on a shell default. The Askepott choice
  is its own marker file in `CLAUDE_PLUGIN_DATA` (`sound-askepott`), independent of the `sound-off`
  one, so muting and the voice choice don't clobber each other.
- `$.prompt.submit` queues until the session is idle rather than interrupting or refusing;
  fine for the wishlist button as written, since the pane only opens between turns.
- A gating hook (one that can decide a call's outcome, like `tool.call`) that throws without a
  `.catch` just fails open - the call goes through as if the mod weren't there. `register.js`'s
  `tool.call` hook now has an explicit no-op `.catch` so that's a choice, not an accident.
- `claude plugin test [dir]` needs `dir` to be the plugin folder itself: it loads
  `hooks/hooks.json` from `dir` and only runs `*.test.ts`/`*.test.tsx` found under that same
  `dir`. There's no flag to point it at a plugin and a separate test folder - confirmed by
  trying it. That's why `plugins/nisse/tests/` can't move out next to `test/scripts/`.
- `christmasGreeting()`'s `hour` parameter is always the real wall clock (`new Date().getHours()`
  by default), never derived from `now`/`NISSE_DATE` - the task that added the Christmas Eve film
  note was explicit that `NISSE_DATE` should move the date but never the clock, so the two had to
  be separate parameters instead of one Date doing both jobs.
- An already-installed user only gets a push's changes once `plugin.json`'s `version` is bumped
  - Claude Code compares that field to decide whether an update exists, and this marketplace
  has no auto-update configured. `claude plugin tag` (a `{name}--v{version}` git tag) is only
  for other plugins declaring a semver range on this one - not needed just to ship an update.
  **Bump the version before every push that should reach existing installs.**

## Expected julevask findings in demo/pepperkakebyen

- Kjøkkenbenken: `debugger` and `console.debug` in city.js, `console.log` in houses.js.
  cli.js output is "trolig med vilje".
- Loftet: the TODO and FIXME in houses.js.
- Kjelleren: lodash, moment, left-pad unused. chalk and eslint are used.
- Støvete kroker: `meltHouse` export, `old-recipes.js` file.
- Skuffen med rot: the `oldIcingRecipe` block.
