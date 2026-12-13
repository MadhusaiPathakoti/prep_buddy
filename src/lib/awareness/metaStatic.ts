import type { CaChapterMeta } from './types'

// Chapters of the Static GK books (kept apart from meta.ts so each book's list can change on its own).

/** Geography, Environment & Conservation. */
export const GEOGRAPHY_CHAPTERS: CaChapterMeta[] = [
  { id: 'ramsar-wetlands', number: 1, title: 'Ramsar Wetlands of India', tagline: 'The convention, India’s sites, records and recent additions', icon: '🦩', theme: 'teal' },
  { id: 'national-parks', number: 2, title: 'National Parks & Tiger Reserves', tagline: 'Parks, sanctuaries, tiger and biosphere reserves in the news', icon: '🐅', theme: 'emerald' },
  { id: 'unesco-heritage', number: 3, title: 'UNESCO World Heritage Sites in India', tagline: 'Cultural, natural and mixed sites, counts and new entries', icon: '🏯', theme: 'amber' },
  { id: 'world-geography', number: 4, title: 'Straits, Gulfs & Sea Routes', tagline: 'Strategic waterways, canals and the countries around them', icon: '🧭', theme: 'sky' },
  { id: 'rivers-dams', number: 5, title: 'Rivers, Dams & Power Projects', tagline: 'River systems, major dams, hydro and floating solar plants', icon: '🏞️', theme: 'cyan' },
  { id: 'ports-airports', number: 6, title: 'Ports & Airports', tagline: 'Major seaports, new airports and connectivity projects', icon: '⚓', theme: 'indigo' },
]

/** Indian Polity, Schemes & Governance. */
export const POLITY_CHAPTERS: CaChapterMeta[] = [
  { id: 'constitution-basics', number: 1, title: 'Constitution: Parts, Schedules & Articles', tagline: 'The framework, the 12 schedules and articles exams love', icon: '📜', theme: 'amber' },
  { id: 'parliament', number: 2, title: 'Parliament & Constitutional Offices', tagline: 'Lok Sabha, Rajya Sabha, limits, offices and amendments', icon: '🏛️', theme: 'indigo' },
  { id: 'government-schemes', number: 3, title: 'Flagship Government Schemes', tagline: 'Launch years, ministries, outlays and what the letters stand for', icon: '🇮🇳', theme: 'orange' },
  { id: 'psus', number: 4, title: 'Maharatna, Navratna & Miniratna PSEs', tagline: 'Status, criteria and headquarters of public sector companies', icon: '🏭', theme: 'slate' },
  { id: 'regulators', number: 5, title: 'Regulators & Statutory Bodies', tagline: 'SEBI, IRDAI, PFRDA, IFSCA, CCI, TRAI and more', icon: '⚖️', theme: 'violet' },
]

/** International Organisations & Summits. */
export const INTERNATIONAL_CHAPTERS: CaChapterMeta[] = [
  { id: 'united-nations', number: 1, title: 'United Nations & its Agencies', tagline: 'UN organs, specialised agencies, headquarters and years', icon: '🇺🇳', theme: 'sky' },
  { id: 'global-bodies', number: 2, title: 'Global Economic & Trade Bodies', tagline: 'WTO, OECD, WEF, FATF, Interpol and other global bodies', icon: '🌐', theme: 'indigo' },
  { id: 'regional-blocs', number: 3, title: 'Regional Groupings & Summits', tagline: 'BRICS, QUAD, SCO, G20, ASEAN, SAARC, BIMSTEC and more', icon: '🤝', theme: 'violet' },
  { id: 'climate-accords', number: 4, title: 'Climate & Environment Accords', tagline: 'UNFCCC, Kyoto, Paris, COP summits and other conventions', icon: '🌡️', theme: 'emerald' },
  { id: 'countries-capitals', number: 5, title: 'Countries, Capitals & Currencies', tagline: 'Capitals, currencies and parliaments of countries in the news', icon: '🗺️', theme: 'amber' },
]

/** Miscellaneous Static GK. */
export const STATIC_GK_CHAPTERS: CaChapterMeta[] = [
  { id: 'important-days', number: 1, title: 'Important Days & Themes', tagline: 'National and international observances, month by month', icon: '📅', theme: 'rose' },
  { id: 'books-authors', number: 2, title: 'Books & Authors', tagline: 'Books by economists, RBI governors, leaders and award winners', icon: '📚', theme: 'amber' },
  { id: 'awards', number: 3, title: 'Awards & Honours', tagline: 'Nobel, Bharat Ratna, film, literary, gallantry and sports awards', icon: '🏅', theme: 'orange' },
  { id: 'sports', number: 4, title: 'Sports: Trophies, Terms & Events', tagline: 'Cups, terms, venues and hosts of multi-sport events', icon: '🏆', theme: 'lime' },
  { id: 'revolutions', number: 5, title: 'Agricultural & Economic Revolutions', tagline: 'Green, White, Blue, Golden and the rest, with their fathers', icon: '🌾', theme: 'emerald' },
]
