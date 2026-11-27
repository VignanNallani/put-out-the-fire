// Demo shop with a deliberate bug behind the new_checkout flag.
const http = require("http");
const { environment } = require("./flagsmith.json");
const API = process.env.FLAGS_URL || "https://edge.api.flagsmith.com/api/v1/flags/";

const cart = [{ name: "Keyboard", price: 1500, qty: 1 }, { name: "Mouse", price: 500, qty: 2 }];

async function isEnabled(name) {
  const res = await fetch(API, { headers: { "X-Environment-Key": environment } });
  if (!res.ok) throw new Error(`Flagsmith returned ${res.status}`);
  const flags = await res.json();
  return flags.some((f) => f.feature.name === name && f.enabled);
}

const oldTotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

// Bug: cart items have "qty", not "quantity", and there is no "pricing" object.
const newTotal = () => cart.reduce((sum, item) => sum + item.pricing.amount * item.quantity, 0);

http.createServer(async (req, res) => {
  if (req.url !== "/checkout") return res.writeHead(404).end("Not found");
  try {
    const total = (await isEnabled("new_checkout")) ? newTotal() : oldTotal();
    res.writeHead(200).end(`Order total: Rs ${total}\n`);
  } catch (err) {
    console.error("checkout failed:", err.message);
    res.writeHead(500).end("Checkout failed\n");
  }
}).listen(3000, () => console.log("Open http://localhost:3000/checkout"));
