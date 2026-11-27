# Context
I am entering Toggle Wars (Flagsmith hackathon), Track 4: Agent Skills. Deadline: 29 Nov 2026, 8 PM IST.
Judged on: completes the whole job, token efficiency, creative use of the Flagsmith CLI, safety around production changes, real use of Flagsmith, impact, demo video.
Project: "Put out the fire". A skill that traces a broken feature to its flag, disables it after approval, verifies, and leaves a follow-up trail.

# What already exists
- Flagsmith CLI v2 is installed and logged in. flagsmith.json points to the Development environment.
- Flag new_checkout exists. app.js is a demo shop with a deliberate bug behind it. DO NOT fix that bug; it is the demo.
- skills/flagsmith-put-out-the-fire/SKILL.md (draft), tests/cases.md, README.md.
- Shell is Windows PowerShell. Use curl.exe, not curl.

# Your job now (setup and verification only)
Work in this order. Show me each command and its real output.
1. Read README.md, SKILL.md, tests/cases.md and app.js.
2. Run: flagsmith config ; flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'
3. Check every command in SKILL.md against `flagsmith <command> --help`. Fix mistakes and tell me what changed.
4. Copy the skill folder to .agents/skills/flagsmith-put-out-the-fire/.
5. Start node app.js, request http://localhost:3000/checkout with curl.exe -i, report the result, then stop the server.
6. Create .gitignore (node_modules, .env). Search the files for secrets or server-side keys (starting "ser.") and report.
7. git init and commit. Ask me before creating or pushing to a public GitHub repo.
8. Create tests/results.md with columns: case, date, pass/fail, commands run, tokens, notes. Leave it empty.
9. Stop and summarise. Do not run the test cases in this session.

# Rules
- Never change or disable a flag without my explicit yes for that exact command.
- Never invent output, test results or token counts. If something was not run, write "not run".
- Keep SKILL.md short. No extra frameworks or dependencies.
- I must be able to explain every file: after each change, give me 2 lines on what and why.
