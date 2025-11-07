export type MarketplaceListing = {
  id: number
  type: 'services' | 'goods' | 'opportunities' | 'housing'
  title: string
  description: string
  tags: string[]
  value: string
  contact: string
}

export type ForumThread = {
  id: number
  title: string
  author: string
  replies: number
  lastActive: string
  focus: string
}

export type Initiative = {
  title: string
  description: string
  rigor: string
}

export type Insight = {
  metric: string
  label: string
  detail: string
}

export type TimelineItem = {
  phase: string
  focus: string
  detail: string
}

export const marketplaceListings: MarketplaceListing[] = [
  {
    id: 1,
    type: 'services',
    title: 'Sprinturi de contabilitate bilingve',
    description:
      'Pod lunar condus de membri care parcurg modele de contabilitate folosite de incubatoare locale.',
    tags: ['finante', 'sprijin reciproc', 'template'],
    value: '4 locuri libere in aprilie',
    contact: 'ana@civicmesh.org',
  },
  {
    id: 2,
    type: 'goods',
    title: 'Schimb de micro-loturi culinare de patrimoniu',
    description:
      'Platforma de barter pentru produse facute in casa cu ghiduri USDA si harta punctelor de predare.',
    tags: ['gastronomie', 'cultura', 'barter'],
    value: '12 producatori activi',
    contact: 'foodlab@moldoworks.com',
  },
  {
    id: 3,
    type: 'opportunities',
    title: 'Scara de ucenicie in constructii',
    description:
      'Parteneriat cu Cleveland Builds: mentori moldoveni, seri OSHA si stipendii pentru transport.',
    tags: ['cariera', 'ucenicie', 'mentorat'],
    value: 'Urmatorul grup porneste pe 6 mai',
    contact: 'build@moldoveni.us',
  },
  {
    id: 4,
    type: 'housing',
    title: 'Locker comun pentru unelte si mobilitate',
    description:
      'Inventar detinut de comunitate (scule, scaune auto, wifi portabil) administrat cu un depozit simbolic.',
    tags: ['asset sharing', 'economii', 'mobilitate'],
    value: '36 active disponibile',
    contact: 'logistics@cleveland.md',
  },
]

export const forumThreads: ForumThread[] = [
  {
    id: 1,
    title: 'Cum arata un fond de ajutor reciproc cu reguli transparente?',
    author: 'Lidia B.',
    replies: 42,
    lastActive: 'acum 2h',
    focus: 'rezilienta financiara',
  },
  {
    id: 2,
    title: 'Ce coridoare din Cleveland primesc mai cald magazinele moldovenesti?',
    author: 'Victor S.',
    replies: 18,
    lastActive: 'acum 4h',
    focus: 'cartografiere urbana',
  },
  {
    id: 3,
    title: 'Povesti de soft power: schite pentru podcast',
    author: 'Mira T.',
    replies: 27,
    lastActive: 'acum 1 zi',
    focus: 'media si naratiune',
  },
  {
    id: 4,
    title: 'Club de dezbateri cu respect: teme si moderatori',
    author: 'Iurie C.',
    replies: 11,
    lastActive: 'acum 1 zi',
    focus: 'dialog civic',
  },
]

export const initiatives: Initiative[] = [
  {
    title: 'Bucla COM-B pentru participare',
    description:
      'Imbinam capabilitati comportamentale (template, scripturi) cu oportunitati sociale (poduri de colegi) si cu mici stimuli motivatori.',
    rigor: 'Validat in programele britanice de sanatate publica.',
  },
  {
    title: 'Mini-foruri deliberative',
    description:
      'Adunari trimestriale selectate prin tragere la sorti care publica brief-uri pe care oricine le poate dezvolta.',
    rigor: 'Inspirat din ghidurile OECD de guvernanta deschisa.',
  },
  {
    title: 'Studio de naratiuni soft power',
    description:
      'Cadrul narativ combina mandria cu pragmatismul dupa interviuri de empatie strategica.',
    rigor: 'Aliniat la recomandarile NATO StratCom despre construirea increderii.',
  },
]

export const insightHighlights: Insight[] = [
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

export const timeline: TimelineItem[] = [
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
    detail: 'Doua pop-up-uri cu furnizori rotativi si clinici de politici publice.',
  },
]
