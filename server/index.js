const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const Database = require('better-sqlite3')
const multer = require('multer')

const PORT = process.env.PORT || 4000
const dbPath = path.join(__dirname, 'data', 'app.db')
const uploadDir = path.join(__dirname, 'uploads')

fs.mkdirSync(path.dirname(dbPath), { recursive: true })
fs.mkdirSync(uploadDir, { recursive: true })

const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

function initDb() {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tags TEXT NOT NULL,
      value TEXT NOT NULL,
      contact TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `).run()

  db.prepare(`
    CREATE TABLE IF NOT EXISTS threads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      replies INTEGER DEFAULT 0,
      last_active TEXT NOT NULL,
      focus TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `).run()

  db.prepare(`
    CREATE TABLE IF NOT EXISTS insights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      metric TEXT NOT NULL,
      label TEXT NOT NULL,
      detail TEXT NOT NULL
    )
  `).run()

  db.prepare(`
    CREATE TABLE IF NOT EXISTS initiatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      rigor TEXT NOT NULL
    )
  `).run()

  db.prepare(`
    CREATE TABLE IF NOT EXISTS timeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phase TEXT NOT NULL,
      focus TEXT NOT NULL,
      detail TEXT NOT NULL
    )
  `).run()

  db.prepare(`
    CREATE TABLE IF NOT EXISTS uploads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mimetype TEXT NOT NULL,
      size INTEGER NOT NULL,
      url TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `).run()

  const countListings = db.prepare('SELECT COUNT(*) as count FROM listings').get().count
  if (!countListings) {
    const seedListings = [
      {
        type: 'services',
        title: 'Sprinturi de contabilitate bilingve',
        description:
          'Pod lunar condus de membri care parcurg modele de contabilitate folosite de incubatoare locale.',
        tags: ['finante', 'sprijin reciproc', 'template'],
        value: '4 locuri libere in aprilie',
        contact: 'ana@civicmesh.org',
      },
      {
        type: 'goods',
        title: 'Schimb de micro-loturi culinare de patrimoniu',
        description:
          'Platforma de barter pentru produse facute in casa cu ghiduri USDA si harta punctelor de predare.',
        tags: ['gastronomie', 'cultura', 'barter'],
        value: '12 producatori activi',
        contact: 'foodlab@moldoworks.com',
      },
      {
        type: 'opportunities',
        title: 'Scara de ucenicie in constructii',
        description:
          'Parteneriat cu Cleveland Builds: mentori moldoveni, seri OSHA si stipendii pentru transport.',
        tags: ['cariera', 'ucenicie', 'mentorat'],
        value: 'Urmatorul grup porneste pe 6 mai',
        contact: 'build@moldoveni.us',
      },
      {
        type: 'housing',
        title: 'Locker comun pentru unelte si mobilitate',
        description:
          'Inventar detinut de comunitate administrat cu un depozit simbolic si calendar partajat.',
        tags: ['asset sharing', 'economii', 'mobilitate'],
        value: '36 active disponibile',
        contact: 'logistics@cleveland.md',
      },
    ]

    const stmt = db.prepare(
      'INSERT INTO listings (type, title, description, tags, value, contact) VALUES (@type, @title, @description, @tags, @value, @contact)'
    )
    seedListings.forEach((listing) => {
      stmt.run({
        ...listing,
        tags: JSON.stringify(listing.tags),
      })
    })
  }

  const countThreads = db.prepare('SELECT COUNT(*) as count FROM threads').get().count
  if (!countThreads) {
    const seedThreads = [
      {
        title: 'Cum arata un fond de ajutor reciproc cu reguli transparente?',
        author: 'Lidia B.',
        replies: 42,
        last_active: 'acum 2h',
        focus: 'rezilienta financiara',
      },
      {
        title: 'Ce coridoare din Cleveland primesc magazinele moldovenesti?',
        author: 'Victor S.',
        replies: 18,
        last_active: 'acum 4h',
        focus: 'cartografiere urbana',
      },
      {
        title: 'Povesti de soft power: schite pentru podcast',
        author: 'Mira T.',
        replies: 27,
        last_active: 'acum 1 zi',
        focus: 'media si naratiune',
      },
      {
        title: 'Club de dezbateri cu respect: teme si moderatori',
        author: 'Iurie C.',
        replies: 11,
        last_active: 'acum 1 zi',
        focus: 'dialog civic',
      },
    ]

    const stmt = db.prepare(
      'INSERT INTO threads (title, author, replies, last_active, focus) VALUES (@title, @author, @replies, @last_active, @focus)'
    )
    seedThreads.forEach((thread) => stmt.run(thread))
  }

  const countInsights = db.prepare('SELECT COUNT(*) as count FROM insights').get().count
  if (!countInsights) {
    const seedInsights = [
      {
        metric: '72%',
        label: 'Membri care prioritizeaza mobilitatea economica',
        detail: 'Sursa: sesiuni de ascultare 2023 si sondaj WhatsApp.',
      },
      {
        metric: '19',
        label: 'Micro-afaceri lansate prin coaching intre membri',
        detail: 'Urmate prin log-urile escrow din marketplace.',
      },
      {
        metric: '4.8 / 5',
        label: 'Scor de respect in conversatiile de pe forum',
        detail: 'Masurat trimestrial prin audituri de sentiment.',
      },
    ]
    const stmt = db.prepare('INSERT INTO insights (metric, label, detail) VALUES (@metric, @label, @detail)')
    seedInsights.forEach((insight) => stmt.run(insight))
  }

  const countInitiatives = db.prepare('SELECT COUNT(*) as count FROM initiatives').get().count
  if (!countInitiatives) {
    const seedInitiatives = [
      {
        title: 'Bucla COM-B pentru participare',
        description:
          'Imbinam capabilitati comportamentale (template, scripturi) cu oportunitati sociale si micro-recompense.',
        rigor: 'Validat in programele britanice de sanatate publica.',
      },
      {
        title: 'Mini-foruri deliberative',
        description:
          'Adunari trimestriale selectate prin tragere la sorti care publica brief-uri actionabile.',
        rigor: 'Inspirat din ghidurile OECD de guvernanta deschisa.',
      },
      {
        title: 'Studio de naratiuni soft power',
        description:
          'Cadrul narativ combina mandria cu pragmatismul dupa interviuri de empatie strategica.',
        rigor: 'Aliniat la recomandarile NATO StratCom privind increderea.',
      },
    ]
    const stmt = db.prepare('INSERT INTO initiatives (title, description, rigor) VALUES (@title, @description, @rigor)')
    seedInitiatives.forEach((initiative) => stmt.run(initiative))
  }

  const countTimeline = db.prepare('SELECT COUNT(*) as count FROM timeline').get().count
  if (!countTimeline) {
    const seedTimeline = [
      {
        phase: 'Acum',
        focus: 'Beta marketplace',
        detail: 'Recrutam 40 de traderi fondatori si documentam fiecare ritual de schimb.',
      },
      {
        phase: '90 zile',
        focus: 'Laboratoare de diplomatie pe forum',
        detail: 'Moderatorii invata comunicare non-violenta si apreciativa.',
      },
      {
        phase: '6 luni',
        focus: 'Micro-hub-uri de cartier',
        detail: 'Doua pop-up-uri cu furnizori rotativi si clinici civice.',
      },
    ]
    const stmt = db.prepare('INSERT INTO timeline (phase, focus, detail) VALUES (@phase, @focus, @detail)')
    seedTimeline.forEach((item) => stmt.run(item))
  }
}

initDb()

const app = express()
app.use(cors())
app.use(express.json({ limit: '5mb' }))
app.use('/uploads', express.static(uploadDir))

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '_')
    cb(null, `${Date.now()}-${safeName}`)
  },
})
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } })

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', db: dbPath })
})

app.get('/api/listings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM listings ORDER BY created_at DESC').all()
  res.json(rows.map((row) => ({ ...row, tags: JSON.parse(row.tags) })))
})

app.post('/api/listings', (req, res) => {
  const { type, title, description, tags = [], value, contact } = req.body
  if (!type || !title || !description || !value || !contact) {
    return res.status(400).json({ error: 'Campuri lipsa' })
  }
  const stmt = db.prepare(
    'INSERT INTO listings (type, title, description, tags, value, contact) VALUES (?, ?, ?, ?, ?, ?)' 
  )
  const info = stmt.run(type, title, description, JSON.stringify(tags), value, contact)
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json({ ...listing, tags: JSON.parse(listing.tags) })
})

app.get('/api/threads', (_req, res) => {
  const threads = db.prepare('SELECT * FROM threads ORDER BY id DESC').all()
  res.json(threads)
})

app.post('/api/threads', (req, res) => {
  const { title, author, focus } = req.body
  if (!title || !author || !focus) {
    return res.status(400).json({ error: 'Campuri lipsa' })
  }
  const stmt = db.prepare(
    'INSERT INTO threads (title, author, focus, replies, last_active) VALUES (?, ?, ?, 0, ?)' 
  )
  const nowLabel = 'acum 1m'
  const info = stmt.run(title, author, focus, nowLabel)
  const thread = db.prepare('SELECT * FROM threads WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json(thread)
})

app.get('/api/insights', (_req, res) => {
  const insights = db.prepare('SELECT * FROM insights').all()
  res.json(insights)
})

app.get('/api/initiatives', (_req, res) => {
  const initiatives = db.prepare('SELECT * FROM initiatives').all()
  res.json(initiatives)
})

app.get('/api/timeline', (_req, res) => {
  const data = db.prepare('SELECT * FROM timeline ORDER BY id').all()
  res.json(data)
})

app.get('/api/uploads', (_req, res) => {
  const files = db.prepare('SELECT * FROM uploads ORDER BY created_at DESC').all()
  res.json(files)
})

app.post('/api/uploads', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Fisier lipsa' })
  }
  const url = `/uploads/${req.file.filename}`
  const stmt = db.prepare(
    'INSERT INTO uploads (filename, original_name, mimetype, size, url) VALUES (?, ?, ?, ?, ?)' 
  )
  const info = stmt.run(req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, url)
  const record = db.prepare('SELECT * FROM uploads WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json(record)
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Eroare interna' })
})

app.listen(PORT, () => {
  console.log(`API server ready on http://localhost:${PORT}`)
})
