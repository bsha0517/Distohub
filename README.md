# DistroHub — Wholesale Distribution Suite

A full-featured wholesale management app with Sales/POS, Inventory, CRM, Reports, and AI Assistant.

---

## 🚀 Deploy to Vercel in 3 Steps (free, no coding needed)

### Step 1 — Upload to GitHub
1. Go to **github.com** → sign up free if you don't have an account
2. Click **"New repository"** → name it `distohub` → click **"Create repository"**
3. Drag and drop the entire `distohub` folder contents into the GitHub page
4. Click **"Commit changes"**

### Step 2 — Deploy on Vercel
1. Go to **vercel.com** → sign up with your GitHub account
2. Click **"Add New Project"** → select your `distohub` repository
3. Click **"Deploy"** — Vercel auto-detects Vite and builds everything
4. In ~60 seconds you get a live URL like `https://distohub-abc123.vercel.app` 🎉

### Step 3 — Enable the AI Assistant
In Vercel dashboard → your project → **Settings → Environment Variables**, add:
```
Name:  VITE_ANTHROPIC_API_KEY
Value: sk-ant-api03-YOUR-KEY-HERE
```
Get your API key at **console.anthropic.com** (free to sign up).

Then go to **Deployments → Redeploy** and you're done!

---

## 💻 Run Locally (optional)
```bash
npm install
npm run dev
```
Open http://localhost:5173

---

## Features
- **Dashboard** — revenue, alerts, recent orders at a glance
- **Sales / POS** — click-to-add cart, place orders, auto-updates stock
- **Inventory** — full product management, low-stock alerts, margin tracking
- **Customers (CRM)** — tiers, credit limits, order history
- **Reports** — revenue breakdown, top products & customers, inventory value
- **AI Assistant** — powered by Claude, has full context of your live data
