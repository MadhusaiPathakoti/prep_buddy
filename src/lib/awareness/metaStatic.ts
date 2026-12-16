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
  { id: 'physical-geography', number: 7, title: 'Physical Geography', tagline: 'Peaks, passes, continents, weather, islands, lakes and AQI', icon: '⛰️', theme: 'slate' },
  { id: 'crops-minerals-energy', number: 8, title: 'Crops, Minerals & Energy', tagline: 'Kharif and Rabi, top producers, power plants and refineries', icon: '⛏️', theme: 'orange' },
]

/** Indian Polity, Schemes & Governance. */
export const POLITY_CHAPTERS: CaChapterMeta[] = [
  { id: 'constitution-basics', number: 1, title: 'Constitution: Parts, Schedules & Articles', tagline: 'The framework, the 12 schedules and articles exams love', icon: '📜', theme: 'amber' },
  { id: 'parliament', number: 2, title: 'Parliament & Constitutional Offices', tagline: 'Lok Sabha, Rajya Sabha, limits, offices and amendments', icon: '🏛️', theme: 'indigo' },
  { id: 'government-schemes', number: 3, title: 'Flagship Government Schemes', tagline: 'Launch years, ministries, outlays and what the letters stand for', icon: '🇮🇳', theme: 'orange' },
  { id: 'psus', number: 4, title: 'Maharatna, Navratna & Miniratna PSEs', tagline: 'Status, criteria and headquarters of public sector companies', icon: '🏭', theme: 'slate' },
  { id: 'regulators', number: 5, title: 'Regulators & Statutory Bodies', tagline: 'SEBI, IRDAI, PFRDA, IFSCA, CCI, TRAI and more', icon: '⚖️', theme: 'violet' },
  { id: 'commissions-boards', number: 6, title: 'Commissions, Boards & Committees', tagline: 'Article numbers, commodity boards, headquarters and who headed what', icon: '👥', theme: 'teal' },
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
  { id: 'defence', number: 6, title: 'Defence: Exercises, Missiles & Ships', tagline: 'Who trains with whom, missile ranges, warships and forces', icon: '🛡️', theme: 'slate' },
  { id: 'space-science', number: 7, title: 'Space & Science', tagline: 'ISRO missions, rockets, planets and science short forms', icon: '🚀', theme: 'indigo' },
  { id: 'reports-indices', number: 8, title: 'Reports & Indices', tagline: 'Who publishes which report, and India’s recent ranks', icon: '📊', theme: 'sky' },
  { id: 'culture', number: 9, title: 'Culture, Festivals & GI Tags', tagline: 'Classical languages, dances, festivals, crafts and monuments', icon: '💃', theme: 'fuchsia' },
  { id: 'firsts-history', number: 10, title: 'Firsts, Symbols & Modern History', tagline: 'First people, national symbols, viceroys and the freedom struggle', icon: '🥇', theme: 'violet' },
  { id: 'companies', number: 11, title: 'Companies, Brands & CEOs', tagline: 'Foreign banks and their countries, brand owners and founders', icon: '🏢', theme: 'teal' },
]

/** Insurance & Financial Awareness, for LIC, NIACL, NICL, OICL, UIIC and GIC Re exams. */
export const INSURANCE_CHAPTERS: CaChapterMeta[] = [
  { id: 'risk-basics', number: 1, title: 'Risk & Insurance Basics', tagline: 'Risk, peril, hazard, pooling and why insurance works', icon: '⚠️', theme: 'amber' },
  { id: 'contract-principles', number: 2, title: 'Insurance Contract & Principles', tagline: 'Valid contract, good faith, indemnity and the other principles', icon: '🤝', theme: 'indigo' },
  { id: 'insurance-history', number: 3, title: 'History, LIC & Public Insurers', tagline: 'Dates, committees, head offices, LIC plans and private insurers', icon: '🕰️', theme: 'orange' },
  { id: 'life-products', number: 4, title: 'Life Insurance Products', tagline: 'Term, endowment, money back, ULIP, annuity and riders', icon: '☂️', theme: 'sky' },
  { id: 'life-underwriting', number: 5, title: 'Underwriting, Premium & Policy Rules', tagline: 'Human Life Value, premium, bonus, lapse, nomination and Section 45', icon: '🧮', theme: 'violet' },
  { id: 'insurance-claims', number: 6, title: 'Claims', tagline: 'Maturity and death claims, time limits, surveyors and salvage', icon: '📬', theme: 'teal' },
  { id: 'health-insurance', number: 7, title: 'Health Insurance', tagline: 'Floater, top-up, waiting periods, cashless and portability', icon: '🏥', theme: 'rose' },
  { id: 'motor-insurance', number: 8, title: 'Motor Insurance', tagline: 'Third-party cover, IDV, no-claim bonus and accident victims', icon: '🚗', theme: 'emerald' },
  { id: 'fire-property', number: 9, title: 'Fire, Property & Engineering', tagline: 'Average clause, Bharat policies, burglary and engineering covers', icon: '🔥', theme: 'orange' },
  { id: 'marine-insurance', number: 10, title: 'Marine & Aviation Insurance', tagline: 'Cargo, hull, cargo clauses A, B, C and general average', icon: '🚢', theme: 'cyan' },
  { id: 'liability-misc', number: 11, title: 'Liability & Special Covers', tagline: 'Liability, accident, cyber, surety, crop and new small covers', icon: '🧑‍⚖️', theme: 'slate' },
  { id: 'reinsurance', number: 12, title: 'Reinsurance & GIC Re', tagline: 'Treaty, facultative, retrocession, easy sums and pools', icon: '🔁', theme: 'fuchsia' },
  { id: 'irdai-law', number: 13, title: 'IRDAI & Insurance Laws', tagline: 'The regulator, main Acts, 100% FDI, solvency and Bima Trinity', icon: '🏛️', theme: 'indigo' },
  { id: 'grievance-ombudsman', number: 14, title: 'Complaints & Ombudsman', tagline: 'Bima Bharosa, Ombudsman, consumer courts and your rights', icon: '📢', theme: 'rose' },
  { id: 'distribution-channels', number: 15, title: 'Agents, Brokers & Bancassurance', tagline: 'Who sells insurance, for whom, and who serves the customer', icon: '🧑‍💼', theme: 'lime' },
  { id: 'social-insurance', number: 16, title: 'Government Insurance Schemes', tagline: 'PMJJBY, PMSBY, PM-JAY, ESI, crop and postal insurance', icon: '🇮🇳', theme: 'emerald' },
  { id: 'insurance-marketing', number: 17, title: 'Insurance Marketing', tagline: '4 Ps, service quality, steps of selling and ethics (LIC ADO)', icon: '🛒', theme: 'fuchsia' },
  { id: 'financial-planning', number: 18, title: 'Financial Planning & Markets', tagline: 'Risk profile, money market, IPO, derivatives, tax and credit score', icon: '📊', theme: 'sky' },
  { id: 'insurance-ratios', number: 19, title: 'Ratios & Short Forms', tagline: 'Penetration, density, combined ratio, APE and full forms', icon: '➗', theme: 'violet' },
]
