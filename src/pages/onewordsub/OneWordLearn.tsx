import BankLearn from '../../components/BankLearn'
import { loadOneWord, oneWordStudy } from '../../lib/bankStudies'

export default function OneWordLearn() {
  return <BankLearn study={oneWordStudy} load={loadOneWord} />
}
