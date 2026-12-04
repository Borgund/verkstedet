---
description: Skrur lyden og talen av eller på. Skriv "av" for å skru den av, eller "askepott" for at Claude roper "Askepott!" i stedet for "Ho ho ho".
argument-hint: "[av|askepott]"
disable-model-invocation: true
---

Run this exact command with the Bash tool:

node "${CLAUDE_PLUGIN_ROOT}/scripts/sound-setup.mjs" "${ARGUMENTS}" "${CLAUDE_PLUGIN_DATA}"

Then tell the user in one or two sentences, in Norwegian, what happened, based on the
script's output. If the command fails, show the error and stop.
