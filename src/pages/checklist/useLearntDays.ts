import { useEffect, useState } from 'react'
import { getLearntDays } from '../../lib/checklist/learnt'
import { onUserDataApplied } from '../../lib/sync/userDataSync'

const read = () => Object.keys(getLearntDays()).sort().reverse().join(',')

/** The days marked as learnt, newest first and comma-separated. Updates when the account sync brings in marks from another device. */
export function useLearntDays(): string {
  const [days, setDays] = useState(read)
  useEffect(() => onUserDataApplied(() => setDays(read())), [])
  return days
}
