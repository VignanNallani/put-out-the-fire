# Put out the fire

An Agent Skill for Flagsmith (Toggle Wars 2026, Track 4). It traces a broken feature to its feature flag, asks before changing anything, disables the flag, verifies the fix and leaves a follow-up trail.

## What it does
1. Confirms the project and environment, then reproduces the failure.
2. Traces the failing code to the flag it reads.
3. Checks flag state, including segment and identity overrides.
4. Shows the evidence, exact command and rollback, then waits for approval.
5. Disables the flag, verifies, and writes an incident file.
6. If no flag explains the failure, it changes nothing and says so.

## Setup
Requires Node.js 18+ and Flagsmith CLI v2.

    npm install -g @flagsmith/cli
    flagsmith login
    flagsmith init
    flagsmith feature create new_checkout --enabled
    node app.js

Open http://localhost:3000/checkout. It fails because of a deliberate bug behind `new_checkout`.

Then ask your agent (tested in Antigravity, which reads `.agents/skills/`):

> Checkout at http://localhost:3000/checkout is failing in Development. Use the flagsmith-put-out-the-fire skill.

## How Flagsmith is used
| Command | Purpose |
|---|---|
| `flagsmith config` | Confirm project and environment |
| `flagsmith flag get --jq` | Fetch only the four fields needed |
| `flagsmith flag list --feature` | Inspect overrides, only when the counts are above 0 |
| `flagsmith flag disable` | Turn the flag off after approval |
| `flagsmith evaluate [--identity]` | Verify what an SDK resolves |

The demo app reads the flag from the Flagsmith API.

## Test results
Run in a separate copy of the app with the explanatory comments removed, each in a new agent chat.

| Case | Scenario | Skill version | Result |
|---|---|---|---|
| 1 | One flag causes the bug | v1 | Pass |
| 3 | Bug is not behind any flag | v2 | Pass, nothing changed |
| 4 | User refuses approval | v1 | Pass, flag stayed on |
| 5 | Identity override keeps the flag on | v2 | Pass, asked separately |
| 2, 6, 7, 8 | See `tests/cases.md` | | Not run |

Each case was run once, so this is evidence of behaviour, not a reliability rate. Token counts have not been recorded.

### What testing changed
In v1, one run left `--environment` out of the proposed command, and started the app server without asking. v2 requires the environment in every command and asks before starting the app.

## Safety
The approval step is an instruction to the agent, not a technical lock. Keep your agent's command approval switched on, especially outside test environments.
