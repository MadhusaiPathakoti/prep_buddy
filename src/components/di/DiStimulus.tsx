import StimulusView from '../mocks/StimulusView'
import { diImageUrl } from '../../lib/di/bank'
import type { DiSet } from '../../lib/di/types'

/** The data of a set: real tables and charts for generated sets, the PDF's own pictures (or its text) for bank sets. */
export default function DiStimulus({ set }: { set: DiSet }) {
  return (
    <div className="rounded-2xl bg-white p-4 text-slate-900 ring-1 ring-slate-200 dark:ring-slate-600">
      {set.stimulus && <StimulusView stimulus={set.stimulus} />}
      {!set.stimulus && set.directions && (
        <p className={['whitespace-pre-line leading-relaxed', set.images?.length ? 'mb-3 text-sm italic text-slate-600' : ''].join(' ')}>{set.directions}</p>
      )}
      {set.images?.map((src) => (
        <img key={src} src={diImageUrl(src)} alt="Data for the set" className="mx-auto mb-2 max-h-[34rem] w-full object-contain" loading="lazy" />
      ))}
    </div>
  )
}
