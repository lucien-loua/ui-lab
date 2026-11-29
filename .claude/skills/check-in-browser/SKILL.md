---
name: check-in-browser
description: Check a lab component in the real browser, with agent-browser, because jsdom is wrong about hidden and inert content. Use after any layout, overlay, animation or agent-behaviour change, and before writing a browserNote.
---

# Check in the browser

Use the dev server on http://localhost:4000. Don't start another if one is running.

```sh
export AGENT_BROWSER_SESSION=<name>
agent-browser open "http://localhost:4000/lab/<id>?on=<setting>,<setting>&width=390"
agent-browser set viewport 1438 749
agent-browser snapshot -i
agent-browser screenshot <scratchpad>/x.png
```

- Look at every screenshot, including mid-animation. Numbers alone have missed bugs.
- Cover light, dark (the theme button, or `d`), RTL (`RTL` radio), a 390 px frame (`width=390`), keyboard, and a focus ring of at least 3:1. Read computed `box-shadow` after a 0.5 s wait: a transition makes an earlier read lie.
- To run agent steps, snapshot, `fill` the textbox named `Steps for act()` (its ref, not the label's), then click `Run`. Pick the ref from a fresh snapshot.
- `agent-browser press <key>` sends a key. Touch: a CDP connection with `Emulation.setTouchEmulationEnabled`, and a timer in the script, which can hang.
- jsdom is wrong about `hidden`, `inert` and `keepMounted`: confirm in Chrome with a minimal ui-sdk-only page before calling anything a defect.
