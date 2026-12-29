import { partOf, type GrammarRule, type RulePart } from '../lib/grammarRules'
import RuleMemoryAid from './RuleMemoryAid'

interface RuleReminderProps {
  rule: GrammarRule
  /** The sentence just answered: it decides which topic of the rule to recall. */
  sentence: string
  /** The topic it practised, when the question says so (AI-written ones). */
  part?: RulePart
  className?: string
}

/** After an answer: the rule in one line and its memory trick. For a rule with several topics, only the one in the sentence. */
export default function RuleReminder({ rule, sentence, part = partOf(rule, sentence), className = 'mt-1' }: RuleReminderProps) {
  return (
    <>
      <p className={className}>
        {part && <span className="font-semibold">{part.title}: </span>}
        {part ? part.summary : rule.summary}
      </p>
      <RuleMemoryAid ruleId={rule.id} compact hook={part?.trick} />
    </>
  )
}
