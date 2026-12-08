# Lario 2.0 — The Improved English Learning Experience

A modern, full-stack web prototype built for the **iOS Centre of Excellence Finalist Hackathon** demonstrating concrete solutions to three core usability and pedagogical gaps identified in the original Lario iOS app.

---

## Original Lario Problem → Proposed Improvement → Working Prototype

| # | Original Lario Problem | Proposed Improvement | Lario 2.0 Prototype |
|---|---|---|---|
| **1** | **Irrelevant & Inaccurate Feedback** — Marks incorrect sentences like *"I don't know what you are speaking and I am not interested to answer this question."* as *"No major changes needed"*. | Honest, structured analysis identifying grammar, preposition, vocabulary, and naturalness issues with a meaning-preserving **"Better Way to Say It"**. | **Smart Feedback** (`/api/analyze` + Gemini AI + Rule-Based Fallback) |
| **2** | **Lack of Structured Lessons** — Relies heavily on asking users to rephrase sentences without teaching underlying rules. | Concept-first curriculum with rule explanations, practical examples, common mistakes, and interactive MCQs with instant validation. | **Structured Lessons** (6 categories including *Subject-Verb Agreement* & *Prepositions*) |
| **3** | **Speech Recognition Problems** — Evaluates misheard transcripts directly without user review or error recovery. | Live transcription with audio replay, editable transcript review, retry controls, and graceful manual fallback. | **Speaking Practice** (Web Speech API + MediaRecorder + TTS) |

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, Lucide React
- **Backend:** Vercel-compatible Node.js Serverless Function (`api/analyze.js`)
- **AI Engine:** Google Gemini API (`gemini-2.0-flash`) with strict JSON schema validation and a transparent **Rule-Based Fallback** when `GEMINI_API_KEY` is not configured
- **Persistence:** Browser `localStorage` (real sessions, completed lessons, quiz accuracy, mistake categories, daily goal, and streak)

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for AI mode):**
   ```bash
   cp .env.example .env
   ```
   Add your `GEMINI_API_KEY` to `.env`. If omitted, Lario 2.0 automatically runs in **Rule-Based Fallback Mode** and clearly labels it in the UI.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite (e.g., `http://localhost:5173`). Both the React frontend and `/api/analyze` work out of the box.

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Deploying to GitHub & Vercel

1. **Create a GitHub repository** on [github.com](https://github.com/new) (e.g., `lario-2.0`).
2. **Push the code:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Lario 2.0 prototype"
   git branch -M main
   git remote add origin https://github.com/<your-username>/lario-2.0.git
   git push -u origin main
   ```
3. **Import into Vercel:**
   - Go to [vercel.com/new](https://vercel.com/new) and import your `lario-2.0` repository.
   - Framework Preset: **Vite** (auto-detected).
4. **Set Environment Variables in Vercel:**
   - Under **Settings → Environment Variables**, add `GEMINI_API_KEY` with your Gemini API key.
5. **Deploy:**
   - Click **Deploy**. Vercel builds the Vite app and deploys `api/analyze.js` as a serverless function.
6. **Test the public URL:**
   - Open the deployed `.vercel.app` URL, test **Speaking Practice → Smart Feedback → Structured Lessons → My Progress**, and verify that `/api/analyze` returns structured JSON.
