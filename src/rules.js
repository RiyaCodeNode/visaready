// Document rules for a Schengen short-stay (type C) visa applied for from the UK.
// "Commonly required" — consulates can ask for more. Always check the official page.

export const COUNTRIES = [
  { id: 'fr', name: 'France', url: 'https://france-visas.gouv.fr/en/web/france-visas/royaume-uni' },
  { id: 'de', name: 'Germany', url: 'https://uk.diplo.de' },
  { id: 'it', name: 'Italy', url: 'https://vistoperitalia.esteri.it' },
  { id: 'es', name: 'Spain', url: 'https://www.exteriores.gob.es/Consulados/londres' },
  { id: 'nl', name: 'Netherlands', url: 'https://www.netherlandsworldwide.nl/visa-the-netherlands' },
  { id: 'ch', name: 'Switzerland', url: 'https://www.schweiz-vereinigteskoenigreich.eda.admin.ch/dam/en/eda-cms/xLDLSy1Kvg7o/uk-tourist-visa_EN.pdf' },
  { id: 'other', name: 'Another Schengen country', url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en' },
]

export const PROFILES = [
  { id: 'employed', label: 'Employed' },
  { id: 'self', label: 'Self-employed / company director' },
  { id: 'student', label: 'Student' },
  { id: 'retired', label: 'Retired' },
  { id: 'dependent', label: 'Not working (supported by spouse/family)' },
  { id: 'child', label: 'Child (under 18)' },
]

// Shared trip documents — one copy for the whole family
export function tripDocs(trip) {
  const docs = [
    { id: 'flights', title: 'Return travel booking', detail: 'Flight, Eurostar or ferry reservation showing everyone’s names, in and out of the Schengen area. Check how many copies your visa centre wants — often one per applicant.' },
    { id: 'hotels', title: 'Accommodation for every night', detail: 'Hotel / Airbnb confirmations covering all nights, or an invitation letter from your host.' },
    { id: 'itinerary', title: 'Day-by-day itinerary', detail: 'A short plan of where you will be each day. It also proves why you chose this main country.' },
    { id: 'cover', title: 'Cover letter', detail: 'Purpose of the trip, dates, who is travelling, who pays and confirmation that you will return to the UK.' },
  ]
  if (trip.payer === 'sponsor') {
    docs.push({ id: 'sponsor', title: 'Sponsor letter + sponsor’s finances', detail: 'Signed letter from the person paying, copy of their passport and UK status, and their last 3 months’ bank statements.' })
  }
  return docs
}

export function feeFor(person) {
  if (person.profile !== 'child') return '€90'
  const age = Number(person.age)
  if (age < 6) return 'Free'
  if (age < 12) return '€45'
  return '€90'
}

// Per-person documents
export function personDocs(person) {
  const docs = [
    { id: 'form', title: 'Application form, completed and signed', detail: person.profile === 'child' ? 'Signed by both parents / legal guardians.' : 'Filled in on the destination country’s online portal, printed and signed.' },
    { id: 'passport', title: 'Passport + copies', detail: 'Issued in the last 10 years, valid at least 3 months after you leave the Schengen area, with 2 blank pages. Copy the front and back pages for each applicant, and bring original current and previous passports in case the visa centre asks for more.' },
    { id: 'appointment', title: 'Appointment confirmation', detail: 'Each applicant needs their own booking at the visa centre (TLScontact, VFS or BLS). Print the confirmation.' },
    { id: 'photos', title: 'Passport photo', detail: 'Usually 35 × 45 mm on a light background and recent. Number and age of photos vary by country, and some visa centres take a digital photo at the appointment — follow your country’s checklist.' },
    { id: 'uk_status', title: 'Proof of UK residence (eVisa)', detail: 'Printout of your eVisa from your UKVI account plus a valid share code. Official UK checklists usually require it to be valid at least 1 month after you leave the Schengen area.' },
    { id: 'insurance', title: 'Travel medical insurance', detail: 'Minimum €30,000 cover, valid in all Schengen countries for the full trip.' },
    { id: 'fee', title: `Visa fee (${feeFor(person)}) + visa centre service fee`, detail: 'Paid at or before the appointment. The service fee is separate from the visa fee.' },
  ]

  const byProfile = {
    employed: [
      { id: 'emp_letter', title: 'Employer letter (recently dated)', detail: 'On company letterhead: your role, salary, start date, approved leave dates and confirmation you will return to work. Get it dated close to your appointment — some consulates only accept letters issued in the last 30 days.' },
      { id: 'payslips', title: 'Last 3 payslips', detail: 'Most recent three months.' },
      { id: 'bank', title: 'Last 3 months’ bank statements', detail: 'Stamped or downloaded statements showing salary credits and enough funds for the trip.' },
    ],
    self: [
      { id: 'company', title: 'Proof of self-employment', detail: 'Companies House certificate or HMRC self-employment registration.' },
      { id: 'tax', title: 'Latest tax return / SA302', detail: 'Most recent tax calculation and tax year overview.' },
      { id: 'bank', title: 'Last 3 months’ bank statements', detail: 'Personal and business accounts.' },
    ],
    student: [
      { id: 'enrol', title: 'University / college letter', detail: 'Confirms enrolment and that you are allowed leave for the trip dates.' },
      { id: 'bank', title: 'Last 3 months’ bank statements', detail: 'Yours, or your sponsor’s if someone else pays.' },
    ],
    retired: [
      { id: 'pension', title: 'Pension statements', detail: 'Recent statements showing regular pension income.' },
      { id: 'bank', title: 'Last 3 months’ bank statements', detail: 'Showing pension credits and enough funds for the trip.' },
    ],
    dependent: [
      { id: 'marriage', title: 'Marriage certificate', detail: 'Or other proof of relationship to the person supporting you (with translation if not in English).' },
      { id: 'dep_sponsor', title: 'Letter from the supporting family member', detail: 'Confirms they pay for the trip, plus copies of their passport, UK status, employer letter and bank statements.' },
    ],
    child: [
      { id: 'birth', title: 'Full birth certificate', detail: 'Showing both parents’ names (with translation if not in English).' },
      { id: 'parents_ids', title: 'Copies of both parents’ passports and UK status', detail: 'Photo pages and eVisa printouts for both parents.' },
      { id: 'parents_money', title: 'Copies of parents’ payslips and bank statements', detail: 'The child’s folder needs its own printed copies of the paying parent’s last 3 payslips and bank statements — the same papers as in the parent’s folder.' },
      { id: 'school', title: 'School letter', detail: 'Confirms the child is enrolled. Often requested — useful to bring.' },
    ],
  }

  docs.push(...(byProfile[person.profile] || []))

  if (person.profile === 'child' && person.withBothParents === 'no') {
    docs.push({ id: 'consent', title: 'Parental consent letter', detail: 'Signed by the parent(s) not travelling, with a copy of their passport. Some consulates want it notarised.' })
  }
  return docs
}

// ---- Date checks ----
const DAY = 86400000
export const addDays = (d, n) => new Date(d.getTime() + n * DAY)
export const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x }
export const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const parse = (s) => (s ? new Date(s + 'T00:00:00') : null)

export function tripTimeline(trip, today = new Date()) {
  const dep = parse(trip.departure)
  if (!dep) return null
  const earliest = addMonths(dep, -6)
  const latest = addDays(dep, -15)
  const recommended = addDays(dep, -42)
  const daysLeft = Math.ceil((latest - today) / DAY)
  let status = 'ok', message
  if (today < earliest) {
    message = `You can apply from ${fmt(earliest)} (6 months before departure).`
  } else if (daysLeft < 0) {
    status = 'bad'
    message = `Schengen rules normally need you to apply at least 15 days before travel (${fmt(latest)}), and that date has passed. Contact the visa centre about your options.`
  } else if (today > recommended) {
    status = 'warn'
    message = `Book your appointment now. Applications normally have to be lodged at least 15 days before travel (by ${fmt(latest)}, ${daysLeft} days away), and processing can take several weeks.`
  } else {
    message = `Aim to apply by ${fmt(recommended)} to leave time for processing${trip.country === 'fr' ? ' (France advises allowing at least 20 working days)' : ''}. Applications normally close 15 days before travel (${fmt(latest)}).`
  }
  return { earliest, latest, recommended, status, message }
}

export function personChecks(person, trip) {
  const ret = parse(trip.returnDate)
  const out = []
  if (!ret) return out
  const need = addMonths(ret, 3)
  const ukNeed = addMonths(ret, 1)
  const pp = parse(person.passportExpiry)
  if (pp) {
    out.push(pp >= need
      ? { status: 'ok', text: `Passport expiry check: valid until ${fmt(pp)}, at least 3 months after your return. Still check its issue date and blank pages.` }
      : { status: 'bad', text: `Passport expiry check: expires ${fmt(pp)}. It must normally be valid until at least ${fmt(need)} (3 months after you leave). Renew before applying.` })
  }
  const uk = parse(person.ukExpiry)
  if (uk) {
    if (uk < ukNeed) out.push({ status: 'bad', text: `UK status ends ${fmt(uk)}. Official UK checklists usually need it valid until at least ${fmt(ukNeed)} (1 month after you leave). Extend before applying or check with your consulate.` })
    else if (uk < need) out.push({ status: 'warn', text: `UK status valid until ${fmt(uk)}. That meets the usual 1-month rule, but some consulates ask for longer — check your country’s list.` })
    else out.push({ status: 'ok', text: `UK status valid until ${fmt(uk)} — comfortably beyond your return.` })
  }
  return out
}
