# VisaReady — one-page spec

## Problem statement
A UK-resident family travelling on non-EU passports struggles to get every document right for a Schengen
visa appointment, because each family member (employed adult, dependent spouse, child, student) needs a
different set of documents and the rules are scattered across consulate, TLScontact/VFS and blog pages.
Today they piece it together from WhatsApp groups, blogs and ChatGPT, and keep track in their heads or a
notes app. VisaReady gives them one personalised checklist per family member that they can tick off, with
date checks, so they walk into the appointment with nothing missing.

## Target user (one)
Parent who organises the family trip, lives in the UK on a UK visa or ILR (eVisa), and holds a passport
that needs a Schengen visa (e.g. Indian). Applying for a short-stay (tourist / family visit) visa.

## The one journey
1. Land on the home page and click **Start my checklist**
2. **Trip**: pick the main destination country, enter departure and return dates, choose who pays
3. **Travellers**: add each person (name, profile, age, passport expiry, UK status expiry)
4. **Checklist**: see one checklist per person plus shared trip documents; tick items off; see date warnings
   (apply-by window, passport validity, UK status validity)
5. **Appointment-ready**: when everything is ticked, print or save the summary as a PDF to bring along

Progress is saved in the browser (no account, no login).

## Out of scope (v1)
- Accounts, login, cloud sync, sharing between devices
- Booking appointments or uploading documents
- Long-stay (national D) visas, business visas, EU-family-member route
- Country-by-country document differences (we link to the official page instead)
- AI features (rules-based, so no evals needed)

## Success metrics
- Activation: % of visitors who reach the checklist screen
- Engagement: items ticked per trip
- Completion: % of trips that reach 100% ("appointment-ready")
- Qualitative: testers say they found at least one document they would have missed

## Analytics events (Vercel Web Analytics)
`trip_started`, `checklist_created`, `item_checked`, `traveller_ready`, `all_ready`, `summary_printed`, `feedback_clicked`

## Risks
- Rules change or differ by consulate → clear disclaimer, link to the official page for the chosen country
- Users trust the list blindly → wording says "commonly required", not "guaranteed"
