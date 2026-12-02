import BankRevise from '../../components/BankRevise'
import { loadOneWord, oneWordStudy } from '../../lib/bankStudies'

export default function OneWordRevise() {
  return <BankRevise study={oneWordStudy} load={loadOneWord} />
}
