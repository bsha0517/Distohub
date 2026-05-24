import { useState, useEffect, useRef } from "react";

// ── Palette & helpers ──────────────────────────────────────────────────────────
const C = {
  bg: "#0D0F14",
  surface: "#151820",
  card: "#1C2030",
  border: "#252A3A",
  accent: "#3B7BF8",
  accentSoft: "#1E3A7A",
  green: "#22C55E",
  greenSoft: "#14532D",
  amber: "#F59E0B",
  amberSoft: "#78350F",
  red: "#EF4444",
  redSoft: "#7F1D1D",
  text: "#E8ECF5",
  muted: "#6B7280",
  subtle: "#374151",
};

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

// ── Seed Data ──────────────────────────────────────────────────────────────────
const seedInventory = [
  { id: 1, sku: "WHL-001", name: "Industrial Bearing Set", category: "Mechanical", qty: 340, reorder: 50, cost: 12.5, price: 28.0, supplier: "MetroSupply Co." },
  { id: 2, sku: "WHL-002", name: "Hydraulic Fluid 5L", category: "Fluids", qty: 12, reorder: 30, cost: 18.0, price: 42.0, supplier: "FluidTech Inc." },
  { id: 3, sku: "WHL-003", name: "Steel Bolt Pack (100)", category: "Fasteners", qty: 890, reorder: 200, cost: 4.2, price: 11.0, supplier: "BoltMaster" },
  { id: 4, sku: "WHL-004", name: "Conveyor Belt 10m", category: "Mechanical", qty: 8, reorder: 5, cost: 220.0, price: 480.0, supplier: "MetroSupply Co." },
  { id: 5, sku: "WHL-005", name: "Safety Gloves L/XL", category: "PPE", qty: 150, reorder: 100, cost: 3.5, price: 9.0, supplier: "SafeGear Ltd." },
  { id: 6, sku: "WHL-006", name: "PVC Pipe 2\" x 6m", category: "Plumbing", qty: 44, reorder: 20, cost: 14.0, price: 34.0, supplier: "PipePro" },
];

const seedCustomers = [
  { id: 1, name: "Acme Industries", email: "orders@acme.com", phone: "+1 555-0101", credit: 50000, balance: 12400, tier: "Gold", since: "2019-03-12", orders: 84 },
  { id: 2, name: "BuildRight Corp", email: "purchasing@buildright.com", phone: "+1 555-0202", credit: 25000, balance: 3200, tier: "Silver", since: "2021-07-08", orders: 31 },
  { id: 3, name: "FabTech Ltd", email: "supply@fabtech.com", phone: "+1 555-0303", credit: 80000, balance: 29800, tier: "Platinum", since: "2017-11-20", orders: 162 },
  { id: 4, name: "QuickBuild LLC", email: "ops@quickbuild.com", phone: "+1 555-0404", credit: 10000, balance: 0, tier: "Bronze", since: "2023-01-15", orders: 7 },
];

const seedSales = [
  { id: 1001, date: "2026-05-20", customer: "Acme Industries", customerId: 1, items: [{ sku: "WHL-001", name: "Industrial Bearing Set", qty: 20, price: 28 }, { sku: "WHL-003", name: "Steel Bolt Pack (100)", qty: 5, price: 11 }], total: 615, status: "Paid" },
  { id: 1002, date: "2026-05-21", customer: "FabTech Ltd", customerId: 3, items: [{ sku: "WHL-004", name: "Conveyor Belt 10m", qty: 2, price: 480 }], total: 960, status: "Invoiced" },
  { id: 1003, date: "2026-05-22", customer: "BuildRight Corp", customerId: 2, items: [{ sku: "WHL-005", name: "Safety Gloves L/XL", qty: 30, price: 9 }, { sku: "WHL-006", name: "PVC Pipe 2\" x 6m", qty: 10, price: 34 }], total: 610, status: "Paid" },
  { id: 1004, date: "2026-05-23", customer: "QuickBuild LLC", customerId: 4, items: [{ sku: "WHL-002", name: "Hydraulic Fluid 5L", qty: 3, price: 42 }], total: 126, status: "Pending" },
];

// ── Tiny components ────────────────────────────────────────────────────────────
const Badge = ({ label }) => {
  const map = { Gold: ["#F59E0B", "#78350F"], Platinum: ["#3B7BF8", "#1E3A7A"], Silver: ["#6B7280", "#374151"], Bronze: ["#CD7F32", "#3B2010"], Paid: ["#22C55E", "#14532D"], Invoiced: ["#3B7BF8", "#1E3A7A"], Pending: ["#F59E0B", "#78350F"], Low: ["#EF4444", "#7F1D1D"], OK: ["#22C55E", "#14532D"] };
  const [fg, bg] = map[label] || ["#6B7280", "#374151"];
  return <span style={{ background: bg, color: fg, border: `1px solid ${fg}33`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{label}</span>;
};

const StatCard = ({ label, value, sub, color }) => (
  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "20px 24px", flex: 1 }}>
    <div style={{ fontSize: 12, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 28, fontWeight: 800, color: color || C.text, fontFamily: "'DM Mono', monospace", letterSpacing: -1 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>{sub}</div>}
  </div>
);

const Input = ({ style, ...p }) => (
  <input style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box", fontFamily: "inherit", ...style }} {...p} />
);

const Btn = ({ children, onClick, variant = "primary", style, disabled }) => {
  const styles = {
    primary: { background: C.accent, color: "#fff", border: "none" },
    ghost: { background: "transparent", color: C.muted, border: `1px solid ${C.border}` },
    danger: { background: C.redSoft, color: C.red, border: `1px solid ${C.red}33` },
    success: { background: C.greenSoft, color: C.green, border: `1px solid ${C.green}33` },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...styles[variant], borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: disabled ? 0.5 : 1, transition: "opacity .2s", ...style }}>
      {children}
    </button>
  );
};

// ── API Key Gate ───────────────────────────────────────────────────────────────
function APIKeyGate({ onSave }) {
  const [key, setKey] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 20, padding: 40 }}>
      <div style={{ fontSize: 32 }}>✦</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>AI Assistant Setup</div>
      <div style={{ fontSize: 14, color: C.muted, textAlign: "center", maxWidth: 420 }}>
        Enter your Anthropic API key to enable the AI Assistant. Get one free at{" "}
        <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: C.accent }}>console.anthropic.com</a>
      </div>
      <div style={{ width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
        <Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-ant-api03-..." type="password" />
        <Btn onClick={() => key.startsWith("sk-") && onSave(key)} disabled={!key.startsWith("sk-")} style={{ width: "100%", padding: 13 }}>
          Save & Enable AI
        </Btn>
      </div>
      <div style={{ fontSize: 12, color: C.muted, maxWidth: 420, textAlign: "center" }}>
        Your key is stored only in your browser's local storage and never sent anywhere except directly to Anthropic's API.
      </div>
    </div>
  );
}

// ── AI Chat panel ──────────────────────────────────────────────────────────────
function AIAssistant({ inventory, customers, sales }) {
  const [apiKey] = useState(() => localStorage.getItem("distohub_api_key") || "");
  const [savedKey, setSavedKey] = useState(apiKey);
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hello! I'm your wholesale distribution AI. Ask me anything — inventory alerts, customer insights, sales trends, reorder suggestions, or anything else." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSaveKey = (key) => {
    localStorage.setItem("distohub_api_key", key);
    setSavedKey(key);
  };

  if (!savedKey) return <APIKeyGate onSave={handleSaveKey} />;

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setLoading(true);

    const systemPrompt = `You are an expert wholesale/distribution business assistant. You have live access to the following data:

INVENTORY (${inventory.length} products):
${inventory.map((i) => `- ${i.sku} | ${i.name} | Qty: ${i.qty} (reorder at ${i.reorder}) | Price: $${i.price} | Cost: $${i.cost}`).join("\n")}

CUSTOMERS (${customers.length}):
${customers.map((c) => `- ${c.name} | Tier: ${c.tier} | Balance: $${c.balance} | Credit: $${c.credit} | Orders: ${c.orders}`).join("\n")}

RECENT SALES (${sales.length} orders):
${sales.map((s) => `- #${s.id} | ${s.date} | ${s.customer} | $${s.total} | ${s.status}`).join("\n")}

Low stock items: ${inventory.filter((i) => i.qty <= i.reorder).map((i) => i.name).join(", ") || "None"}
Total revenue this period: $${sales.reduce((a, s) => a + s.total, 0)}
Outstanding invoices: $${sales.filter((s) => s.status !== "Paid").reduce((a, s) => a + s.total, 0)}

Answer the user's question concisely and helpfully. Use bullet points where appropriate. Be specific with numbers from the data.`;

    const history = messages.slice(1).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": savedKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: [...history, { role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const reply = data.content?.[0]?.text || "Sorry, I couldn't process that.";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", text: `Error: ${err.message}` }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 0 }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "80%", padding: "12px 16px",
              borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: m.role === "user" ? C.accent : C.card, color: C.text, fontSize: 14, lineHeight: 1.6,
              border: m.role === "assistant" ? `1px solid ${C.border}` : "none", whiteSpace: "pre-wrap"
            }}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex" }}>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "16px 16px 16px 4px", padding: "12px 16px" }}>
              <span style={{ color: C.muted, fontSize: 14 }}>Thinking…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ padding: "16px 20px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 10 }}>
        <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about inventory, customers, sales…" style={{ flex: 1 }} />
        <Btn onClick={send} disabled={loading || !input.trim()}>Send</Btn>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
function Dashboard({ inventory, customers, sales }) {
  const revenue = sales.reduce((a, s) => a + s.total, 0);
  const outstanding = sales.filter((s) => s.status !== "Paid").reduce((a, s) => a + s.total, 0);
  const lowStock = inventory.filter((i) => i.qty <= i.reorder);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <StatCard label="Revenue (Period)" value={fmt(revenue)} sub={`${sales.length} orders`} color={C.green} />
        <StatCard label="Outstanding" value={fmt(outstanding)} sub="unpaid invoices" color={C.amber} />
        <StatCard label="Products" value={inventory.length} sub={`${lowStock.length} low stock`} color={lowStock.length ? C.red : C.text} />
        <StatCard label="Customers" value={customers.length} sub="active accounts" />
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ flex: 2, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>Recent Orders</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>{["Order", "Date", "Customer", "Total", "Status"].map((h) => <th key={h} style={{ textAlign: "left", padding: "6px 10px", fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "10px", fontSize: 13, color: C.accent, fontFamily: "'DM Mono', monospace" }}>#{s.id}</td>
                  <td style={{ padding: "10px", fontSize: 13, color: C.muted }}>{s.date}</td>
                  <td style={{ padding: "10px", fontSize: 14, color: C.text }}>{s.customer}</td>
                  <td style={{ padding: "10px", fontSize: 14, color: C.text, fontFamily: "'DM Mono', monospace" }}>{fmt(s.total)}</td>
                  <td style={{ padding: "10px" }}><Badge label={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>⚠ Low Stock Alerts</div>
          {lowStock.length === 0
            ? <div style={{ color: C.muted, fontSize: 14 }}>All items sufficiently stocked.</div>
            : lowStock.map((i) => (
              <div key={i.id} style={{ padding: "12px 0", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, color: C.text, fontWeight: 600 }}>{i.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{i.sku}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: C.red, fontFamily: "'DM Mono', monospace" }}>{i.qty}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>min {i.reorder}</div>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

// ── POS ────────────────────────────────────────────────────────────────────────
function POS({ inventory, setInventory, customers, sales, setSales }) {
  const [cart, setCart] = useState([]);
  const [custId, setCustId] = useState("");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);

  const filtered = inventory.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase()));
  const total = cart.reduce((a, c) => a + c.qty * c.price, 0);

  const addToCart = (item) => setCart((c) => {
    const ex = c.find((x) => x.sku === item.sku);
    if (ex) return c.map((x) => x.sku === item.sku ? { ...x, qty: x.qty + 1 } : x);
    return [...c, { ...item, qty: 1 }];
  });

  const updateQty = (sku, qty) => {
    if (qty <= 0) { setCart((c) => c.filter((x) => x.sku !== sku)); return; }
    setCart((c) => c.map((x) => x.sku === sku ? { ...x, qty } : x));
  };

  const placeOrder = () => {
    if (!cart.length || !custId) return;
    const cust = customers.find((c) => c.id === parseInt(custId));
    const order = { id: 1000 + sales.length + 1, date: new Date().toISOString().slice(0, 10), customer: cust.name, customerId: cust.id, items: cart.map((c) => ({ sku: c.sku, name: c.name, qty: c.qty, price: c.price })), total, status: "Invoiced" };
    setSales((s) => [order, ...s]);
    setInventory((inv) => inv.map((i) => { const ci = cart.find((c) => c.sku === i.sku); return ci ? { ...i, qty: i.qty - ci.qty } : i; }));
    setCart([]); setCustId(""); setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ display: "flex", gap: 20, height: "calc(100vh - 120px)" }}>
      <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 16 }}>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name or SKU…" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12, overflowY: "auto" }}>
          {filtered.map((item) => (
            <div key={item.id} onClick={() => addToCart(item)}
              style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, cursor: "pointer", transition: "border-color .2s" }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = C.accent}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = C.border}>
              <div style={{ fontSize: 11, color: C.muted, fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>{item.sku}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 8 }}>{item.name}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: C.accent, fontFamily: "'DM Mono', monospace" }}>{fmt(item.price)}</span>
                <Badge label={item.qty <= item.reorder ? "Low" : "OK"} />
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Stock: {item.qty}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5 }}>Order Cart</div>
        <select value={custId} onChange={(e) => setCustId(e.target.value)} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: custId ? C.text : C.muted, fontSize: 14, fontFamily: "inherit" }}>
          <option value="">— Select Customer —</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {cart.length === 0
            ? <div style={{ color: C.muted, fontSize: 14, textAlign: "center", marginTop: 40 }}>Click products to add</div>
            : cart.map((item) => (
              <div key={item.sku} style={{ borderBottom: `1px solid ${C.border}`, padding: "12px 0" }}>
                <div style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>{item.name}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Btn onClick={() => updateQty(item.sku, item.qty - 1)} variant="ghost" style={{ padding: "4px 10px" }}>−</Btn>
                    <span style={{ color: C.text, fontFamily: "'DM Mono', monospace", minWidth: 24, textAlign: "center" }}>{item.qty}</span>
                    <Btn onClick={() => updateQty(item.sku, item.qty + 1)} variant="ghost" style={{ padding: "4px 10px" }}>+</Btn>
                  </div>
                  <span style={{ color: C.accent, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fmt(item.qty * item.price)}</span>
                </div>
              </div>
            ))
          }
        </div>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ color: C.muted }}>Total</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: C.text, fontFamily: "'DM Mono', monospace" }}>{fmt(total)}</span>
          </div>
          <Btn onClick={placeOrder} disabled={!cart.length || !custId} style={{ width: "100%", padding: "13px" }}>
            {saved ? "✓ Order Placed!" : "Place Order"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

// ── Inventory ──────────────────────────────────────────────────────────────────
function Inventory({ inventory, setInventory }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [adding, setAdding] = useState(false);

  const startEdit = (item) => { setEditing(item.id); setForm({ ...item }); };
  const save = () => {
    setInventory((inv) => inv.map((i) => i.id === editing ? { ...form, qty: +form.qty, reorder: +form.reorder, cost: +form.cost, price: +form.price } : i));
    setEditing(null);
  };
  const addNew = () => {
    setInventory((inv) => [...inv, { ...form, id: Date.now(), qty: +form.qty || 0, reorder: +form.reorder || 0, cost: +form.cost || 0, price: +form.price || 0 }]);
    setAdding(false); setForm({});
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Btn onClick={() => { setAdding(true); setForm({}); }}>+ Add Product</Btn>
      </div>
      {adding && (
        <div style={{ background: C.card, border: `1px solid ${C.accent}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.accent, marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 }}>New Product</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            {["sku", "name", "category", "supplier", "qty", "reorder", "cost", "price"].map((f) => (
              <Input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1)} value={form[f] || ""} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={addNew} variant="success">Save Product</Btn>
            <Btn onClick={() => setAdding(false)} variant="ghost">Cancel</Btn>
          </div>
        </div>
      )}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.surface }}>
              {["SKU", "Product", "Category", "Stock", "Reorder At", "Cost", "Price", "Margin", "Status", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                {editing === item.id ? (
                  <>
                    <td colSpan={9} style={{ padding: "12px 14px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: 8 }}>
                        {["sku", "name", "category", "qty", "reorder", "cost", "price", "supplier"].map((f) => (
                          <Input key={f} value={form[f] || ""} onChange={(e) => setForm({ ...form, [f]: e.target.value })} style={{ fontSize: 12, padding: "6px 10px" }} />
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                      <Btn onClick={save} variant="success" style={{ marginRight: 6, fontSize: 12, padding: "6px 12px" }}>Save</Btn>
                      <Btn onClick={() => setEditing(null)} variant="ghost" style={{ fontSize: 12, padding: "6px 12px" }}>Cancel</Btn>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{item.sku}</td>
                    <td style={{ padding: "12px 14px" }}><div style={{ fontSize: 14, color: C.text, fontWeight: 600 }}>{item.name}</div><div style={{ fontSize: 11, color: C.muted }}>{item.supplier}</div></td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{item.category}</td>
                    <td style={{ padding: "12px 14px", fontSize: 15, fontWeight: 800, color: item.qty <= item.reorder ? C.red : C.text, fontFamily: "'DM Mono', monospace" }}>{item.qty}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{item.reorder}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{fmt(item.cost)}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.text, fontFamily: "'DM Mono', monospace" }}>{fmt(item.price)}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.green, fontFamily: "'DM Mono', monospace" }}>{(((item.price - item.cost) / item.price) * 100).toFixed(0)}%</td>
                    <td style={{ padding: "12px 14px" }}><Badge label={item.qty <= item.reorder ? "Low" : "OK"} /></td>
                    <td style={{ padding: "12px 14px" }}><Btn onClick={() => startEdit(item)} variant="ghost" style={{ fontSize: 12, padding: "6px 12px" }}>Edit</Btn></td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── CRM ───────────────────────────────────────────────────────────────────────
function CRM({ customers, sales }) {
  const [selected, setSelected] = useState(null);
  const cust = selected ? customers.find((c) => c.id === selected) : null;
  const custSales = cust ? sales.filter((s) => s.customerId === cust.id) : [];

  return (
    <div style={{ display: "flex", gap: 20, height: "calc(100vh - 120px)" }}>
      <div style={{ flex: 1, overflowY: "auto" }}>
        {customers.map((c) => (
          <div key={c.id} onClick={() => setSelected(c.id)}
            style={{ background: selected === c.id ? C.accentSoft : C.card, border: `1px solid ${selected === c.id ? C.accent : C.border}`, borderRadius: 10, padding: 16, marginBottom: 10, cursor: "pointer", transition: "all .2s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{c.name}</div>
              <Badge label={c.tier} />
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>{c.email}</div>
            <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
              <div><div style={{ fontSize: 11, color: C.muted }}>Balance</div><div style={{ fontSize: 14, color: c.balance > c.credit * 0.8 ? C.red : C.text, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fmt(c.balance)}</div></div>
              <div><div style={{ fontSize: 11, color: C.muted }}>Orders</div><div style={{ fontSize: 14, color: C.text, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{c.orders}</div></div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ flex: 2, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, overflowY: "auto" }}>
        {!cust ? (
          <div style={{ color: C.muted, fontSize: 15, textAlign: "center", marginTop: 60 }}>Select a customer to view details</div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>{cust.name}</div>
                <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Customer since {cust.since}</div>
              </div>
              <Badge label={cust.tier} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {[["Email", cust.email], ["Phone", cust.phone], ["Credit Limit", fmt(cust.credit)], ["Current Balance", fmt(cust.balance)], ["Total Orders", cust.orders], ["Credit Used", `${((cust.balance / cust.credit) * 100).toFixed(0)}%`]].map(([l, v]) => (
                <div key={l} style={{ background: C.surface, borderRadius: 8, padding: "12px 16px" }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{l}</div>
                  <div style={{ fontSize: 14, color: C.text, fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 14 }}>Order History</div>
              {custSales.length === 0
                ? <div style={{ color: C.muted, fontSize: 14 }}>No orders in current period.</div>
                : custSales.map((s) => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div>
                      <span style={{ color: C.accent, fontFamily: "'DM Mono', monospace", fontSize: 13 }}>#{s.id}</span>
                      <span style={{ color: C.muted, fontSize: 13, marginLeft: 12 }}>{s.date}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ color: C.text, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fmt(s.total)}</span>
                      <Badge label={s.status} />
                    </div>
                  </div>
                ))
              }
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Reports ───────────────────────────────────────────────────────────────────
function Reports({ inventory, customers, sales }) {
  const revenue = sales.reduce((a, s) => a + s.total, 0);
  const paid = sales.filter((s) => s.status === "Paid").reduce((a, s) => a + s.total, 0);
  const outstanding = revenue - paid;

  const topItems = {};
  sales.forEach((s) => s.items.forEach((i) => { topItems[i.name] = (topItems[i.name] || 0) + i.qty * i.price; }));
  const topSorted = Object.entries(topItems).sort((a, b) => b[1] - a[1]);
  const topCusts = customers.map((c) => ({ ...c, rev: sales.filter((s) => s.customerId === c.id).reduce((a, s) => a + s.total, 0) })).sort((a, b) => b.rev - a.rev);
  const maxRev = Math.max(...topSorted.map((x) => x[1]), 1);
  const maxCust = Math.max(...topCusts.map((x) => x.rev), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <StatCard label="Total Revenue" value={fmt(revenue)} sub="this period" color={C.green} />
        <StatCard label="Collected" value={fmt(paid)} sub="paid orders" color={C.green} />
        <StatCard label="Outstanding" value={fmt(outstanding)} sub="awaiting payment" color={C.amber} />
        <StatCard label="Avg Order" value={fmt(revenue / (sales.length || 1))} sub={`over ${sales.length} orders`} />
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>Top Products by Revenue</div>
          {topSorted.map(([name, rev]) => (
            <div key={name} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: C.text }}>{name}</span>
                <span style={{ fontSize: 13, color: C.accent, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fmt(rev)}</span>
              </div>
              <div style={{ height: 6, background: C.surface, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${(rev / maxRev) * 100}%`, background: C.accent, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>Top Customers by Revenue</div>
          {topCusts.map((c) => (
            <div key={c.id} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 13, color: C.text }}>{c.name}</span><Badge label={c.tier} /></div>
                <span style={{ fontSize: 13, color: C.green, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fmt(c.rev)}</span>
              </div>
              <div style={{ height: 6, background: C.surface, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${(c.rev / maxCust) * 100}%`, background: C.green, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>Inventory Value</div>
          {inventory.map((i) => (
            <div key={i.id} style={{ borderBottom: `1px solid ${C.border}`, padding: "10px 0" }}>
              <div style={{ fontSize: 13, color: C.text, fontWeight: 600, marginBottom: 4 }}>{i.name}</div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: C.muted }}>Cost: <span style={{ color: C.text, fontFamily: "'DM Mono', monospace" }}>{fmt(i.qty * i.cost)}</span></span>
                <span style={{ fontSize: 12, color: C.muted }}>Sell: <span style={{ color: C.green, fontFamily: "'DM Mono', monospace" }}>{fmt(i.qty * i.price)}</span></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "pos", label: "Sales / POS", icon: "⊕" },
  { id: "inventory", label: "Inventory", icon: "⊞" },
  { id: "crm", label: "Customers", icon: "◎" },
  { id: "reports", label: "Reports", icon: "◈" },
  { id: "ai", label: "AI Assistant", icon: "✦" },
];

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [inventory, setInventory] = useState(seedInventory);
  const [customers] = useState(seedCustomers);
  const [sales, setSales] = useState(seedSales);

  return (
    <div style={{ display: "flex", height: "100vh", background: C.bg, fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: C.text, overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "28px 20px 20px" }}>
          <div style={{ fontSize: 11, color: C.accent, textTransform: "uppercase", letterSpacing: 3, fontWeight: 700, marginBottom: 4 }}>WholeSale</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: C.text, letterSpacing: -0.5 }}>DistroHub</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Distribution Suite</div>
        </div>
        <nav style={{ flex: 1, padding: "8px 12px" }}>
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 12px", borderRadius: 8, marginBottom: 2,
              background: tab === n.id ? C.accentSoft : "transparent",
              color: tab === n.id ? C.accent : C.muted,
              border: tab === n.id ? `1px solid ${C.accent}33` : "1px solid transparent",
              fontSize: 14, fontWeight: tab === n.id ? 700 : 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "all .15s"
            }}>
              <span style={{ fontSize: 16 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
          {inventory.filter((i) => i.qty <= i.reorder).length > 0 && (
            <div style={{ color: C.red, fontWeight: 600, marginBottom: 4 }}>⚠ {inventory.filter((i) => i.qty <= i.reorder).length} low stock items</div>
          )}
          {sales.filter((s) => s.status !== "Paid").length} pending invoices
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "20px 28px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>{NAV.find((n) => n.id === tab)?.label}</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 16px", fontSize: 13, color: C.muted }}>
            {inventory.length} products · {customers.length} customers · {sales.length} orders
          </div>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: tab === "ai" ? 0 : 28 }}>
          {tab === "dashboard" && <Dashboard inventory={inventory} customers={customers} sales={sales} />}
          {tab === "pos" && <POS inventory={inventory} setInventory={setInventory} customers={customers} sales={sales} setSales={setSales} />}
          {tab === "inventory" && <Inventory inventory={inventory} setInventory={setInventory} />}
          {tab === "crm" && <CRM customers={customers} sales={sales} />}
          {tab === "reports" && <Reports inventory={inventory} customers={customers} sales={sales} />}
          {tab === "ai" && <AIAssistant inventory={inventory} customers={customers} sales={sales} />}
        </div>
      </div>
    </div>
  );
}
