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
| Julevask | Room-by-room cleanup report, then cleans only what you pick | `/nisse:vask [folder]` |
| Greeting | Countdown to Christmas Eve when a session starts | Automatic |
| Sound | A soft bell and "Ho ho ho" when Claude needs you (macOS), or "Askepott!" in Askepott mode | On by default, mute with `/nisse:lyd av`, unmute with `/nisse:lyd`, Askepott mode with `/nisse:lyd askepott` |
| Status line | Countdown, drifting snow, folder, branch and context as cookies | `/nisse:pynt`, remove with `/nisse:pynt av` |
| Spinner | Festive verbs and a gift counter for tool calls | Automatic |
| Toast | Summary when a long turn finishes | Automatic |
| Workshop pane | Chasing lights, Advent candles, a gift pile, session stats, a wish list, and a nutteskrin of three Askepott nuts that crack as gifts pile up | `/nisse:verksted` |

Christmas Eve (December 24) is the big day, as it should be.

## What's new in 1.2.0

Built around *Tre nøtter til Askepott*, the Czech film NRK1 shows every Christmas
Eve, dubbed by Knut Risan doing every voice:

- **Nøtteskrinet** - a third tab in the workshop pane (`🌰 Nøtteskrinet`, hotkey `3`).
  Three nuts crack as the session's total gift count passes 10, 25 and 50, each
  revealing one of the film's three garments, with a toast when it cracks.
- Four Askepott-flavoured words joined the spinner's rotation.
- The Christmas Eve greeting mentions the film's usual 11 o'clock slot on NRK1,
  between 08:00 and 11:00 that morning.
- `/nisse:lyd askepott` - Claude says "Askepott!" instead of "Ho ho ho" when it
  needs you. `/nisse:lyd` goes back to normal.
- A couple of Askepott one-liners joined Rampenissen's examples.
- `/nisse:vask` nudges you about homework when it finds TODOs in Loftet.

## Screenshots

"Klassisk jul" is the red, green and gold running through all of these.

**Commands** - autocomplete for every `/nisse:` command:

![Autocomplete listing /nisse:lyd, /nisse:pynt and /nisse:vask with their descriptions](screenshots/commands.png)

**Output style** - set once, then one extra line at the end of every reply:

![Setting the output style to nisse:rampenisse](screenshots/output-style-command.png)
![A reply ending with a cheeky line about sweeping just the crumbs off the table](screenshots/rampenissen-output.png)

**Julevask** - the report, room by room, then picking which to clean:

![The julevask report, listing findings in each room](screenshots/julevask-report.png)
![The julevask room picker, with checkboxes for each room](screenshots/julevask-picker.png)

**Greeting** - the countdown when a session starts:

![A fresh session start, with the SessionStart hook greeting "11 dager til julaften. Nissen er klar i verkstedet."](screenshots/greeting.png)

**Sound** - `/nisse:lyd askepott` swaps the notification voice:

![Running /nisse:lyd askepott in the terminal](screenshots/lyd-askepott.png)

**Status line** - drifting snow past the countdown:

![The status line, with snowflakes drifting past the countdown](screenshots/status-line.gif)

**Spinner** - a festive verb and a running gift count while Claude works:

![The spinner reading "Baker pepperkaker" with a count of gifts packed so far](screenshots/spinner.png)

**Toast** - when a turn runs long, packs enough gifts, or a nut cracks:

![A toast reading "Nøtt nummer én er knekt: jegerdrakten!"](screenshots/toast.png)

**Workshop pane** - session stats, a wish list you can send to Claude, and a nutteskrin of three Askepott nuts, open next to the conversation:

![The workshop pane's "I dag" tab, with the countdown and session stats](screenshots/workshop-pane.png)
![The workshop pane's "Ønskeliste" tab, with an input for writing a new wish](screenshots/workshop-pane-wishlist.png)
![The workshop pane's "Nøtteskrinet" tab, with one cracked nut and two still counting down gifts](screenshots/workshop-pane-nuts.png)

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
