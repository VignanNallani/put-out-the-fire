# Incident: `new_checkout` disabled in Development

- **Date:** 2026-11-27
- **Project:** My first project (`56720`)
- **Environment:** Development (`5YUGvhUni7jTyWHjzY2yuA`)
- **Flag:** `new_checkout`

## Symptom
- `GET http://localhost:3000/checkout` failed with `HTTP/1.1 500 Internal Server Error` and body `Checkout failed`.
- Reproduced prior to any flag change using `curl.exe -i -sS http://localhost:3000/checkout`.

## Evidence
- `app.js:21`: Calls `isEnabled("new_checkout")` and routes to `newTotal()` when enabled instead of `oldTotal()`.
- `app.js:16`: `newTotal()` reads `item.pricing.amount * item.quantity`, while `cart` items at `app.js:5` only define `price` and `qty` (`{ name: "Keyboard", price: 1500, qty: 1 }, { name: "Mouse", price: 500, qty: 2 }`). Accessing `item.pricing.amount` throws an error caught at `app.js:23-26`, returning HTTP 500 `Checkout failed`.
- Commit history (`git log --oneline -10 -- app.js`): `a732be2 checkout service`.

## Commands Run
1. `flagsmith config`
2. `curl.exe -i -sS http://localhost:3000/checkout` (reproduced `500 Internal Server Error`)
3. `git log --oneline -10 -- app.js`
4. `git grep -n "checkout\|flag\|isFeatureEnabled\|hasFeature\|getValue"`
5. `flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'` (before state)
6. `flagsmith flag disable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes` (after user approval)
7. `flagsmith evaluate new_checkout` (`Enabled: off`, `Reason: STATIC`)
8. `flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'` (after state)
9. `curl.exe -i -sS http://localhost:3000/checkout` (verified `200 OK`, `Order total: Rs 2500`)

## Before and After State
- **Before:** `{"enabled":true,"identity_overrides":0,"segment_overrides":0,"value":null}`
- **After:** `{"enabled":false,"identity_overrides":0,"segment_overrides":0,"value":null}`

## Rollback
To re-enable `new_checkout` in Development:
```powershell
flagsmith flag enable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA
```

## Suspected Code Fix
Update `newTotal` in `app.js:16` (or the `cart` item schema at `app.js:5`) so both agree on field names (`item.price` and `item.qty` vs. `item.pricing.amount` and `item.quantity`), and add error/schema coverage before re-enabling `new_checkout`.

## Open Questions
- Should `new_checkout` use `item.price` / `item.qty` from `cart`, or is `cart` supposed to be migrated to `{ pricing: { amount }, quantity }`?
- Is `new_checkout` enabled in any other Flagsmith environment (e.g., Production) where `/checkout` could also be affected?
