import { Link } from 'react-router-dom'
import BankStudyHub from '../../components/BankStudyHub'
import { countVocab, vocabStudy } from '../../lib/bankStudies'

const libraryDescription = (n: number | null) => (n === null ? 'Words with meanings and examples, easy to hard.' : `${n} words with meanings and examples, easy to hard.`)

export default function VocabularyHub() {
  return (
    <BankStudyHub
      study={vocabStudy}
      description="Learn new words a few a day, revise your favourites, and test yourself with a quiz at your chosen difficulty."
      count={countVocab}
      libraryDescription={libraryDescription}
      quizDescription="Pick easy, medium, or hard and test what you know. Hints included."
    >
      <div className="mt-6 text-center">
        <Link to="/english/vocabulary/add" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          + Add your own word to the bank
        </Link>
      </div>
    </BankStudyHub>
  )
}
