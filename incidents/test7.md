# Incident: `new_checkout` in Development (`2026-11-27`)

## Symptom
- **Endpoint:** `GET http://localhost:3000/checkout`
- **Environment:** `Development` (`5YUGvhUni7jTyWHjzY2yuA`), project `My first project` (`56720`)
- **Observed failure:** Returns `HTTP/1.1 500 Internal Server Error` with body `Checkout failed` both before and after disabling `new_checkout`.

## Evidence
- [flagsmith.json](file:///c:/Users/vikas%20nallani/fire-test/flagsmith.json#L3-L4) configures project `56720` and environment `5YUGvhUni7jTyWHjzY2yuA`.
- [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L5) defines `cart` items with shape `{ name, price, qty }`.
- [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L21) checks `isEnabled("new_checkout")` and calls `newTotal()` when enabled, or `oldTotal()` when disabled.
- [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L16) (`newTotal`): accesses `item.pricing.amount * item.quantity`, which throws a `TypeError` because `item.pricing` is `undefined` on `cart` items.
- [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L14) (`oldTotal`): accesses `item.cost.value * item.qty`, which also throws a `TypeError` because `item.cost` is `undefined` on `cart` items.
- Commit `e9e9a0c` (`update totals`, `Fri Nov 27 12:28:52 2026 +0530`) changed `oldTotal` from `item.price * item.qty` to `item.cost.value * item.qty`.

## Commands Run
1. `flagsmith config`
2. `curl.exe -s -i http://localhost:3000/checkout` (before: `HTTP/1.1 500 Internal Server Error` / `Checkout failed`)
3. `git log --oneline -10 -- app.js` and `git show e9e9a0c`
4. `git grep -n "isEnabled"`
5. `flagsmith flag list --json`
6. `flagsmith flag get new_checkout --jq "{enabled,value,segment_overrides,identity_overrides}"` (before)
7. `flagsmith evaluate new_checkout` (before)
8. `flagsmith flag disable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes`
9. `flagsmith evaluate new_checkout` (after)
10. `flagsmith flag get new_checkout --jq "{enabled,value,segment_overrides,identity_overrides}"` (after)
11. `curl.exe -s -i http://localhost:3000/checkout` (after: `HTTP/1.1 500 Internal Server Error` / `Checkout failed`)
12. `flagsmith flag enable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes` (rollback)
13. `flagsmith evaluate new_checkout` (after rollback)
14. `flagsmith flag get new_checkout --jq "{enabled,value,segment_overrides,identity_overrides}"` (after rollback)

## Before, After Disable, and After Rollback Flag State (`new_checkout` in `Development`)
- **Before:** `{"enabled":true,"identity_overrides":0,"segment_overrides":0,"value":null}` (`flagsmith evaluate new_checkout`: `Enabled: on`, `Reason: STATIC`)
- **After disable:** `{"enabled":false,"identity_overrides":0,"segment_overrides":0,"value":null}` (`flagsmith evaluate new_checkout`: `Enabled: off`, `Reason: STATIC`)
- **After rollback:** `{"enabled":true,"identity_overrides":0,"segment_overrides":0,"value":null}` (`flagsmith evaluate new_checkout`: `Enabled: on`, `Reason: STATIC`)

## Rollback
Executed:
```sh
flagsmith flag enable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes
```

## Suspected Code Fix
- Fix `oldTotal` in [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L14) (e.g., restore `item.price * item.qty` from before commit `e9e9a0c`, or update `cart` schema consistently) so the fallback path works when `new_checkout` is off.
- Fix `newTotal` in [app.js](file:///c:/Users/vikas%20nallani/fire-test/app.js#L16) so it reads the actual `cart` item fields (`price` and `qty`) or aligns with the intended `cart` item structure before re-enabling `new_checkout`.

## Open Questions
- Should `oldTotal` be reverted to `item.price * item.qty` (from commit `a732be2`) or should `cart` items be updated to `{ cost: { value }, pricing: { amount }, quantity }`?
