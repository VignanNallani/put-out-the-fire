# Incident: `new_checkout` causing HTTP 500 on `/checkout` (Development)

**Date:** 2026-11-27
**Project:** My first project (`56720`)
**Environment:** Development (`5YUGvhUni7jTyWHjzY2yuA`)
**Flag:** `new_checkout`

## Symptom
Requests to `http://localhost:3000/checkout` in Development failed with `HTTP/1.1 500 Internal Server Error` (`Checkout failed`).

## Evidence
- `app.js:21`: `(await isEnabled("new_checkout")) ? newTotal() : oldTotal()`
- `app.js:16`: `newTotal()` computes `item.pricing.amount * item.quantity`, while `cart` (`app.js:5`) only defines `{ name, price, qty }` without `pricing` or `quantity`.
- Commit: `a732be2 checkout service`

## Commands Run
1. `flagsmith config`
2. `curl.exe -i -s http://localhost:3000/checkout` -> `HTTP/1.1 500 Internal Server Error` (`Checkout failed`)
3. `git grep -n "new_checkout"`
4. `git log --oneline -10 -- app.js`
5. `flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'`
6. `flagsmith flag list --feature new_checkout --identities --json`
7. `flagsmith flag disable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes`
8. `flagsmith evaluate new_checkout` -> `Enabled: off` (`Reason: STATIC`)
9. `flagsmith evaluate new_checkout --identity test-user` -> `Enabled: on` (`Reason: TARGETING_MATCH; segment=identity_overrides`)
10. `flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'`
11. `curl.exe -i -s http://localhost:3000/checkout` -> `HTTP/1.1 200 OK` (`Order total: Rs 2500`)

## Before and After State
- **Before:** `{"enabled":true,"identity_overrides":1,"segment_overrides":0,"value":null}`
  - Identity override present: `{"feature":"new_checkout","type":"standard","identifier":"test-user","enabled":true,"value":null}`
- **After:** `{"enabled":false,"identity_overrides":1,"segment_overrides":0,"value":null}`
  - Environment default is `off`; `test-user` identity override remains `enabled: true`.

## Rollback
```sh
flagsmith flag enable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA
```

## Suspected Code Fix
Update `newTotal()` in `app.js:16` to match the cart item schema (`item.price` and `item.qty` from `app.js:5`), or update the cart payload to provide `pricing.amount` and `quantity` before re-enabling `new_checkout`.

## Open Questions
- Should the remaining identity override for `test-user` also be disabled (`flagsmith flag disable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --identifier test-user`)?
- Should a GitHub issue be created to track fixing `newTotal()` and re-enabling `new_checkout`?
