import BankLearn from '../../components/BankLearn'
import { loadIdioms, idiomsStudy } from '../../lib/bankStudies'

export default function IdiomsLearn() {
  return <BankLearn study={idiomsStudy} load={loadIdioms} />
}
