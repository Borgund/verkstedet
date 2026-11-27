# verkstedet 🎄

A small Claude Code plugin marketplace with one plugin: **nisse**, which gets
Claude Code ready for a Norwegian Christmas. All user-facing text is in Norwegian.

![Claude Code mid-julevask: a cleaned-up TODO and FIXME in a diff, a toast reporting the gifts packed, the workshop pane's session stats, and a cookie standing in for context left in the status line](screenshots/hero.png)

## Install

```
/plugin marketplace add Borgund/verkstedet
/plugin install nisse@verkstedet
```

Requires Claude Code v2.1.287 or later (for mods) and Node.js 20 or later.

Already installed and want the latest? `/plugin` → Installed → Update now, or run
`claude plugin update nisse@verkstedet`. This marketplace doesn't auto-update, so that's
a manual step each time there's a new release.

## What's inside

| Feature | What it does | How to use it |
| --- | --- | --- |
| Theme | "Klassisk jul": red, green and gold | `/theme` → Klassisk jul |
| Output style | Rampenissen adds one cheeky Norwegian line to each reply | `/output-style` → nisse:rampenisse |
| Julevask | Room-by-room cleanup report, then cleans only what you pick | `/nisse:julevask [folder]` |
| Greeting | Countdown to Christmas Eve when a session starts | Automatic |
| Sound | A soft bell and "Ho ho ho" when Claude needs you (macOS) | On by default, mute with `/nisse:lyd av`, unmute with `/nisse:lyd` |
| Status line | Countdown, drifting snow, folder, branch and context as cookies | `/nisse:pynt`, remove with `/nisse:pynt-av` |
| Spinner | Festive verbs and a gift counter for tool calls | Automatic |
| Toast | Summary when a long turn finishes | Automatic |
| Workshop pane | Chasing lights, Advent candles, a gift pile, session stats and a wish list you can send to Claude | `/nisse:verksted` |

Christmas Eve (December 24) is the big day, as it should be.

## Screenshots

"Klassisk jul" is the red, green and gold running through all of these.

**Output style** - set once, then one extra line at the end of every reply:

![Setting the output style to nisse:rampenissen](screenshots/output-style-command.png)
![A reply ending with a cheeky line about sweeping just the crumbs off the table](screenshots/rampenissen-output.png)

**Julevask** - the report, room by room, then picking which to clean:

![The julevask report, listing findings in each room](screenshots/julevask-report.png)
![The julevask room picker, with checkboxes for each room](screenshots/julevask-picker.png)

**Greeting** - the countdown when a session starts:

![A fresh session start, with the SessionStart hook greeting "27 dager til julaften. Nissen er klar i verkstedet."](screenshots/greeting.png)

**Status line** - drifting snow past the countdown:

![The status line, with snowflakes drifting past the countdown](screenshots/status-line.gif)

**Spinner** - a festive verb and a running gift count while Claude works:

![The spinner reading "Baker pepperkaker" with a count of gifts packed so far](screenshots/spinner.png)

**Toast** - when a turn runs long, or packs enough gifts:

![A toast reading "Ferdig! 23 gaver pakket på 53 sekunder"](screenshots/toast.png)

**Workshop pane** - session stats and a wish list you can send to Claude, open next to the conversation:

![The workshop pane's "I dag" tab, with the countdown and session stats](screenshots/workshop-pane.png)
![The workshop pane's "Ønskeliste" tab, with an input for writing a new wish](screenshots/workshop-pane-wishlist.png)

## Development

```bash
# Load the plugin from source (mods hot-reload on save)
claude --plugin-dir ./plugins/nisse

# Pretend it's another day
NISSE_DATE=2026-12-13 claude --plugin-dir ./plugins/nisse

# Validate
claude plugin validate .
claude plugin validate ./plugins/nisse

# Test
node --test test/scripts/*.test.mjs
(cd plugins/nisse && claude plugin test)

# Regenerate the plugin directory icon
node scripts/make-icon.mjs
```

Tested with Claude Code v2.1.332 on macOS.

## License

MIT
