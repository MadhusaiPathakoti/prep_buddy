import BankRevise from '../../components/BankRevise'
import { loadIdioms, idiomsStudy } from '../../lib/bankStudies'

export default function IdiomsRevise() {
  return <BankRevise study={idiomsStudy} load={loadIdioms} />
}
