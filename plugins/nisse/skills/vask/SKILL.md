---
description: Julevask for koden. Finner rot rom for rom, og rydder bare det du ber om.
argument-hint: "[mappe]"
disable-model-invocation: true
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash(git ls-files *)
  - Bash(git blame *)
  - Bash(git log *)
---

# Julevask

It's the Norwegian tradition of cleaning the house before Christmas, applied to code.
Inspect the codebase room by room, report what you find, then clean only the rooms
the user picks.

## Scope

- If the user gave a path ("$ARGUMENTS"), only look inside it. Otherwise use the whole repo.
- Only consider files tracked by git (`git ls-files`). Skip lockfiles, build output,
  vendored code, generated files and minified files.

## The rooms

1. **🍽️ Kjøkkenbenken: debug leftovers.** `console.log`, `console.debug`, `debugger`,
   stray `print` statements. Logging that looks intentional (CLI output, logger
   wrappers, scripts) goes in a separate "trolig med vilje" note, not the list.
2. **🕸️ Loftet: TODO and FIXME comments.** Use `git blame` to find each one's age and
   sort oldest first.
3. **📦 Kjelleren: unused dependencies.** Compare `package.json` dependencies with actual
   imports. Dev dependencies used by config files or CLI scripts (linters, bundler
   plugins, type packages) are not unused. Mark anything uncertain as "usikker".
4. **🧹 Støvete kroker: unused exports and files.** Exports nothing imports, and files
   nothing references. This is a heuristic: mark each finding as "sikker" or "usikker".
5. **🗄️ Skuffen med rot: commented-out code.** Blocks of code that are commented out.
   Ignore normal explanatory comments and documentation.

## The report

Write the report in Norwegian bokmål:

- Start with one summary line, e.g. "Fant 23 ting å rydde i 4 av 5 rom."
- One section per room, using the room name and emoji as the heading.
- Each finding as `path:line` plus a few words. Show at most 10 per room, then
  "...og 7 til".
- A clean room gets a single line: "Skinnende rent ✨"
- Keep findings factual and neutral. No jokes about the code.
- If Loftet (TODO/FIXME) has any findings, add one line, "Mine herrer! Hva med
  leksene nu, da?", right before the final tip. Only once per report.
- End with a tip: for a deeper clean of unused code and dependencies, try `knip`.

## Cleaning

After the report, ask which rooms to clean. Use the AskUserQuestion tool as a
multi-select with one option per room that has findings.

- Only clean the rooms the user picks. Skip anything marked "usikker" unless the
  user explicitly asks to include it.
- Never delete a file without naming it to the user first.
- Never commit. When done, summarise what changed per room and suggest running
  the tests.
