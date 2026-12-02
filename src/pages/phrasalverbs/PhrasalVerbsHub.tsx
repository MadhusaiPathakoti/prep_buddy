import { Link } from 'react-router-dom'
import BankStudyHub from '../../components/BankStudyHub'
import { countPhrasal, phrasalStudy } from '../../lib/bankStudies'

const libraryDescription = (n: number | null) => (n === null ? 'Phrasal verbs with meanings, hints and two examples each, easy to hard.' : `${n} phrasal verbs with meanings, hints and two examples each, easy to hard.`)

export default function PhrasalVerbsHub() {
  return (
    <BankStudyHub
      study={phrasalStudy}
      description="Learn common phrasal verbs a few a day, revise your favourites, and test yourself with a quiz at your chosen difficulty."
      count={countPhrasal}
      libraryDescription={libraryDescription}
      quizDescription="Pick easy, medium, or hard and test what you know. Hints included."
    >
      <div className="mt-6 text-center">
        <Link to="/english/phrasal-verbs/add" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          + Add your own phrasal verb to the bank
        </Link>
      </div>
    </BankStudyHub>
  )
}
