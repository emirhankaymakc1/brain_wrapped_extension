# 🧠 Browser History Intelligence AI

> **Spotify Wrapped for Your Brain**

A Chrome extension that analyzes your browser history using AI and turns it into beautiful, shareable insights — personality types, curiosity scores, learning patterns, and a full "Brain Wrapped" experience.

100% private. No backend. No database. No tracking. Everything runs locally on your device — only a compressed, anonymized summary is sent to your own Gemini API key.

---

## ✨ Features

- **📊 Deep Browsing Analysis** — Analyzes your last 7, 30, or 90 days of Chrome history
- **🤖 AI-Powered Personality** — Gemini generates your "Digital Personality Type" (The Builder, The Explorer, The Hacker, The Night Owl, and more)
- **📈 Brain Scores** — Curiosity, Focus, Night Owl, Explorer, Knowledge Diversity, Productivity, and Learning scores
- **⚡ Technology Radar** — Automatically detects technologies and frameworks you're learning (React, Python, Docker, AI/ML, and 25+ more)
- **🎯 Smart Categorization** — Classifies your browsing into Programming, AI, Education, Entertainment, Finance, and more
- **💬 Chat With Your Brain** — Ask natural-language questions about your own browsing habits
- **🎨 Brain Wrapped** — A Spotify Wrapped-style, fullscreen, swipeable slideshow of your digital personality — exportable as PNG and shareable to LinkedIn/X
- **🌍 8 Languages** — English, Türkçe, Deutsch, Português, Русский, العربية, Français, Español — auto-detected from your browser
- **🔒 Privacy-First** — No servers, no databases, no analytics. Your history never leaves your device.

---

## 🖼️ Preview

| Popup | Brain Report | Brain Wrapped |
|---|---|---|
| Quick analysis launcher | Scores, categories, tech radar, AI chat | Fullscreen shareable slides |

---

## 🛠️ Tech Stack

- **Chrome Extension** — Manifest V3
- **React 18** + **TypeScript**
- **Vite** — build tooling
- **Tailwind CSS** — styling
- **Framer Motion** — animations
- **Lucide Icons**
- **html-to-image** — PNG export for Wrapped cards
- **Chrome History API** + **Chrome Storage API**
- **Google Gemini API** — AI analysis (2.5 Flash / 2.5 Flash Lite)

No backend. No database. Everything runs in the browser.

---

## 🚀 Installation

### From Source

1. Clone this repository
   ```bash
   git clone https://github.com/<your-username>/brain_wrapped_extension.git
   cd brain_wrapped_extension
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Build the extension
   ```bash
   npm run build
   ```

4. Load into Chrome
   - Open `chrome://extensions`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked**
   - Select the `dist` folder

5. Add your Gemini API key
   - Click the extension icon → **Settings**
   - Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Paste it, test the connection, and save

### From Release ZIP

1. Download the latest release ZIP from the [Releases](../../releases) page
2. Unzip it
3. Load the unzipped folder via `chrome://extensions` → **Load unpacked**

---

## 📁 Project Structure

```
src/
├── components/      # Reusable UI components (chat, cards, loading screen)
├── pages/           # Results, Wrapped, and Settings pages
├── hooks/           # useAnalysis, useLocale
├── services/        # History collection + Gemini API integration
├── storage/         # chrome.storage.local wrapper
├── i18n/            # Translations for 8 languages
├── prompts/         # AI prompt templates
├── types/           # Shared TypeScript types
├── utils/           # Formatting & helper functions
├── popup/           # Extension popup entry
├── options/         # Options page entry
└── background/      # Service worker
```

---

## 🔐 Privacy

- Your browsing history **never leaves your device**.
- Only a compressed, anonymized statistical summary is sent directly to Gemini using **your own API key**.
- No Anthropic/Google/third-party servers are involved beyond the direct Gemini API call.
- No analytics, no tracking, no telemetry.

---

## 📝 License

MIT — feel free to fork, modify, and use.

---

## 👤 Author

Built by **Emirhan Kaymakçıoğlu**

🔗 Follow me on [LinkedIn](https://www.linkedin.com/in/emirhankaymakc1/) for more builds like this.

🌐 [turquartz.com](https://turquartz.com)

---

<p align="center">
  <em>If you found this useful, consider giving it a ⭐ — and let me know what your Brain Wrapped looks like.</em>
</p>
