# StudyBuddy AI

**Your study partner, always by your side.**

**Live demo:** https://studybuddy-ai-sage-seven.vercel.app

> **Note:** AI features use Google's free Gemini tier, which has a small daily limit. If you see "Buddy is a bit busy", please try again later.

A full-stack, bilingual (English and Bangla) AI study companion. It makes notes, runs quizzes, and remembers the topics you struggle with, so revision is personalized.

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Quiz | Notes |
|---|---|
| ![Quiz](screenshots/quiz.png) | ![Notes](screenshots/notes.png) |

## Features

- **Ask Buddy**: chat with an AI tutor in English or Bangla, with three explanation levels (Simple, Standard, Detailed)
- **Notes Maker**: turn any topic into a summary, key points, and short revision notes
- **Quiz Mode**: multiple-choice quizzes with instant feedback and explanations
- **Weak Topic Tracker**: saves topics you miss in quizzes and reminds you to review them
- **Login**: Google sign-in or Guest mode (Guest progress is not saved)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS (deployed on Vercel) |
| Backend | Node.js, Express (deployed on Render) |
| Auth | Firebase Authentication |
| Database | Cloud Firestore (per-user security rules) |
| AI | Google Gemini API |

## How it works

The React app never touches the AI key. It calls a small Express server, which adds the key from a private environment variable and forwards the request to Gemini. The server uses a fast primary model (Gemini Flash-Lite) and automatically falls back to a second model if the first is busy or out of quota. Weak topics are stored per user in Firestore, and security rules let each user read and write only their own data.

## Run it locally

1. Clone the repo and install packages:

```bash
npm install
cd server
npm install
```

2. Create `.env` in the project root with your Firebase web config:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

3. Create `server/.env` with your Gemini key:

```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-3.5-flash
```

4. Start the backend (in `server/`):

```bash
node index.js
```

5. Start the frontend (in the project root):

```bash
npm run dev
```

Open http://localhost:5173

## Deployment

- Frontend: Vercel (set `VITE_API_URL` to the backend URL and the Firebase `VITE_...` variables)
- Backend: Render (set `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`)
- Firebase: add the Vercel domain under Authentication, Authorized domains

## Future ideas

- Voice questions and spoken answers
- Study streaks and progress charts

Built by Maria Ahmmad.