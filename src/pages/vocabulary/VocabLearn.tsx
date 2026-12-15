import BankLearn from '../../components/BankLearn'
import { loadVocab, vocabStudy } from '../../lib/bankStudies'

export default function VocabLearn() {
  return <BankLearn study={vocabStudy} load={loadVocab} />
}
