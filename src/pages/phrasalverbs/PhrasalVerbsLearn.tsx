import BankLearn from '../../components/BankLearn'
import { loadPhrasal, phrasalStudy } from '../../lib/bankStudies'

export default function PhrasalVerbsLearn() {
  return <BankLearn study={phrasalStudy} load={loadPhrasal} />
}
