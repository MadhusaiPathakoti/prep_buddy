import { CONFUSING_BASE, CONFUSING_TOPIC } from './confusing'

const BASE = '/english/subject'

/** Where a topic's lesson and practice pages are, and what their back link leads to. */
export const pathsOf = (topicId: string) =>
  topicId === CONFUSING_TOPIC
    ? { home: CONFUSING_BASE, homeLabel: 'Homophones & Confusing Words', lesson: `${CONFUSING_BASE}/rules`, practice: `${CONFUSING_BASE}/practice` }
    : { home: BASE, homeLabel: 'All chapters', lesson: `${BASE}/${topicId}`, practice: `${BASE}/${topicId}/practice` }
