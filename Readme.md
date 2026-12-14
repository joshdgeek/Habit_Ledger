# HabitLedger

A private, offline-first personal finance Progressive Web App (PWA) designed for fast manual expense logging, spending habit awareness, and full local data portability—wrapped in a clean **dark & violet** interface.

---

## ✨ Features

* **100% Private & Local-First:** All transaction records stay directly on your device (`localStorage`). No accounts, no external databases, and no tracking.
* **Offline-First PWA:** Powered by a Network-First Service Worker (`service-worker.js`) with automatic cache versioning and offline fallback support.
* **Installable on Mobile & Desktop:** Includes a Web App Manifest (`manifest.json`) and custom icons for native-feeling "Add to Home Screen" installation on iOS and Android.
* **Seamless Data Portability:** Export your full transaction history as a `.json` backup file and import it onto any other device anytime.
* **Quick Debit Logging & Filtering:** Log manual expenses with timestamps, categories/notes, and instant history filtering.
* **Curated Rotating Finance Banner:** Lightweight, non-intrusive banner slot supporting rotating finance video thumbnails or custom promotions with sequential rotation via `sessionStorage`.

---

## 🛠️ Tech Stack

* **Markup & Styling:** HTML5, Tailwind CSS (Dark Zinc & Violet theme)
* **Logic:** Vanilla JavaScript (ES6+)
* **Offline & PWA:** Service Worker API, Cache Storage API, Web App Manifest
* **Hosting:** GitHub Pages (static deployment)

---

## 🚀 Getting Started

### Run Locally
Because Service Workers require HTTP/HTTPS (and do not run over `file://`), serve the folder with any lightweight static server:

```bash
# Using VS Code Live Server, or via Node/Python:
npx serve .
# or
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Deploy on GitHub Pages
1. Push your repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** (`main` / `/root`).
4. Ensure all asset paths in `index.html`, `manifest.json`, and `service-worker.js` use relative paths (`./`) so the app works properly under a repository subpath (e.g., `https://<username>.github.io/HabitLedger/`).

---

## 📱 Installing the App

### iOS (iPhone / iPad)
1. Open the app URL in **Safari**.
2. Tap the **Share** button (square with an upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Confirm the app name and tap **Add**.

### Android
1. Open the app URL in **Chrome**.
2. Tap the **Install** banner if prompted, or open the **three-dot menu (`⋮`)**.
3. Tap **Install app** (or **Add to Home screen**) and confirm.

---

## 🔄 Backup & Device Transfer

Since HabitLedger stores data locally on each device:
1. **Export:** Tap **Export JSON** in the app to download a timestamped `.json` backup of your transactions.
2. **Transfer:** Send the `.json` file to your new device (via cloud storage, messaging, or USB).
3. **Import:** Open HabitLedger on the second device, tap **Import**, and select your `.json` file to restore your entries.

---

## ⚙️ Service Worker Cache Updates

Whenever you update core HTML, JS, or asset files:
1. Open `service-worker.js`.
2. Increment the `CACHE_NAME` constant (e.g., from `habitledger-v1` to `habitledger-v2`).
3. On the next visit, the `activate` listener automatically removes outdated caches and claims active clients.

---

## 📄 License

This project is open for personal use and customization. Feel free to fork and adapt it to your own budgeting workflow.