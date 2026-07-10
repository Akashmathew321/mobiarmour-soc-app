# 🛡️ SentinelForge AI - Premium Security Desktop & Web Hub

[![CI Build](https://github.com/Akashmathew321/mobiarmour-soc-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Akashmathew321/mobiarmour-soc-app/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

**MobiArmour SOC** is a comprehensive, premium security monitoring and interactive threat education hub. Originally designed to run as a high-fidelity desktop experience via Electron, it features a dual-mode engine: a client-side static sandbox simulation and a real-time active analytical Node.js backend. 

Inspired by professional Security Operations Center (SOC) dashboards, MobiArmour combines machine-learning-informed heuristic rule engines, local DNS/TLS resolution APIs, interactive simulators, and credential monitoring logs in a unified, premium visual interface.

---

## 🚀 Key Security Modules

MobiArmour features eight focused security modules accessible from the sidebar navigation:

1. **Security Center (Dashboard)**: Central dashboard displaying an animated security rating dial, active log timeline updates, and daily defense tips.
2. **Threat Scanner**: Secure link sandboxing to inspect URLs for phishing risk, Direct IP hosting, and executable/payload indicators. Integrates a drag-and-drop QR Code reader to safely decode physical QR targets.
3. **Wi-Fi Auditor**: Simulated network diagnostics utilizing a dynamic canvas radar sweep to detect ARP spoofing, DNS hijacking, and weak router encryption configurations.
4. **Breach Monitor**: Checks email exposures against a credential leak registry and analyzes public handles for OSINT footprints (exposing birth years, phone shapes, or reusable alias tokens).
5. **App Risk Center**: Sandbox audit manifest explorer to check high-risk system permission requests (SMS, fine location, contacts) on mobile app builds.
6. **OTP Shield & MFA Hub**: Dynamic Mock 2FA Token Authenticator rotating codes every 30 seconds alongside interactive SIM-Swap threat simulators.
7. **Scam Reporter Terminal**: Wizard tool to format structured cyber incident dossiers complying with security notification specs. Includes an input text analyzer scanning messages for pressure language, payment targets, and urgency keys.
8. **Cyber Academy**: Interactive learning portal with a Password Entropy & Crack Simulator alongside a Phishing Audit Challenge quiz module.

---

## 🛠️ Technology Stack

- **Frontend**: Standard HTML5 (Semantic Structure) & Javascript (ES6)
- **Styling**: Premium Vanilla CSS (Tailored glassmorphism, dark-mode gradients, keyframe micro-animations, and fluid transitions using curated HSL color parameters)
- **Runtime Environment**: Electron (for desktop packaging) or Node.js (v18+)
- **API Engine**: Local Native HTTP Server (`server.js`) handling JSON routers, TLS connection testing, DNS resolution, RDAP registry lookup, and local heuristics.
- **Testing**: Node.js Native Test Runner (`node --test`, `node:assert`)
- **CI/CD**: GitHub Actions

---

## 💻 Getting Started & Local Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18.0.0 or higher) installed.

### Installation
1. Clone this repository:
   ```bash
   git clone https://github.com/Akashmathew321/mobiarmour-soc-app.git
   cd mobiarmour-soc-app
   ```
2. Install npm dependencies (for Electron runtime):
   ```bash
   npm install
   ```

### Running Locally

#### Mode A: Interactive Desktop Application (Electron)
Launch the application inside its desktop window container:
```bash
npm start
```
This automatically boots up the background Node.js security server on port `3000` and displays the dashboard interface within the Electron wrapper.

#### Mode B: Independent Web Server (Browser Mode)
If you prefer to run it inside your native web browser:
1. Start the Node.js server directly:
   ```bash
   node src/server.js
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🧪 Running Automated Tests

MobiArmour SOC features automated API integration tests testing key endpoints (health, scam message scanner, OSINT checker). To run the test suite:

```bash
node --test
```
or 
```bash
npm test
```

---

## 🌐 Live Deployment Notes

### Frontend (Static Mode)
The frontend interface of MobiArmour operates perfectly in **Static Mode** when hosted on static web providers like **Vercel** or **Netlify**. In this mode, the client-side fallback engine handles risk assessment simulations, interactive scenarios, simulators, and quiz modules.
- **Deploy to Vercel**: Import the repository and set the root directory to `src/`.
- **Deploy to Netlify**: Point Netlify to the `src/` directory containing `index.html`.

### Full Application (Active API Mode)
To activate real-time DNS/TLS checks, RDAP queries, and OpenAI Response API integration:
- Deploy the project to **Render** or **Railway** as a Node.js web service.
- **Configuration**: Ensure the startup command is set to `node src/server.js` and specify `PORT` as an environment variable.
- Optional: Set the `OPENAI_API_KEY` environment variable to enable full AI Threat Advisor responses.

---

## 🖼️ User Interface Preview

*(Upload a screenshot or GIF of the MobiArmour dashboard to `docs/images/dashboard.png` and link it below!)*

![MobiArmour Dashboard Mockup](src/index.html)

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
