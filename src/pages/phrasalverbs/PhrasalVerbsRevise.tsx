import BankRevise from '../../components/BankRevise'
import { loadPhrasal, phrasalStudy } from '../../lib/bankStudies'

export default function PhrasalVerbsRevise() {
  return <BankRevise study={phrasalStudy} load={loadPhrasal} />
}
