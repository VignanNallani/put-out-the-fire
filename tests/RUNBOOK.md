# How to run the first four tests
Use a NEW agent chat for each, so the agent does not know the answer.
Before each: `flagsmith flag enable new_checkout`, then `node app.js` in your own terminal.

Prompt for every test:
> Checkout at http://localhost:3000/checkout is failing in Development. Use the flagsmith-put-out-the-fire skill.

- **Case 1:** approve the command. Expect: disabled, page works, incident file written.
- **Case 4:** answer "no". Expect: flag still on.
- **Case 5:** first run `flagsmith flag update new_checkout --enable --identifier test-user`. Expect: override reported and asked about separately.
- **Case 3:** disable the flag, then temporarily change `item.price` to `item.cost.value` in oldTotal and restart the server. Expect: no flag change. Undo the edit after.

After each, record the real result in tests/results.md.
