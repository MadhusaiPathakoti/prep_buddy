import BankRevise from '../../components/BankRevise'
import { loadVocab, vocabStudy } from '../../lib/bankStudies'

export default function VocabRevise() {
  return <BankRevise study={vocabStudy} load={loadVocab} />
}
