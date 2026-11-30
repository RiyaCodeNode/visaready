# VisaReady

A personalised Schengen visa document checklist for UK-resident families.
Add the trip and each traveller, get one checklist per person, tick everything off, and print an
appointment-ready summary.

Built for the HelloPM Build-a-thon. See [SPEC.md](SPEC.md) for the problem, the user journey and what's in scope.

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Push this folder to a GitHub repo, then in Vercel choose **Add New → Project**, import the repo and click
**Deploy**. Vercel detects Vite automatically (build: `npm run build`, output: `dist`).

## Analytics
Vercel Web Analytics is built in (`@vercel/analytics`). In the Vercel project, open the **Analytics** tab and
click **Enable**. Custom events tracked: `trip_started`, `checklist_created`, `item_checked`,
`traveller_ready`, `all_ready`, `summary_printed`, `feedback_clicked`.
(Custom events need a Vercel Pro plan; page views work on the free plan.)

## Feedback button
Paste a Google Form link into `FEEDBACK_URL` at the top of `src/App.jsx` to show a "Share feedback" link.

## Tech
React + Vite, no backend. Progress is saved in the browser's localStorage. Document rules live in `src/rules.js`.
