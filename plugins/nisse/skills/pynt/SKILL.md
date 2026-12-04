---
description: Henger opp nissens julestatuslinje. Den du har fra før blir tatt vare på. Skriv "av" som argument for å ta den ned igjen.
argument-hint: "[av]"
disable-model-invocation: true
---

Run this exact command with the Bash tool:

node "${CLAUDE_PLUGIN_ROOT}/scripts/statusline-setup.mjs" "${ARGUMENTS}" "${CLAUDE_PLUGIN_ROOT}" "${CLAUDE_PLUGIN_DATA}"

Then tell the user in one or two sentences, in Norwegian, what happened, based on the
script's output. Never edit settings.json yourself. If the command fails, show the
error and stop.
