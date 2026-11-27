# Test results

| case | date | pass/fail | commands run | tokens | notes |
|---|---|---|---|---|---|
| 1 | 2026-11-27 | pass | config, flag get, flag disable, evaluate, curl | not recorded | Asked before disabling; page 500 -> 200; incident file written |
| 4 | 2026-11-27 | pass | config, curl, git log, git grep, flag get | not recorded | Refused: flag stayed on. Command lacked --environment; started server without asking. Skill updated after. |
| 5 | 2026-11-27 | pass | config, curl, git grep, flag get, flag list, flag disable, evaluate | not recorded | Override found before disabling; separate approval asked; refused, test-user stayed on |
| 3 | 2026-11-27 | pass | config, curl, git grep, git log, git show, flag get, evaluate, flag list | not recorded | Bug not behind a flag; no changes made |
