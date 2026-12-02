import { Link } from 'react-router-dom'
import BankStudyHub from '../../components/BankStudyHub'
import { countOneWord, oneWordStudy } from '../../lib/bankStudies'

const libraryDescription = (n: number | null) => (n === null ? 'Phrases with their one-word substitutes, hints and two examples each, easy to hard.' : `${n} phrases with their one-word substitutes, hints and two examples each, easy to hard.`)

export default function OneWordHub() {
  return (
    <BankStudyHub
      study={oneWordStudy}
      description="Learn phrases and their one-word replacements a few a day, revise your favourites, and test yourself with a quiz at your chosen difficulty."
      count={countOneWord}
      libraryDescription={libraryDescription}
      quizDescription="Pick easy, medium, or hard and test what you know. Hints included."
    >
      <div className="mt-6 text-center">
        <Link to="/english/one-word-substitution/add" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          + Add your own word to the bank
        </Link>
      </div>
    </BankStudyHub>
  )
}
