# Put out the fire

An Agent Skill for Flagsmith: trace a broken feature to its flag, disable it with approval, verify, and record the follow-up.

**Status: draft. Not yet run against a live Flagsmith project.**

## Setup
1. `npm install -g @flagsmith/cli`
2. `flagsmith login`, then `flagsmith init` inside your app.
3. Copy `skills/flagsmith-put-out-the-fire` into your agent's skills folder.

## How Flagsmith is used
The skill uses the CLI to read flag state and overrides, disable the flag and confirm what an SDK resolves.

## Tests
See `tests/cases.md`.
