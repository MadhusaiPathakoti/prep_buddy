import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BankLibrary from '../../components/BankLibrary'
import { idiomsStudy } from '../../lib/bankStudies'
import { deleteIdiom, getFullIdiomsBank, updateIdiomDifficulty } from '../../lib/idiomsStore'
import type { BankEntry, Difficulty } from '../../lib/types'

export default function IdiomLibrary() {
  const [bank, setBank] = useState<BankEntry[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getFullIdiomsBank()
      .then((full) => {
        if (!cancelled) setBank(full)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load the shared idiom bank. Check your connection and try again.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleDelete(entry: BankEntry) {
    await deleteIdiom(entry.id)
    setBank((prev) => (prev ? prev.filter((w) => w.id !== entry.id) : prev))
  }

  async function handleChangeDifficulty(entry: BankEntry, difficulty: Difficulty) {
    await updateIdiomDifficulty(entry.id, difficulty)
    setBank((prev) => (prev ? prev.map((w) => (w.id === entry.id ? { ...w, difficulty } : w)) : prev))
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/english/idioms" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Idioms
        </Link>
        <p className="mt-6 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>
      </div>
    )
  }

  if (!bank) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/english/idioms" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Idioms
        </Link>
        <p className="mt-6 text-slate-400 dark:text-slate-500">Loading the shared idiom bank…</p>
      </div>
    )
  }

  return (
    <BankLibrary
      bank={bank}
      bankKey="idioms"
      backTo="/english/idioms"
      backLabel="Idioms"
      title="Idiom Bank"
      nounPlural="idioms"
      addAction={{ to: '/english/idioms/add', label: '+ Add an idiom' }}
      onDelete={handleDelete}
      onChangeDifficulty={handleChangeDifficulty}
      learn={idiomsStudy.learn}
    />
  )
}
