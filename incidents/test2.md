# Incident: `new_checkout` causing HTTP 500 on `/checkout`

- **Date**: 2026-11-27
- **Project**: `My first project` (`56720`)
- **Environment**: `Development` (`5YUGvhUni7jTyWHjzY2yuA`)
- **Flag**: `new_checkout`

## Symptom

Requests to `http://localhost:3000/checkout` in `Development` failed with:

```text
HTTP/1.1 500 Internal Server Error
Checkout failed
```

## Evidence

- `app.js:5`: `cart` items only define `{ name, price, qty }`:
  ```js
  const cart = [{ name: "Keyboard", price: 1500, qty: 1 }, { name: "Mouse", price: 500, qty: 2 }];
  ```
- `app.js:16`: `newTotal` reads `item.pricing.amount * item.quantity`, which throws because `item.pricing` is `undefined`.
- `app.js:14`: `oldTotal` reads `item.price * item.qty`.
- `app.js:21`:
  ```js
  let total = (await isEnabled("new_checkout")) ? newTotal() : oldTotal(); if (await isEnabled("bulk_discount")) total = total * 0.9;
  ```
  `bulk_discount` only multiplies the computed `total` by `0.9` and does not trigger the crash.
- Relevant commits on `app.js`:
  - `a732be2` (`checkout service`): introduced `newTotal` and `isEnabled("new_checkout")`.
  - `bb303d8` (`add bulk discount`): added the `bulk_discount` check.

## Commands Run

1. `flagsmith config`
2. `curl.exe -i -s http://localhost:3000/checkout` -> `HTTP/1.1 500 Internal Server Error` (`Checkout failed`)
3. `git grep -n -i "checkout"`
4. `git log --oneline -10 -- app.js` and `git log -p -n 4 -- app.js`
5. `flagsmith flag get new_checkout --jq '{enabled,value,segment_overrides,identity_overrides}'`
6. `flagsmith flag get bulk_discount --jq '{enabled,value,segment_overrides,identity_overrides}'`
7. `flagsmith flag disable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA --yes`
8. `flagsmith evaluate new_checkout` -> `Enabled: off`, `Reason: STATIC`
9. `curl.exe -i -s http://localhost:3000/checkout` -> `HTTP/1.1 200 OK` (`Order total: Rs 2250`)

## Before and After State

`new_checkout` in `Development` (`5YUGvhUni7jTyWHjzY2yuA`):

- **Before**: `enabled: true`, `value: null`, `segment_overrides: 0`, `identity_overrides: 0`
- **After**: `enabled: false` (`off`, `Reason: STATIC`), `value: null`, `segment_overrides: 0`, `identity_overrides: 0`

(`bulk_discount` remains `enabled: true`, `value: null`, `segment_overrides: 0`, `identity_overrides: 0`.)

## Rollback

```bash
flagsmith flag enable new_checkout --environment 5YUGvhUni7jTyWHjzY2yuA
```

## Suspected Code Fix

Update `newTotal` in `app.js:16` to match the `cart` item shape (`item.price` and `item.qty`), or migrate `cart` items / safely handle both `{ pricing: { amount }, quantity }` and `{ price, qty }` before re-enabling `new_checkout`.

## Open Questions

- Was the `cart` data model intended to migrate to `{ pricing: { amount }, quantity }`, or should `newTotal` use `{ price, qty }`?
- Is `new_checkout` enabled in any other Flagsmith environments?
