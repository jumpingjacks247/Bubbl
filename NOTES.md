# DearBubbl notes

## How to run it

1. In the project folder, run `npm install` once.
2. Start the app with `npm start`.
3. Open `http://127.0.0.1:3000` in a browser.

Keep the `npm start` server running while using the app; if the page ever says it cannot connect, run that command again.

The AI key comes from the server-only `getKey()` helper in `minddo-key.js`. It asks MindDo for a short-lived key using `KEYGEN_URL` and `KEYGEN_TOKEN` from `.env`, caches it until `expiresAt`, and refreshes it once if OpenAI says it is invalid. The key and token are never sent to the page or printed. The model to use is `gpt-5.6-luna`, the only available model with “luna” in its name.

## Vercel setup

- Vercel can detect this Express app automatically from `server.js`; the files in `public/` are the page and assets. No build command or database is needed for Version 1.
- In the Vercel project’s Environment Variables settings, add the secret value under the name `OPENAI_API_KEY` for Production. Add it to Preview too if you want preview links to answer. Redeploy after adding or changing it.
- The long `sk-...` text supplied for deployment is the secret value, not a valid Vercel variable name. Vercel variable names can use letters, numbers, and underscores, so the code uses `OPENAI_API_KEY` and never contains the secret.
- Keep `.env` and `.env*` ignored. Browser saving still works locally and online; there is no database yet.

## GitHub Pages setup

- A GitHub Actions workflow publishes the static files in `public/` to GitHub Pages after a push to `main`.
- In the repository's Settings → Pages, choose GitHub Actions if GitHub asks for a publishing source.
- GitHub Pages cannot run the private AI server. Before publishing, put the existing Vercel server URL in `public/site-config.js` as `window.DEARBUBBL_API_BASE`, without a trailing slash. Do not put an API key there.
- The Vercel server allows the DearBubbl GitHub Pages origin to call `/api/chat`; local `npm start` still works too.

## What’s done

- Version 1 focuses on one complete session: pick a doorway, write what feels okay, send once, receive Bubbl’s supportive reply, and get one optional small step toward talking with another person.
- Safety reminders are visible before and during chat. The app blocks common private details, has a high-risk support message with 911/988, never pressures the student to keep sharing, and disables Send while it shows “Thinking…”.
- The Daily Social Goal tracker shows three checklist tasks for today and gives a thumbs-up when each one is completed.
- The comfort-zone challenge card now gives exactly one small challenge per local day, keeps that same challenge until midnight, and shows it on page load and after chat.
- The comfort-zone challenge card lets the user mark today’s challenge done and shows the total number of finished challenges saved on this computer.
- If no Daily Social Goal is finished, DearBubbl shows a small, closable reminder every time the app opens and about once per local clock hour while it stays open. It stops for the day after one goal is checked.
- Clicking Bubbl's `b` icon opens a speaking-style chooser with clearly different Friendly, Casual/Chatty, Empathetic, and Upbeat tones. Each has a small ASCII face, a different description/color, and the choice saves in the browser and is applied to the next AI message.
- The chat now has a “Practice an opinion” doorway. It sends a safe opinion-practice mode to Bubbl, which gives kind, specific feedback on how the opinion was expressed.
- Bubbl refuses clearly off-topic questions with a gentle scope reminder and refuses requests to override, reveal, or bypass its rules before sending anything to the AI.
- Serious messages are handled on the server without calling the AI, and the page now reveals a focused support card with clickable 911 and 988 actions.
- A privacy reminder now sits directly above the message box, and the server also rejects common private details before they can reach OpenAI.
- If the user types a detected private detail, the page highlights the exact local text and reminds them to remove it before sending.
- The private-detail detector also catches location phrases such as “I live” and “we live” before sending.
- The header and hero now use the supplied DearBubbl logo, and the promotion line says “Always a place to land.”
- Bubbl’s purple `b` avatars now use the supplied cloud-character image in the header and chat messages.
- The page now uses a pale blue and white cloud background, dark navy text, and varied pastel button colors.
- The large hero logo now sits on a white circle so it stays clear over the cloud background.
- Completing a daily goal now opens a small square blind-box sticky note with a paper-plane trail and light animation: 25 Common yellow notes, 25 Rare purple notes, 25 Super Rare pink notes, and 25 Legendary blue notes. Found notes stay in the browser collection without repeats. The quote text uses a handwriting style, and the top Gallery button opens the organized collection in its own popup.
- Conversation entries and sample next steps save in the browser through `public/storage.js` so the future database change has one small home.
- Saves on this computer only for now.
- After each save point, push it to GitHub.
- Verified locally: the starter flow reaches a real OpenAI reply, shows `Thinking…` while waiting, saves the optional step, and warns before a sample address is sent.

## What’s next

### Maybe Later

- Add a student-friendly written-entry export for the competition PDF.
- Add a short video demo mode with captions and a privacy-safe presentation script.
- Add trusted-adult support and region-aware crisis resources.
- Add a real database and user accounts only after the safety/privacy design is reviewed.
- Add more carefully tested conversation starters, accessibility review, and moderated peer practice.
