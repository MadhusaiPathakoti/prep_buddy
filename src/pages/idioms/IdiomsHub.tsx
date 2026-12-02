import { Link } from 'react-router-dom'
import BankStudyHub from '../../components/BankStudyHub'
import { countIdioms, idiomsStudy } from '../../lib/bankStudies'

const libraryDescription = (n: number | null) => (n === null ? 'Idioms with meanings, hints and two examples each, easy to hard.' : `${n} idioms with meanings, hints and two examples each, easy to hard.`)

export default function IdiomsHub() {
  return (
    <BankStudyHub
      study={idiomsStudy}
      description="Learn common idioms and phrases a few a day, revise your favourites, and test yourself with a quiz at your chosen difficulty."
      count={countIdioms}
      libraryDescription={libraryDescription}
      quizDescription="Pick easy, medium, or hard and test what you know. Hints included."
    >
      <div className="mt-6 text-center">
        <Link to="/english/idioms/add" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          + Add your own idiom to the bank
        </Link>
      </div>
    </BankStudyHub>
  )
}
