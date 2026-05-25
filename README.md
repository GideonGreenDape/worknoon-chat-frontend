

# Worknoon Core Ecosystem Ecosystem Assessment (Phase 1 - 3)

This repository contains the full multi-layered implementation blueprint for the **Worknoon Platform Workspace**. The project bridges an internal administration dashboard ecosystem with an external e-commerce storefront layout using secure background streaming communication loops.

---

## 🏗️ Core Architecture Overview

The ecosystem is built out across three distinct operational workspaces, each isolated to prevent layout cross-contamination while sharing real-time event hooks:

```
                          ┌──────────────────────────┐
                          │    Node.js API Server    │
                          │     (Port 5000)          │
                          └─────────────┬────────────┘
                                        │
                ┌───────────────────────┴───────────────────────┐
                ▼                                               ▼
  ┌───────────────────────────┐                   ┌───────────────────────────┐
  │   React Agent Dashboard   │                   │    WooCommerce Store      │
  │     (Port 5173)           │                   │     (LocalWP Instance)    │
  └───────────────────────────┘                   └─────────────┬─────────────┘
                                                                │
                                                                ▼
                                                  ┌───────────────────────────┐
                                                  │  Injected Chat Widget     │
                                                  │    (React via ESM)        │
                                                  └───────────────────────────┘

```

1. **Internal Agent Dashboard Framework (`React`)** – A multi-role interface (Agent, Merchant, Designer, Admin) tracking custom context sidebars and active message loops.
2. **Real-Time Orchestration Server (`Node.js + Socket.IO`)** – The backend broker handling authentication state validation, session persistence, and persistent messaging streams.
3. **Decoupled Storefront Integration Widget (`WordPress Plugin`)** – A standalone native WordPress plugin that intercepts live WooCommerce product structures and hydrates a floating client-facing communication window.

---

## 🛠️ Individual Repository Breakdowns & Setup

### 1. The React Agent Dashboard Framework

* **Location:** Primary Frontend Directory (`src/`)
* **Key Components Managed:** `App.jsx`, `ChatWorkspace.jsx`, `ChatArea.jsx`, `ContextSidebar.jsx`
* **Features Implemented:**
* Context-aware sidebar loading dynamic WooCommerce product pricing metadata and order statuses.
* Real-time animated CSS typing indicators triggered via socket feedback.
* Adaptive layout rails handling clean toggles across platform permission roles.



**Setup & Execution:**

```bash
# Navigate into frontend repository track
cd worknoon-dashboard-frontend

# Install structural layout dependencies
npm install

# Fire up local asset streaming development server
npm run dev

```

---

### 2. The Real-Time Orchestration Server

* **Location:** Central Backend API Pipeline
* **Key Frameworks:** Express, Socket.IO, CORS Engine
* **Features Implemented:**
* Secure endpoints handling token provisioning and user registration maps on port `5000`.
* Multi-room orchestration joining anonymous shoppers with authenticated customer specialists natively.



**Setup & Execution:**

```bash
# Navigate into back-end server track
cd worknoon-core-backend

# Install server packages
npm install

# Boot up live event tracking stream
npm start

```

---

### 3. The Standalone WooCommerce Plugin Repository

* **Location:** Git-decoupled repository (`worknoon-chat-widget`)
* **Key Codebase Anchor:** `worknoon-chat-widget.php`
* **Features Implemented:**
* Securely hooks into native WordPress `wp_footer` loops to mount the chat wrapper.
* Active PHP object scraper converting backend product fields (`is_product()`) into immutable JavaScript JSON props.
* Fully containerized so it can be cleanly deployed, updated, or toggled on any target WordPress core framework.



**Setup & Activation:**

1. Clone or copy the folder into your local WordPress instance plugins directory:
```bash
C:\Users\USER\Local Sites\woo-chat-test\app\public\wp-content\plugins\worknoon-chat-widget

```


2. Open your WordPress Admin Panel dashboard, click **Plugins**, and click **Activate** on the *Worknoon Live Chat Widget* module.
3. Ensure your local Vite server (`:5173`) is active to stream the internal component straight onto your e-commerce storefront pages.

---

## 🏆 Bonus Phase Requirements Met

Every explicit bonus benchmark highlighted in the assessment guidelines was successfully locked down:

* **Real-time Typing Statuses:** Built conditional tracking inside `ChatArea` hooked directly to active listener triggers (`typing_status_received`).
* **WooCommerce Context Matching:** Managed real-time data ingestion parsing out dynamic links, WordPress tags, fallback placeholder layouts, and order processing logs safely.
* **Multi-Role Visual Galleries:** Extended internal message windows to seamlessly read and present structural blueprint assets, variables, and specification matrices without structural breakdown.
* **Token Cache Continuity:** Handled local persistence structures inside the dashboard to preserve active authorization records across temporary browser reloads cleanly.

---

