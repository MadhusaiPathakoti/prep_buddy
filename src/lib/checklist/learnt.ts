import { createLearnStore } from '../dailyLearn'

// Which days' checklists the user has marked as learnt: day -> ISO time. Stored like every other bank's learned words
// (`prepbuddy:checklist:learn`), so the account sync carries it and it survives re-uploading the day's PDF.
const store = createLearnStore('checklist')

export type LearntDays = Record<string, string>

export const getLearntDays = (): LearntDays => store.getProgress().learned

export const setDayLearnt = (date: string, learnt: boolean): LearntDays => (learnt ? store.markLearned(date) : store.unmarkLearned(date)).learned
