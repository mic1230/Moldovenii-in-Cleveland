import { useEffect, useMemo, useState, useRef } from 'react'
import type { FormEvent } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import './App.css'
import {
  initiatives as fallbackInitiatives,
  insightHighlights as fallbackInsights,
  forumThreads as fallbackThreads,
  marketplaceListings as fallbackListings,
  timeline as fallbackTimeline,
  type Initiative,
  type Insight,
  type MarketplaceListing,
  type ForumThread,
  type TimelineItem,
} from './data'

const strategicPillars = [
  { title: 'Puterea Ideiei', details: 'Naratiuni scurte care leaga mandria culturala de colaborari locale.' },
  { title: 'Târg', details: 'Tranzactii documentate = relatii predictibile si date utile.' },
  { title: 'Dialog', details: 'Forumul transforma opinii in experimente concrete.' },
]

const forumPrinciples = [
  'Criticam idei, nu oameni.',
  'Cerem dovezi sau experienta directa.',
  'Clarificam intentiile inainte de replica.',
]

const filterTabs = [
  { key: 'all', label: 'Toate' },
  { key: 'services', label: 'Servicii' },
  { key: 'goods', label: 'Bunuri' },
  { key: 'opportunities', label: 'Oportunitati' },
  { key: 'housing', label: 'Active comune' },
]

const typeLabels: Record<string, string> = {
  services: 'Servicii',
  goods: 'Bunuri',
  opportunities: 'Oportunitati',
  housing: 'Active comune',
}

const STORAGE_KEY = 'moldovenii:user'
const ACCOUNTS_KEY = 'moldovenii:accounts'

const CTA_BUTTONS = {
  exploreMarketplace: { label: 'Exploreaza marketplace-ul', target: '#marketplace' },
  downloadPlaybook: { label: 'Descarca playbook-ul', target: '#mission' },
  proposeThread: { label: 'Propune thread', target: '#forum' },
}

export type UserAccount = {
  name: string
  username: string
  email?: string
}

type StoredAccount = UserAccount & { password: string }

type DashboardProps = {
  listings: MarketplaceListing[]
  forum: ForumThread[]
  insights: Insight[]
  initiatives: Initiative[]
  timeline: TimelineItem[]
  loading: boolean
  error: string | null
  activeFilter: string
  onFilterChange: (value: string) => void
  user: UserAccount | null
  onLogin: (payload: UserAccount) => void
  onLogout: () => void
}

type AccountMenuProps = {
  user: UserAccount | null
  onLogin: (payload: UserAccount) => void
  onLogout: () => void
}

type AccountPageProps = {
  user: UserAccount | null
}

const loadAccounts = (): StoredAccount[] => {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is StoredAccount =>
          typeof item?.username === 'string' &&
          typeof item?.password === 'string' &&
          typeof item?.name === 'string' &&
          (typeof item.email === 'string' || typeof item.email === 'undefined'),
      )
    }
    return []
  } catch (err) {
    console.warn('Nu putem citi conturile salvate', err)
    return []
  }
}

const persistAccounts = (accounts: StoredAccount[]) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const linkablePhrases = Object.values(CTA_BUTTONS).map((btn) => btn.label)
const linkPattern =
  linkablePhrases.length > 0 ? new RegExp(`(${linkablePhrases.map(escapeRegExp).join('|')})`, 'gi') : null

const renderWithButtonLinks = (text: string) => {
  if (!linkPattern) return text
  const parts = text.split(linkPattern)
  return parts.map((part, idx) => {
    if (!part) return null
    const match = linkablePhrases.find((phrase) => phrase.toLowerCase() === part.toLowerCase())
    if (match) {
      const button = Object.values(CTA_BUTTONS).find((btn) => btn.label === match)
      if (!button) return part
      return (
        <a key={`link-${match}-${idx}`} href={button.target} className="inline-link">
          {button.label}
        </a>
      )
    }
    return <span key={`text-${idx}`}>{part}</span>
  })
}

function useAccountStorage() {
  const [user, setUser] = useState<UserAccount | null>(null)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed.username === 'string') {
          setUser(parsed)
        } else if (parsed && typeof parsed.email === 'string') {
          setUser({
            name: parsed.name ?? 'Membru',
            username: parsed.email.split('@')[0] ?? 'membru',
            email: parsed.email,
          })
        }
      } catch (err) {
        console.warn('Nu putem citi contul salvat', err)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [user])

  return [user, setUser] as const
}

function Dashboard({
  listings,
  forum,
  insights,
  initiatives,
  timeline,
  loading,
  error,
  activeFilter,
  onFilterChange,
  user,
  onLogin,
  onLogout,
}: DashboardProps) {
  const filteredListings = useMemo(() => {
    if (activeFilter === 'all') return listings
    return listings.filter((item) => item.type === activeFilter)
  }, [listings, activeFilter])

  return (
    <div className="shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Moldovenii in Cleveland</p>
          <h1>Panou de control comunitar</h1>
          <p>
            {renderWithButtonLinks(
              `${CTA_BUTTONS.exploreMarketplace.label} si ${CTA_BUTTONS.downloadPlaybook.label} sunt mereu la indemana.`,
            )}
          </p>
        </div>
        <div className="top-actions">
          <AccountMenu user={user} onLogin={onLogin} onLogout={onLogout} />
        </div>
      </header>
      <div className="cta-row">
        <a className="primary button-link" href={CTA_BUTTONS.exploreMarketplace.target}>
          {CTA_BUTTONS.exploreMarketplace.label}
        </a>
        <a className="secondary button-link" href={CTA_BUTTONS.downloadPlaybook.target}>
          {CTA_BUTTONS.downloadPlaybook.label}
        </a>
      </div>
      {error && <div className="alert error">{error}</div>}
      {!error && loading && <div className="alert muted">Se sincronizeaza cu serverul local...</div>}

      <div className="workspace">
        <aside className="sidebar">
          <section>
            <h3>Navigator</h3>
            <nav>
              <a href="#mission">Misiune</a>
              <a href="#marketplace">Marketplace</a>
              <a href="#forum">Forum</a>
              <a href="#insights">Perspective</a>
              <a href="#roadmap">Roadmap</a>
            </nav>
          </section>

          <section className="control-panel">
            <h3>Filtru marketplace</h3>
            <div className="filter-stack">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  className={tab.key === activeFilter ? 'active' : ''}
                  onClick={() => onFilterChange(tab.key)}
                  type="button"
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <small>Aplicabil cardurilor din dreapta.</small>
          </section>

          <section className="quick-stats">
            <h3>Puls comunitar</h3>
            <ul>
              <li>
                <strong>58%</strong>
                <span>Intrari prin recomandari</span>
              </li>
              <li>
                <strong>32</strong>
                <span>Schimburi logate in martie</span>
              </li>
              <li>
                <strong>9</strong>
                <span>Moderatori activi</span>
              </li>
            </ul>
          </section>

          <section className="forum-rules">
            <h3>Protocol forum</h3>
            <ul>
              {forumPrinciples.map((principle) => (
                <li key={principle}>{principle}</li>
              ))}
            </ul>
            <a className="primary ghost button-link" href={CTA_BUTTONS.proposeThread.target}>
              {CTA_BUTTONS.proposeThread.label}
            </a>
          </section>
        </aside>

        <main className="main">
          <section className="panel mission" id="mission">
            <div>
              <p className="eyebrow">Misiune</p>
              <h2>Structuram colaborarea</h2>
              <p>
                {renderWithButtonLinks(
                  `Diaspora are energie, dar ii lipseste un cadru comun. ${CTA_BUTTONS.exploreMarketplace.label} si ${CTA_BUTTONS.proposeThread.label} traduc intentiile in colaborare.`,
                )}
              </p>
            </div>
            <div className="pillars">
              {strategicPillars.map((pillar) => (
                <article key={pillar.title}>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.details}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel" id="marketplace">
            <div className="section-heading">
              <p className="eyebrow">Marketplace</p>
              <h2>Schimburi active</h2>
              <p>
                {renderWithButtonLinks(
                  'Filtrele stau in bara laterala. Fiecare listare explica valoarea si canalul de follow-up.',
                )}
              </p>
            </div>
            <div className="grid">
              {filteredListings.map((listing) => (
                <article className="card" key={listing.id}>
                  <div className="card-top">
                    <span className="tag">{typeLabels[listing.type]}</span>
                    <h3>{listing.title}</h3>
                    <p>{listing.description}</p>
                  </div>
                  <ul className="tag-list">
                    {listing.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <div className="card-bottom">
                    <span>{listing.value}</span>
                    <a href={`mailto:${listing.contact}`}>Contacteaza</a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel" id="forum">
            <div className="section-heading">
              <p className="eyebrow">Forum</p>
              <h2>Idei spre pilot rapid</h2>
              <p>
                {renderWithButtonLinks(
                  `Fiecare thread porneste cu ipoteza, dovezi si cerere explicita de feedback. Foloseste ${CTA_BUTTONS.proposeThread.label} pentru a porni o conversatie.`,
                )}
              </p>
            </div>
            <div className="forum-list condensed">
              {forum.map((thread) => (
                <article key={thread.id}>
                  <div className="meta">
                    <span>{thread.focus}</span>
                    <span>{thread.lastActive}</span>
                  </div>
                  <h3>{thread.title}</h3>
                  <div className="meta">
                    <span>{thread.author}</span>
                    <span>{thread.replies} raspunsuri</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel" id="insights">
            <div className="section-heading">
              <p className="eyebrow">Perspective</p>
              <h2>Date la vedere</h2>
              <p>
                {renderWithButtonLinks(
                  'Indicatorii principali sunt publici pentru a intari increderea colectiva si a ghida urmatoarele actiuni.',
                )}
              </p>
            </div>
            <div className="insight-grid">
              {insights.map((insight) => (
                <article key={insight.label}>
                  <h3>{insight.metric}</h3>
                  <p>{insight.label}</p>
                  <span>{insight.detail}</span>
                </article>
              ))}
            </div>

            <div className="initiatives">
              {initiatives.map((initiative) => (
                <article key={initiative.title}>
                  <h3>{initiative.title}</h3>
                  <p>{initiative.description}</p>
                  <span>{initiative.rigor}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="panel" id="roadmap">
            <div className="section-heading">
              <p className="eyebrow">Roadmap</p>
              <h2>Ce urmeaza</h2>
              <p>
                {renderWithButtonLinks(
                  'Fiecare faza este un experiment live. Publicam ce testam, ce a mers si unde mai cautam co-creatori.',
                )}
              </p>
            </div>
            <div className="timeline-grid">
              {timeline.map((item) => (
                <article key={item.phase}>
                  <h3>{item.phase}</h3>
                  <h4>{item.focus}</h4>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel cta">
            <div>
              <p className="eyebrow">Formular rapid</p>
              <h2>Spune-ne cum ajuti</h2>
              <p>
                {renderWithButtonLinks(
                  `Raspundem in 48h cu un micro-proiect potrivit si te directionam catre ${CTA_BUTTONS.exploreMarketplace.label} sau ${CTA_BUTTONS.proposeThread.label}, dupa caz.`,
                )}
              </p>
            </div>
            <form>
              <label>
                Email
                <input type="email" placeholder="tu@example.com" required />
              </label>
              <label>
                Zona
                <select>
                  <option>Tranzactii</option>
                  <option>Moderare</option>
                  <option>Insight-uri</option>
                  <option>Storytelling</option>
                </select>
              </label>
              <label>
                Nota
                <textarea rows={3} placeholder="Scrie ideea pe scurt..." />
              </label>
              <button className="primary" type="submit">
                Trimite
              </button>
            </form>
          </section>
        </main>
      </div>

      <footer>
        <p>Moldovenii in Cleveland · laborator civic condus de membri.</p>
        <p className="footer-note">Construit cu drag, date si respect.</p>
      </footer>
    </div>
  )
}

function AccountMenu({ user, onLogin, onLogout }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const isUsernameTaken = (value: string) => {
    const trimmed = value.trim().toLowerCase()
    if (!trimmed) return false
    return loadAccounts().some((acc) => acc.username.toLowerCase() === trimmed)
  }
  const signupUsernameTaken = username ? isUsernameTaken(username) : false

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
        setMode('login')
        setAuthError(null)
        setName('')
        setEmail('')
        setPassword('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const resetForm = () => {
    setMode('login')
    setAuthError(null)
    setName('')
    setUsername('')
    setEmail('')
    setPassword('')
  }

  const handleLoginSubmit = (event: FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    const normalizedUsername = username.trim().toLowerCase()
    if (!normalizedUsername || !password.trim()) {
      setAuthError('Completeaza numele de login si parola.')
      return
    }
    const accounts = loadAccounts()
    const existing = accounts.find((acc) => acc.username.toLowerCase() === normalizedUsername)
    if (!existing || existing.password !== password) {
      setAuthError('Credentiale invalide. Incearca din nou.')
      return
    }
    onLogin({ name: existing.name, username: existing.username, email: existing.email })
    setOpen(false)
    resetForm()
    navigate('/')
  }

  const handleSignupSubmit = (event: FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    const trimmedName = name.trim()
    const trimmedUsername = username.trim()
    const normalizedEmail = email.trim()
    const trimmedPassword = password.trim()
    if (!trimmedName || !trimmedUsername || !trimmedPassword) {
      setAuthError('Completeaza numele afisat, numele de login si parola.')
      return
    }
    const accounts = loadAccounts()
    const usernameTaken = accounts.some((acc) => acc.username.toLowerCase() === trimmedUsername.toLowerCase())
    if (usernameTaken) {
      setAuthError('Exista deja un cont cu acest nume de login.')
      return
    }
    const emailValue = normalizedEmail ? normalizedEmail : undefined
    const nextAccounts: StoredAccount[] = [
      ...accounts,
      { name: trimmedName, username: trimmedUsername, email: emailValue, password: trimmedPassword },
    ]
    persistAccounts(nextAccounts)
    onLogin({ name: trimmedName, username: trimmedUsername, email: emailValue })
    setOpen(false)
    resetForm()
    navigate('/')
  }

  const handleAccountClick = () => {
    setOpen(false)
    navigate('/cont')
  }

  const handleLogout = () => {
    onLogout()
    setOpen(false)
    navigate('/')
  }

  const switchToSignup = () => {
    setMode('signup')
    setAuthError(null)
  }

  const switchToLogin = () => {
    setMode('login')
    setAuthError(null)
  }

  return (
    <div className="account-menu" ref={ref}>
      <button
        className="secondary account-trigger"
        onClick={() =>
          setOpen((prev) => {
            const next = !prev
            if (!next) {
              resetForm()
            }
            return next
          })
        }
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
      >
        Cont
      </button>
      {open && (
        <div className="account-dropdown">
          {!user ? (
            <>
              {mode === 'login' ? (
                <>
                  <div className="account-login-top">
                    <p className="account-heading">Autentificare</p>
                    <span>Introdu numele de login si parola.</span>
                  </div>
                  <form onSubmit={handleLoginSubmit} className="account-form">
                    <label>
                      Nume utilizator
                      <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="ex: dorin.cle"
                      />
                    </label>
                    <label>
                      Parola
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                      />
                    </label>
                    {authError && <p className="auth-error">{authError}</p>}
                    <button className="primary block" type="submit">
                      Logheaza-te
                    </button>
                  </form>
                  <div className="account-register">
                    <span>Nu esti inregistrat?</span>
                    <button type="button" onClick={switchToSignup}>
                      Creeaza un cont
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="account-login-top">
                    <p className="account-heading">Creeaza un cont</p>
                    <span>Completeaza datele si te logam automat.</span>
                  </div>
                  <form onSubmit={handleSignupSubmit} className="account-form">
                    <label>
                      Nume afisat
                      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nume complet" />
                    </label>
                    <label>
                      Nume utilizator
                      <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="ex: dorin.cle"
                      />
                      {username && (
                        <span className={`username-status ${signupUsernameTaken ? 'taken' : 'available'}`}>
                          {signupUsernameTaken ? 'Numele este deja folosit' : 'Numele este disponibil'}
                        </span>
                      )}
                    </label>
                    <label>
                      Email (optional)
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@example.com"
                      />
                    </label>
                    <label>
                      Parola
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minim 6 caractere"
                      />
                    </label>
                    {authError && <p className="auth-error">{authError}</p>}
                    <button className="primary block" type="submit">
                      Creeaza cont
                    </button>
                  </form>
                  <div className="account-register">
                    <span>Ai deja cont?</span>
                    <button type="button" onClick={switchToLogin}>
                      Autentifica-te
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <p className="account-heading">Logat</p>
              <button className="account-name" type="button" onClick={handleAccountClick}>
                {user.name}
              </button>
              <span className="account-username">@{user.username}</span>
              {user.email && <span className="account-email">{user.email}</span>}
              <button className="secondary block" type="button" onClick={handleAccountClick}>
                Pagina personala
              </button>
              <button className="primary ghost block" type="button" onClick={handleLogout}>
                Delogare
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function AccountPage({ user }: AccountPageProps) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'overview' | 'marketplace' | 'forum' | 'setari'>('overview')

  const tabs: { key: typeof tab; label: string; blurb: string }[] = [
    { key: 'overview', label: 'Privire generala', blurb: 'Rezumatul activitatii tale recente.' },
    { key: 'marketplace', label: 'Tranzactiile mele', blurb: 'Schimburi salvate, anunturi si drafturi.' },
    { key: 'forum', label: 'Forum', blurb: 'Thread-uri pe care le moderezi sau urmaresti.' },
    { key: 'setari', label: 'Setari', blurb: 'Preferinte, notificari si date personale.' },
  ]

  if (!user) {
    return (
      <div className="shell">
        <header className="top-bar">
          <div>
            <h1>Pagina cont</h1>
            <p>Autentifica-te pentru a vedea optiunile personale.</p>
          </div>
          <button className="secondary" onClick={() => navigate('/')}>Inapoi la panou</button>
        </header>
        <div className="alert error">Nu esti logat. Apasa pe „Cont” in panoul principal pentru a te autentifica.</div>
      </div>
    )
  }

  return (
    <div className="shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Cont personal</p>
          <h1>{user.name}</h1>
          <p>@{user.username}</p>
          {user.email && <p>{user.email}</p>}
        </div>
        <div className="top-actions">
          <button className="secondary" onClick={() => navigate('/')}>Inapoi la panou</button>
        </div>
      </header>

      <section className="panel account-panel">
        <div className="account-tabs">
          {tabs.map((item) => (
            <button
              key={item.key}
              className={item.key === tab ? 'active' : ''}
              type="button"
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="account-content">
          <h2>{tabs.find((t) => t.key === tab)?.label}</h2>
          <p>{tabs.find((t) => t.key === tab)?.blurb}</p>
          <div className="account-placeholder">
            <p>Continuam sa completam aceasta sectiune impreuna.</p>
            <p className="muted">Tabul curent: {tab}</p>
          </div>
        </div>
      </section>
    </div>
  )
}

function App() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('all')
  const [listingsData, setListingsData] = useState<MarketplaceListing[]>(fallbackListings)
  const [forumData, setForumData] = useState<ForumThread[]>(fallbackThreads)
  const [insightsData, setInsightsData] = useState<Insight[]>(fallbackInsights)
  const [timelineData, setTimelineData] = useState<TimelineItem[]>(fallbackTimeline)
  const [initiativesData, setInitiativesData] = useState<Initiative[]>(fallbackInitiatives)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useAccountStorage()

  useEffect(() => {
    let active = true
    const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

    async function loadData() {
      setLoading(true)
      try {
        const endpoints = ['listings', 'threads', 'insights', 'initiatives', 'timeline']
        const responses = await Promise.all(endpoints.map((endpoint) => fetch(`${API_URL}/${endpoint}`)))
        responses.forEach((res, idx) => {
          if (!res.ok) {
            throw new Error(`Endpoint ${endpoints[idx]} a esuat (${res.status})`)
          }
        })

        const [listingsPayload, threadsPayload, insightsPayload, initiativesPayload, timelinePayload] =
          await Promise.all(responses.map((res) => res.json()))

        if (!active) return

        setListingsData(listingsPayload)
        setForumData(threadsPayload)
        setInsightsData(insightsPayload)
        setInitiativesData(initiativesPayload)
        setTimelineData(timelinePayload)
        setError(null)
      } catch (err) {
        console.error('Nu putem sincroniza cu API-ul local', err)
        if (active) {
          setError('Nu am putut contacta API-ul local. Afisam datele implicite.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [])

  const handleLogin = (payload: UserAccount) => {
    setUser(payload)
    navigate('/')
  }

  const handleLogout = () => {
    setUser(null)
    navigate('/')
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Dashboard
            listings={listingsData}
            forum={forumData}
            insights={insightsData}
            initiatives={initiativesData}
            timeline={timelineData}
            loading={loading}
            error={error}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
          />
        }
      />
      <Route path="/cont" element={<AccountPage user={user} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
