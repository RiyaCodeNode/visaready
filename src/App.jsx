import { useEffect, useMemo, useState } from 'react'
import { track } from '@vercel/analytics'
import {
  COUNTRIES, PROFILES, tripDocs, personDocs, tripTimeline, personChecks, fmt,
} from './rules'
import './App.css'

// Paste a Google Form link here to collect tester feedback (leave empty to hide the button)
const FEEDBACK_URL = 'https://forms.gle/AK3R6iYBdeQaW9uQ6'

const STORAGE_KEY = 'visaready:v1'
const emptyState = {
  step: 'home',
  trip: { country: '', departure: '', returnDate: '', payer: 'self' },
  people: [],
  checked: {},
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...emptyState, ...JSON.parse(raw) } : emptyState
  } catch {
    return emptyState
  }
}

// Each step gets its own URL so Vercel Web Analytics shows a funnel on the free plan
const PATHS = { home: '/', trip: '/trip', people: '/travellers', checklist: '/checklist' }
// Channel links like /go/whatsapp-group open the home page but keep their own address,
// so the free Vercel Analytics plan shows visits per channel in the Pages list
const isChannel = (path) => path.startsWith('/go/')
function stepFromPath(path, s) {
  if (isChannel(path)) return 'home'
  const step = Object.keys(PATHS).find((k) => PATHS[k] === path) || (path === '/ready' ? 'checklist' : null)
  if (!step) return s.step
  if (step === 'checklist' && !(s.people.length && s.trip.departure)) return s.trip.country ? 'people' : 'trip'
  if (step === 'people' && !s.trip.country) return 'trip'
  return step
}
function setPath(path) {
  if (window.location.pathname !== path) window.history.pushState({}, '', path)
}

const uid = () => Math.random().toString(36).slice(2, 9)
const newPerson = () => ({
  id: uid(), name: '', profile: 'employed', age: '', withBothParents: 'yes', passportExpiry: '', ukExpiry: '',
})

export default function App() {
  const [state, setState] = useState(() => {
    const s = load()
    return { ...s, step: stepFromPath(window.location.pathname, s) }
  })
  const { step, trip, people, checked } = state

  useEffect(() => {
    const path = window.location.pathname
    if (step === 'home' && isChannel(path)) return
    if (!(step === 'checklist' && path === '/ready')) setPath(PATHS[step])
  }, [step])

  useEffect(() => {
    const onPop = () => setState((s) => ({ ...s, step: stepFromPath(window.location.pathname, s) }))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* storage unavailable */ }
  }, [state])

  useEffect(() => { window.scrollTo(0, 0) }, [step])

  const set = (patch) => setState((s) => ({ ...s, ...patch }))
  const go = (s) => set({ step: s })

  const startOver = () => {
    if (window.confirm('Clear this trip and start again?')) setState({ ...emptyState, step: 'trip' })
  }

  return (
    <div className="app">
      <header className="topbar no-print">
        <button className="brand" onClick={() => go(people.length ? 'checklist' : 'home')}>
          <span className="brand-mark" aria-hidden>✓</span> VisaReady
        </button>
        {step !== 'home' && <Stepper step={step} />}
      </header>

      <main>
        {step === 'home' && (
          <Home
            hasTrip={people.length > 0}
            onStart={() => {
              // A returning visitor starting again gets a clean slate, after confirming
              if (people.length > 0) {
                if (!window.confirm('Start a new trip? This clears your saved checklist and ticks.')) return
                track('trip_started'); setState({ ...emptyState, step: 'trip' }); return
              }
              track('trip_started'); go('trip')
            }}
            onResume={() => go('checklist')}
          />
        )}
        {step === 'trip' && (
          <TripStep trip={trip} onChange={(t) => set({ trip: t })} onNext={() => go('people')} />
        )}
        {step === 'people' && (
          <PeopleStep
            people={people}
            onChange={(p) => set({ people: p })}
            onBack={() => go('trip')}
            onNext={() => { track('checklist_created', { travellers: people.length, country: trip.country }); go('checklist') }}
          />
        )}
        {step === 'checklist' && (
          <Checklist
            trip={trip}
            people={people}
            checked={checked}
            onToggle={(key) => set({ checked: { ...checked, [key]: !checked[key] } })}
            onEditTrip={() => go('trip')}
            onEditPeople={() => go('people')}
            onStartOver={startOver}
          />
        )}
      </main>

      <footer className="footer no-print">
        <p>
          VisaReady lists documents commonly required for a Schengen short-stay visa applied for from the UK.
          Consulates can ask for more — always check the official page for your country before your appointment.
          Your answers stay in this browser only.
        </p>
        {FEEDBACK_URL && (
          <a className="feedback-link" href={FEEDBACK_URL} target="_blank" rel="noreferrer" onClick={() => track('feedback_clicked')}>
            Share feedback
          </a>
        )}
      </footer>
    </div>
  )
}

function Stepper({ step }) {
  const steps = [['trip', 'Trip'], ['people', 'Travellers'], ['checklist', 'Checklist']]
  const idx = steps.findIndex(([id]) => id === step)
  return (
    <ol className="stepper">
      {steps.map(([id, label], i) => (
        <li key={id} className={i === idx ? 'current' : i < idx ? 'done' : ''}>
          <span>{i + 1}</span>{label}
        </li>
      ))}
    </ol>
  )
}

function Home({ hasTrip, onStart, onResume }) {
  return (
    <section className="home">
      <div className="hero">
        <p className="eyebrow">Schengen visa · applying from the UK</p>
        <h1>Walk into your visa appointment with <em>nothing missing.</em></h1>
        <p className="lead">
          Every family member needs a different set of documents. VisaReady builds one checklist per person —
          parents, children, dependants — and checks your dates, so a missing payslip doesn’t cost you a second visit.
        </p>
        <div className="hero-actions">
          {hasTrip ? (
            <>
              <button className="btn primary" onClick={onResume}>Continue my trip</button>
              <button className="btn ghost" onClick={onStart}>Start a new trip</button>
            </>
          ) : (
            <button className="btn primary" onClick={onStart}>Start my checklist</button>
          )}
        </div>
        <p className="small">Free · no sign-up · takes about 3 minutes</p>
      </div>
      <ol className="how">
        <li><strong>Tell us about the trip</strong><span>Main country, dates and who pays.</span></li>
        <li><strong>Add each traveller</strong><span>Employed, student, child, dependent spouse…</span></li>
        <li><strong>Tick off every document</strong><span>Then print your appointment-ready summary.</span></li>
      </ol>
    </section>
  )
}

function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  )
}

function TripStep({ trip, onChange, onNext }) {
  const upd = (k) => (e) => onChange({ ...trip, [k]: e.target.value })
  const datesOk = trip.departure && trip.returnDate && trip.returnDate > trip.departure
  const valid = trip.country && datesOk
  return (
    <section className="card step">
      <h2>Your trip</h2>
      <Field label="Main destination country" hint="Apply to the country that is the main purpose of your trip, usually where you spend the most nights. If no country stands out, the one you enter first.">
        <select value={trip.country} onChange={upd('country')}>
          <option value="">Choose a country</option>
          {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <div className="row">
        <Field label="Departure date">
          <input type="date" value={trip.departure} onChange={upd('departure')} />
        </Field>
        <Field label="Return date">
          <input type="date" value={trip.returnDate} min={trip.departure || undefined} onChange={upd('returnDate')} />
        </Field>
      </div>
      {trip.departure && trip.returnDate && !datesOk && <p className="error">Return date must be after the departure date.</p>}
      <fieldset className="field">
        <legend className="label">Who is paying for the trip?</legend>
        <div className="radios">
          <label><input type="radio" name="payer" value="self" checked={trip.payer === 'self'} onChange={upd('payer')} /> We are paying ourselves</label>
          <label><input type="radio" name="payer" value="sponsor" checked={trip.payer === 'sponsor'} onChange={upd('payer')} /> Someone else is sponsoring us</label>
        </div>
      </fieldset>
      {!valid && (
        <p className="hint-next">
          To continue: {[!trip.country && 'choose a country', !trip.departure && 'add a departure date', !trip.returnDate && 'add a return date'].filter(Boolean).join(', ') || 'check your dates'}.
        </p>
      )}
      <div className="actions">
        <span />
        <button className="btn primary" disabled={!valid} onClick={onNext}>Next: add travellers</button>
      </div>
    </section>
  )
}

function PeopleStep({ people, onChange, onBack, onNext }) {
  useEffect(() => { if (people.length === 0) onChange([newPerson()]) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const upd = (id, k, v) => onChange(people.map((p) => (p.id === id ? { ...p, [k]: v } : p)))
  const remove = (id) => onChange(people.filter((p) => p.id !== id))
  const personValid = (p) => p.name.trim() && p.profile && (p.profile !== 'child' || p.age !== '')
  const valid = people.length > 0 && people.every(personValid)

  return (
    <section className="step">
      <div className="card">
        <h2>Who is travelling?</h2>
        <p className="muted">Add everyone who needs a Schengen visa. British and EU passport holders don’t need one.</p>
      </div>
      {people.map((p, i) => (
        <div className="card person-card" key={p.id}>
          <div className="person-head">
            <h3>Traveller {i + 1}</h3>
            {people.length > 1 && <button className="link danger" onClick={() => remove(p.id)}>Remove</button>}
          </div>
          <div className="row">
            <Field label="First name">
              <input value={p.name} placeholder="e.g. Priya" onChange={(e) => upd(p.id, 'name', e.target.value)} />
            </Field>
            <Field label="Which describes them?">
              <select value={p.profile} onChange={(e) => upd(p.id, 'profile', e.target.value)}>
                {PROFILES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </Field>
          </div>
          {p.profile === 'child' && (
            <div className="row">
              <Field label="Age">
                <input type="number" min="0" max="17" value={p.age} onChange={(e) => upd(p.id, 'age', e.target.value)} />
              </Field>
              <Field label="Travelling with both parents?">
                <select value={p.withBothParents} onChange={(e) => upd(p.id, 'withBothParents', e.target.value)}>
                  <option value="yes">Yes</option>
                  <option value="no">No — one parent or neither</option>
                </select>
              </Field>
            </div>
          )}
          <div className="row">
            <Field label="Passport expiry date" hint="Optional — we’ll check it’s valid long enough">
              <input type="date" value={p.passportExpiry} onChange={(e) => upd(p.id, 'passportExpiry', e.target.value)} />
            </Field>
            <Field label="UK visa / eVisa expiry date" hint="Optional — leave blank if you have ILR">
              <input type="date" value={p.ukExpiry} onChange={(e) => upd(p.id, 'ukExpiry', e.target.value)} />
            </Field>
          </div>
        </div>
      ))}
      <button className="btn ghost add" onClick={() => onChange([...people, newPerson()])}>+ Add another traveller</button>
      {!valid && people.length > 0 && <p className="hint-next">To continue: add a first name for every traveller, and an age for each child.</p>}
      <div className="actions">
        <button className="btn ghost" onClick={onBack}>Back</button>
        <button className="btn primary" disabled={!valid} onClick={onNext}>Build my checklist</button>
      </div>
    </section>
  )
}

function Checklist({ trip, people, checked, onToggle, onEditTrip, onEditPeople, onStartOver }) {
  const country = COUNTRIES.find((c) => c.id === trip.country)
  const timeline = tripTimeline(trip)

  const sections = useMemo(() => [
    { key: 'trip', title: 'Shared trip evidence', subtitle: 'Prepared once for the family. Check how many copies each applicant needs.', docs: tripDocs(trip) },
    ...people.map((p) => ({
      key: p.id,
      title: p.name,
      subtitle: PROFILES.find((x) => x.id === p.profile)?.label + (p.profile === 'child' && p.age !== '' ? ` · age ${p.age}` : ''),
      docs: personDocs(p),
      checks: personChecks(p, trip),
    })),
  ], [trip, people])

  // On phones, document details start collapsed so the checklist is a short list of titles
  const [open, setOpen] = useState({})
  const count = (s) => s.docs.filter((d) => checked[`${s.key}:${d.id}`]).length
  const total = sections.reduce((n, s) => n + s.docs.length, 0)
  const done = sections.reduce((n, s) => n + count(s), 0)
  const pct = total ? Math.round((done / total) * 100) : 0
  const allTicked = done === total && total > 0
  // A traveller with a blocking date problem (e.g. passport expires too soon) is never "ready"
  const blocked = sections.filter((s) => s.checks?.some((c) => c.status === 'bad'))
  const tripBlocked = timeline?.status === 'bad'
  const problemCount = blocked.length + (tripBlocked ? 1 : 0)
  const allReady = allTicked && problemCount === 0
  const sectionReady = (s) => count(s) === s.docs.length && !s.checks?.some((c) => c.status === 'bad')

  useEffect(() => {
    if (allReady) { track('all_ready', { travellers: people.length }); setPath('/ready') }
    else setPath('/checklist')
  }, [allReady, people.length])

  const toggle = (section, doc) => {
    const key = `${section.key}:${doc.id}`
    if (!checked[key]) {
      track('item_checked', { doc: doc.id })
      if (count(section) + 1 === section.docs.length && section.key !== 'trip') track('traveller_ready')
    }
    onToggle(key)
  }

  const print = () => { track('summary_printed'); window.print() }

  return (
    <section className="checklist">
      <div className="card summary">
        <div className="summary-top">
          <div>
            <p className="eyebrow">Schengen short-stay visa · {country?.name}</p>
            <h2>{fmt(new Date(trip.departure + 'T00:00:00'))} – {fmt(new Date(trip.returnDate + 'T00:00:00'))}</h2>
            <p className="muted">{people.length} traveller{people.length > 1 ? 's' : ''}: {people.map((p) => p.name).join(', ')}</p>
          </div>
          <div className={`ring ${allReady ? 'ready' : ''}`} style={{ '--pct': pct }} aria-label={`${pct}% complete`}>
            <span>{pct}%</span>
          </div>
        </div>
        {allTicked && !allReady && (
          <div className="banner bad">
            <strong>All documents ticked, {problemCount} date problem{problemCount > 1 ? 's' : ''} to fix</strong> before your appointment
            {blocked.length > 0 && <>: {blocked.map((s, i) => <span key={s.key}>{i > 0 && ', '}<a href={`#sec-${s.key}`}>{s.title}</a></span>)}</>}
            {tripBlocked && <>{blocked.length > 0 ? ' and ' : ': '}the application date</>}.
          </div>
        )}
        {allReady ? (
          <div className="banner ok"><strong>Appointment-ready.</strong> Every document is ticked. Print this summary and take it with your folder.
            {FEEDBACK_URL && <> {' '}<a href={FEEDBACK_URL} target="_blank" rel="noreferrer" onClick={() => track('feedback_clicked')}>Tell us how it went →</a></>}
          </div>
        ) : !allTicked && (
          <p className="progress-text">{done} of {total} documents ready{problemCount > 0 && ` · ${problemCount} date problem${problemCount > 1 ? 's' : ''} to fix`}</p>
        )}
        {timeline && <div className={`banner ${timeline.status}`}>{timeline.message}</div>}
        <div className="summary-actions no-print">
          <button className="btn primary" onClick={print}>Print / save as PDF</button>
          {country && <a className="btn ghost" href={country.url} target="_blank" rel="noreferrer">Official {country.name} visa page ↗</a>}
          <button className="link" onClick={onEditTrip}>Edit trip</button>
          <button className="link" onClick={onEditPeople}>Edit travellers</button>
          <button className="link danger" onClick={onStartOver}>Start over</button>
          {FEEDBACK_URL && <a className="link" href={FEEDBACK_URL} target="_blank" rel="noreferrer" onClick={() => track('feedback_clicked')}>Give feedback</a>}
        </div>
        <nav className="jump no-print">
          {sections.map((s) => (
            <a key={s.key} href={`#sec-${s.key}`} className={sectionReady(s) ? 'complete' : s.checks?.some((c) => c.status === 'bad') ? 'blocked' : ''}>
              {s.key === 'trip' ? 'Shared' : s.title} <span>{count(s)}/{s.docs.length}</span>
            </a>
          ))}
        </nav>
      </div>

      {sections.map((s) => {
        const c = count(s)
        const complete = sectionReady(s)
        const ticked = c === s.docs.length
        return (
          <div className="card section" id={`sec-${s.key}`} key={s.key}>
            <div className="section-head">
              <div>
                <h3>{s.title}</h3>
                <p className="muted">{s.subtitle}</p>
              </div>
              <span className={`pill ${complete ? 'complete' : ticked ? 'blocked' : ''}`}>{complete ? 'Ready ✓' : ticked ? 'Fix date ⚠' : `${c}/${s.docs.length}`}</span>
            </div>
            {s.checks?.map((ch, i) => <div key={i} className={`banner small ${ch.status}`}>{ch.text}</div>)}
            <ul className="docs">
              {s.docs.map((d) => {
                const key = `${s.key}:${d.id}`
                return (
                  <li key={d.id} className={`${checked[key] ? 'checked' : ''} ${open[key] ? 'open' : ''}`}>
                    <div className="doc-row">
                      <label>
                        <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(s, d)} />
                        <span className="box" aria-hidden />
                        <strong className="doc-title">{d.title}</strong>
                      </label>
                      <button
                        className="more"
                        aria-expanded={!!open[key]}
                        aria-label={`${open[key] ? 'Hide' : 'Show'} details for ${d.title}`}
                        onClick={() => setOpen((o) => ({ ...o, [key]: !o[key] }))}
                      >
                        {open[key] ? 'Hide' : 'Details'}
                      </button>
                    </div>
                    <p className="doc-detail">{d.detail}</p>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
      <p className="print-only small">
        Printed from VisaReady. Documents commonly required — always check the official page for {country?.name}.
      </p>
    </section>
  )
}
