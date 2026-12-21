import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import AuthProvider from './components/AuthProvider'
import QbankSync from './components/QbankSync'
import UserDataSync, { SyncRefresh } from './components/UserDataSync'
const Home = lazy(() => import('./pages/Home'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Maths = lazy(() => import('./pages/Maths'))
const Timepass = lazy(() => import('./pages/Timepass'))
const Sudoku = lazy(() => import('./pages/timepass/Sudoku'))
const Kakuro = lazy(() => import('./pages/timepass/Kakuro'))
const KenKen = lazy(() => import('./pages/timepass/KenKen'))
const Mastermind = lazy(() => import('./pages/timepass/Mastermind'))
const Knights = lazy(() => import('./pages/timepass/Knights'))
const Minesweeper = lazy(() => import('./pages/timepass/Minesweeper'))
const LogicGrid = lazy(() => import('./pages/timepass/LogicGrid'))
const LightsOut = lazy(() => import('./pages/timepass/LightsOut'))
const Hanoi = lazy(() => import('./pages/timepass/Hanoi'))
const Sliding = lazy(() => import('./pages/timepass/Sliding'))
const Nonogram = lazy(() => import('./pages/timepass/Nonogram'))
const MemoryMatrix = lazy(() => import('./pages/timepass/MemoryMatrix'))
const NBack = lazy(() => import('./pages/timepass/NBack'))
const MathsSection = lazy(() => import('./pages/MathsSection'))
const StudyHome = lazy(() => import('./pages/study/StudyHome'))
const StudyIndex = lazy(() => import('./pages/study/StudyIndex'))
const StudyDocPage = lazy(() => import('./pages/study/StudyDocPage'))
const StudyHandbook = lazy(() => import('./pages/study/StudyHandbook'))
const SurdsGame = lazy(() => import('./pages/games/SurdsGame'))
const VedicLesson =lazy(() => import('./pages/vedic/VedicLesson'))
const VedicPractice = lazy(() => import('./pages/vedic/VedicPractice'))
const SquareCubeRoots =lazy(() => import('./pages/games/SquareCubeRoots'))
const QuadraticEquations = lazy(() => import('./pages/games/QuadraticEquations'))
const ChapterPractice = lazy(() => import('./pages/arithmetic/ChapterPractice'))
const QuadraticBank = lazy(() => import('./pages/quant/QuadraticBank'))
const QuantityComparison = lazy(() => import('./pages/games/QuantityComparison'))
const SeriesWarmup = lazy(() => import('./pages/games/SeriesWarmup'))
const DiHome = lazy(() => import('./pages/di/DiHome'))
const DataSufficiency = lazy(() => import('./pages/dataAnalysis/DataSufficiency'))
const PncCases = lazy(() => import('./pages/dataAnalysis/PncCases'))
const DiBrowse = lazy(() => import('./pages/di/DiBrowse'))
const MissingNumberSeries = lazy(() => import('./pages/games/MissingNumberSeries'))
const WrongNumberSeries = lazy(() => import('./pages/games/WrongNumberSeries'))
const FlashChain = lazy(() => import('./pages/games/FlashChain'))
const MentalMemory = lazy(() => import('./pages/games/MentalMemory'))
const BeatTheClock = lazy(() => import('./pages/games/BeatTheClock'))
const MultiplyNearBase = lazy(() => import('./pages/games/MultiplyNearBase'))
const PercentageOfNumber = lazy(() => import('./pages/games/PercentageOfNumber'))
const Approximation = lazy(() => import('./pages/games/Approximation'))
const CompareFractions = lazy(() => import('./pages/games/CompareFractions'))
const SuccessivePercent = lazy(() => import('./pages/games/SuccessivePercent'))
const MissingDigit = lazy(() => import('./pages/games/MissingDigit'))
const FactorPairs = lazy(() => import('./pages/games/FactorPairs'))
const AdditionsPractice = lazy(() => import('./pages/games/AdditionsPractice'))
const SubtractionPractice = lazy(() => import('./pages/games/SubtractionPractice'))
const DivisionPractice = lazy(() => import('./pages/games/DivisionPractice'))
const TablesPractice = lazy(() => import('./pages/games/TablesPractice'))
const Powers = lazy(() => import('./pages/games/Powers'))
const SquaresCubes = lazy(() => import('./pages/games/SquaresCubes'))
const RatioPercent = lazy(() => import('./pages/games/RatioPercent'))
const PercentToRatio = lazy(() => import('./pages/games/PercentToRatio'))
const PythagoreanTriplets = lazy(() => import('./pages/games/PythagoreanTriplets'))
const TwinNumberProducts = lazy(() => import('./pages/games/TwinNumberProducts'))
const Reasoning = lazy(() => import('./pages/Reasoning'))
const AlphaNumericTest = lazy(() => import('./pages/games/AlphaNumericTest'))
const AlphaNumSeries = lazy(() => import('./pages/games/AlphaNumSeries'))
const ElementFinder = lazy(() => import('./pages/games/ElementFinder'))
const LetterArrangement = lazy(() => import('./pages/games/LetterArrangement'))
const LetterPairs = lazy(() => import('./pages/games/LetterPairs'))
const NumberArrangement = lazy(() => import('./pages/games/NumberArrangement'))
const DigitOperations = lazy(() => import('./pages/games/DigitOperations'))
const DigitPositions = lazy(() => import('./pages/games/DigitPositions'))
const WordRearrangement = lazy(() => import('./pages/games/WordRearrangement'))
const MeaningfulWords = lazy(() => import('./pages/games/MeaningfulWords'))
const WordSet = lazy(() => import('./pages/games/WordSet'))
const FamilyTree = lazy(() => import('./pages/games/FamilyTree'))
const StatementConclusions = lazy(() => import('./pages/games/StatementConclusions'))
const StatementArguments = lazy(() => import('./pages/games/StatementArguments'))
const StatementEffect = lazy(() => import('./pages/games/StatementEffect'))
const CourseOfAction = lazy(() => import('./pages/games/CourseOfAction'))
const StatementInference = lazy(() => import('./pages/games/StatementInference'))
const CodedInequality = lazy(() => import('./pages/games/CodedInequality'))
const NumberLetterSeries = lazy(() => import('./pages/games/NumberLetterSeries'))
const CodingDecoding = lazy(() => import('./pages/games/CodingDecoding'))
const Syllogism = lazy(() => import('./pages/games/Syllogism'))
const BloodRelations = lazy(() => import('./pages/games/BloodRelations'))
const DirectionSense = lazy(() => import('./pages/games/DirectionSense'))
const RankingOrder = lazy(() => import('./pages/games/RankingOrder'))
const InputOutput = lazy(() => import('./pages/games/InputOutput'))
const PuzzleSolver = lazy(() => import('./pages/games/PuzzleSolver'))
const SyllogismSolver = lazy(() => import('./pages/games/SyllogismSolver'))
const QuestionBank = lazy(() => import('./pages/quant/QuestionBank'))
const QuestionPlay = lazy(() => import('./pages/quant/QuestionPlay'))
const AddQuestion = lazy(() => import('./pages/quant/AddQuestion'))
const Divisibility = lazy(() => import('./pages/games/Divisibility'))
const PercentDegree = lazy(() => import('./pages/games/PercentDegree'))
const English = lazy(() => import('./pages/English'))
const VocabularyHub = lazy(() => import('./pages/vocabulary/VocabularyHub'))
const VocabLibrary = lazy(() => import('./pages/vocabulary/VocabLibrary'))
const VocabQuiz = lazy(() => import('./pages/vocabulary/VocabQuiz'))
const AddWord = lazy(() => import('./pages/vocabulary/AddWord'))
const VocabLearn = lazy(() => import('./pages/vocabulary/VocabLearn'))
const VocabRevise = lazy(() => import('./pages/vocabulary/VocabRevise'))
const ChecklistHome = lazy(() => import('./pages/checklist/ChecklistHome'))
const ChecklistDay = lazy(() => import('./pages/checklist/ChecklistDay'))
const ChecklistBanks = lazy(() => import('./pages/checklist/ChecklistBanks'))
const ChecklistPlay = lazy(() => import('./pages/checklist/ChecklistPlay'))
const IdiomsHub = lazy(() => import('./pages/idioms/IdiomsHub'))
const IdiomLibrary = lazy(() => import('./pages/idioms/IdiomLibrary'))
const IdiomQuiz = lazy(() => import('./pages/idioms/IdiomQuiz'))
const AddIdiom = lazy(() => import('./pages/idioms/AddIdiom'))
const IdiomsLearn = lazy(() => import('./pages/idioms/IdiomsLearn'))
const IdiomsRevise = lazy(() => import('./pages/idioms/IdiomsRevise'))
const OneWordHub = lazy(() => import('./pages/onewordsub/OneWordHub'))
const OneWordLibrary = lazy(() => import('./pages/onewordsub/OneWordLibrary'))
const OneWordQuiz = lazy(() => import('./pages/onewordsub/OneWordQuiz'))
const AddOneWord = lazy(() => import('./pages/onewordsub/AddOneWord'))
const OneWordLearn = lazy(() => import('./pages/onewordsub/OneWordLearn'))
const OneWordRevise = lazy(() => import('./pages/onewordsub/OneWordRevise'))
const PhrasalVerbsHub = lazy(() => import('./pages/phrasalverbs/PhrasalVerbsHub'))
const PhrasalVerbsLibrary = lazy(() => import('./pages/phrasalverbs/PhrasalVerbsLibrary'))
const PhrasalVerbsQuiz = lazy(() => import('./pages/phrasalverbs/PhrasalVerbsQuiz'))
const AddPhrasalVerb = lazy(() => import('./pages/phrasalverbs/AddPhrasalVerb'))
const PhrasalVerbsLearn = lazy(() => import('./pages/phrasalverbs/PhrasalVerbsLearn'))
const PhrasalVerbsRevise = lazy(() => import('./pages/phrasalverbs/PhrasalVerbsRevise'))
const SynonymsHub = lazy(() => import('./pages/synonyms/SynonymsHub'))
const SynonymsQuiz = lazy(() => import('./pages/synonyms/SynonymsQuiz'))
const AntonymsHub = lazy(() => import('./pages/antonyms/AntonymsHub'))
const AntonymsQuiz = lazy(() => import('./pages/antonyms/AntonymsQuiz'))
const MnemonicHub = lazy(() => import('./pages/mnemonic/MnemonicHub'))
const MnemonicLearn = lazy(() => import('./pages/mnemonic/MnemonicLearn'))
const MnemonicLibrary = lazy(() => import('./pages/mnemonic/MnemonicLibrary'))
const MnemonicRevise = lazy(() => import('./pages/mnemonic/MnemonicRevise'))
const HinduHub = lazy(() => import('./pages/hindu/HinduHub'))
const HinduLearn = lazy(() => import('./pages/hindu/HinduLearn'))
const HinduLibrary = lazy(() => import('./pages/hindu/HinduLibrary'))
const HinduPractice = lazy(() => import('./pages/hindu/HinduPractice'))
const ColumnMatch = lazy(() => import('./pages/games/ColumnMatch'))
const WordSequence = lazy(() => import('./pages/games/WordSequence'))
const WordUsageHub = lazy(() => import('./pages/wordusage/WordUsageHub'))
const WordUsagePlay = lazy(() => import('./pages/wordusage/WordUsagePlay'))
const WordUsageLibrary = lazy(() => import('./pages/wordusage/WordUsageLibrary'))
const WordBankLibrary = lazy(() => import('./pages/wordbank/WordBankLibrary'))
const AddWordBankEntry = lazy(() => import('./pages/wordbank/AddWordBankEntry'))
const PhraseRearrangement = lazy(() => import('./pages/games/PhraseRearrangement'))
const Fillers = lazy(() => import('./pages/games/Fillers'))
const ErrorDetection = lazy(() => import('./pages/games/ErrorDetection'))
const ClozeTest = lazy(() => import('./pages/games/ClozeTest'))
const ParaJumble = lazy(() => import('./pages/games/ParaJumble'))
const SentenceImprovement = lazy(() => import('./pages/games/SentenceImprovement'))
const LcmHcfSimplification = lazy(() => import('./pages/games/LcmHcfSimplification'))
const GrammarHub = lazy(() => import('./pages/grammar/GrammarHub'))
const DescriptiveHub = lazy(() => import('./pages/descriptive/DescriptiveHub'))
const DescriptivePyq = lazy(() => import('./pages/descriptive/DescriptivePyq'))
const DescriptiveGuide = lazy(() => import('./pages/descriptive/DescriptiveGuide'))
const DescriptivePractice = lazy(() => import('./pages/descriptive/DescriptivePractice'))
const DescriptiveWrite = lazy(() => import('./pages/descriptive/DescriptiveWrite'))
const DescriptiveMock = lazy(() => import('./pages/descriptive/DescriptiveMock'))
const RuleLab = lazy(() => import('./pages/grammar/RuleLab'))
const RuleCard = lazy(() => import('./pages/grammar/RuleCard'))
const SpotTheRule = lazy(() => import('./pages/grammar/SpotTheRule'))
const MasteryMap = lazy(() => import('./pages/grammar/MasteryMap'))
const FixIt = lazy(() => import('./pages/grammar/FixIt'))
const RuleDuel = lazy(() => import('./pages/grammar/RuleDuel'))
const RuleSort = lazy(() => import('./pages/grammar/RuleSort'))
const FreshSentences = lazy(() => import('./pages/grammar/FreshSentences'))
const MistakeOrNot = lazy(() => import('./pages/grammar/MistakeOrNot'))
const MyWordsHub = lazy(() => import('./pages/myWords/MyWordsHub'))
const MyWordsDaily = lazy(() => import('./pages/myWords/DailyReview'))
const MyWordsFill = lazy(() => import('./pages/myWords/FillBlank'))
const MyWordsMatch = lazy(() => import('./pages/myWords/MatchPairs'))
const MyWordsUsage = lazy(() => import('./pages/myWords/UseItRight'))
const MocksHome = lazy(() => import('./pages/mocks/MocksHome'))
const MockExam = lazy(() => import('./pages/mocks/MockExam'))
const MockLaunch = lazy(() => import('./pages/mocks/MockLaunch'))
const MockTest = lazy(() => import('./pages/mocks/MockTest'))
const MockResult = lazy(() => import('./pages/mocks/MockResult'))
const MockHistory = lazy(() => import('./pages/mocks/MockHistory'))
const GeneralAwareness = lazy(() => import('./pages/GeneralAwareness'))
const BookGate = lazy(() => import('./pages/awareness/BookGate'))
const BookHub = lazy(() => import('./pages/awareness/BookHub'))
const BookIndex = lazy(() => import('./pages/awareness/BookIndex'))
const ChapterPage = lazy(() => import('./pages/awareness/ChapterPage'))
const QuestionBankPage = lazy(() => import('./pages/awareness/QuestionBankPage'))
const CaQuiz = lazy(() => import('./pages/awareness/CaQuiz'))
const MindMapsPage = lazy(() => import('./pages/awareness/MindMapsPage'))
const GuessState = lazy(() => import('./pages/awareness/GuessState'))
const ExamBankHub = lazy(() => import('./pages/awareness/exam/ExamBankHub'))
const ExamBankBrowse = lazy(() => import('./pages/awareness/exam/ExamBankBrowse'))
const ExamDaily = lazy(() => import('./pages/awareness/exam/ExamDaily'))
const ExamPractice = lazy(() => import('./pages/awareness/exam/ExamPractice'))
const DailyHome = lazy(() => import('./pages/daily/DailyHome'))
const DailyQuiz = lazy(() => import('./pages/daily/DailyQuiz'))
const TypingHub = lazy(() => import('./pages/typing/TypingHub'))
const TypingPlay = lazy(() => import('./pages/typing/TypingPlay'))

export default function App() {
  // Tell public/boot.js the app has mounted, so its "taking too long" notice never shows.
  useEffect(() => { (window as { __prepbuddyBooted?: boolean }).__prepbuddyBooted = true }, [])
  return (
    <HashRouter>
      <AuthProvider>
      <QbankSync />
      <UserDataSync />
      {/* the exam window sits outside Layout, so it needs its own boundary and loading state */}
      <ErrorBoundary>
        <Suspense fallback={null}>
      <SyncRefresh>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/study" element={<StudyHome />} />
          <Route path="/study/math" element={<StudyIndex kind="math" />} />
          <Route path="/study/math/handbook" element={<StudyHandbook />} />
          <Route path="/study/math/:id" element={<StudyDocPage kind="math" />} />
          <Route path="/study/reasoning" element={<StudyIndex kind="reasoning" />} />
          <Route path="/study/reasoning/:id" element={<StudyDocPage kind="reasoning" />} />
          <Route path="/maths" element={<Maths />} />
          <Route path="/maths/section/:section" element={<MathsSection />} />
          <Route path="/maths/vedic/:trick" element={<VedicLesson />} />
          <Route path="/maths/vedic/:trick/practice" element={<VedicPractice />} />
          <Route path="/maths/surds" element={<SurdsGame />} />
          <Route path="/maths/multiply-near-base" element={<MultiplyNearBase />} />
          <Route path="/maths/percentage-of-number" element={<PercentageOfNumber />} />
          <Route path="/maths/approximation" element={<Approximation />} />
          <Route path="/maths/compare-fractions" element={<CompareFractions />} />
          <Route path="/maths/successive-percent" element={<SuccessivePercent />} />
          <Route path="/maths/missing-digit" element={<MissingDigit />} />
          <Route path="/maths/factor-pairs" element={<FactorPairs />} />
          <Route path="/maths/square-cube-roots" element={<SquareCubeRoots />} />
          <Route path="/maths/quadratic-equations" element={<QuadraticEquations />} />
          <Route path="/maths/quadratic-bank" element={<QuadraticBank />} />
          <Route path="/maths/arithmetic" element={<Navigate to="/maths" replace />} />
          <Route path="/maths/arithmetic/:chapter" element={<ChapterPractice />} />
          <Route path="/maths/quantity-comparison" element={<QuantityComparison />} />
          <Route path="/maths/series-warmup" element={<SeriesWarmup />} />
          <Route path="/maths/di" element={<DiHome />} />
          <Route path="/maths/di/browse" element={<DiBrowse />} />
          <Route path="/maths/data-sufficiency" element={<DataSufficiency />} />
          <Route path="/maths/pnc-cases" element={<PncCases />} />
          <Route path="/maths/missing-number-series" element={<MissingNumberSeries />} />
          <Route path="/maths/wrong-number-series" element={<WrongNumberSeries />} />
          <Route path="/maths/flash-chain" element={<FlashChain />} />
          <Route path="/maths/mental-memory" element={<MentalMemory />} />
          <Route path="/maths/beat-the-clock" element={<BeatTheClock />} />
          {/* The old Speed Math and Quant hubs are now one Maths hub; their games keep their URLs. */}
          <Route path="/speed-math" element={<Navigate to="/maths" replace />} />
          <Route path="/quant" element={<Navigate to="/maths" replace />} />
          <Route path="/speed-math/additions" element={<AdditionsPractice />} />
          <Route path="/speed-math/subtraction" element={<SubtractionPractice />} />
          <Route path="/speed-math/division" element={<DivisionPractice />} />
          <Route path="/speed-math/tables" element={<TablesPractice />} />
          <Route path="/speed-math/squares-cubes" element={<SquaresCubes />} />
          <Route path="/speed-math/powers" element={<Powers />} />
          <Route path="/speed-math/ratios" element={<RatioPercent />} />
          <Route path="/speed-math/percent-to-ratio" element={<PercentToRatio />} />
          <Route path="/speed-math/pythagorean-triplets" element={<PythagoreanTriplets />} />
          <Route path="/speed-math/twin-number-products" element={<TwinNumberProducts />} />
          <Route path="/speed-math/lcm-hcf-simplification" element={<LcmHcfSimplification />} />
          <Route path="/reasoning" element={<Reasoning />} />
          <Route path="/reasoning/alpha-numeric-test" element={<AlphaNumericTest />} />
          <Route path="/reasoning/alpha-num-series" element={<AlphaNumSeries />} />
          <Route path="/reasoning/element-finder" element={<ElementFinder />} />
          <Route path="/reasoning/letter-arrangement" element={<LetterArrangement />} />
          <Route path="/reasoning/letter-pairs" element={<LetterPairs />} />
          <Route path="/reasoning/number-arrangement" element={<NumberArrangement />} />
          <Route path="/reasoning/digit-operations" element={<DigitOperations />} />
          <Route path="/reasoning/digit-positions" element={<DigitPositions />} />
          <Route path="/reasoning/word-rearrangement" element={<WordRearrangement />} />
          <Route path="/reasoning/meaningful-words" element={<MeaningfulWords />} />
          <Route path="/reasoning/word-set" element={<WordSet />} />
          <Route path="/reasoning/family-tree" element={<FamilyTree />} />
          <Route path="/reasoning/statement-conclusions" element={<StatementConclusions />} />
          <Route path="/reasoning/statement-arguments" element={<StatementArguments />} />
          <Route path="/reasoning/statement-effect" element={<StatementEffect />} />
          <Route path="/reasoning/course-of-action" element={<CourseOfAction />} />
          <Route path="/reasoning/statement-inference" element={<StatementInference />} />
          <Route path="/reasoning/coded-inequality" element={<CodedInequality />} />
          <Route path="/reasoning/number-letter-series" element={<NumberLetterSeries />} />
          <Route path="/reasoning/coding-decoding" element={<CodingDecoding />} />
          <Route path="/reasoning/syllogism" element={<Syllogism />} />
          <Route path="/reasoning/blood-relations" element={<BloodRelations />} />
          <Route path="/reasoning/direction-sense" element={<DirectionSense />} />
          <Route path="/reasoning/ranking-order" element={<RankingOrder />} />
          <Route path="/reasoning/input-output" element={<InputOutput />} />
          <Route path="/reasoning/puzzle-solver" element={<PuzzleSolver />} />
          <Route path="/reasoning/syllogism-solver" element={<SyllogismSolver />} />
          <Route path="/quant/bank" element={<QuestionBank />} />
          <Route path="/quant/bank/add" element={<AddQuestion />} />
          <Route path="/quant/bank/q/:id" element={<QuestionPlay />} />
          <Route path="/quant/divisibility" element={<Divisibility />} />
          <Route path="/quant/percent-degree" element={<PercentDegree />} />
          <Route path="/english" element={<English />} />
          <Route path="/english/vocabulary" element={<VocabularyHub />} />
          <Route path="/english/vocabulary/library" element={<VocabLibrary />} />
          <Route path="/english/vocabulary/quiz" element={<VocabQuiz />} />
          <Route path="/english/vocabulary/add" element={<AddWord />} />
          <Route path="/english/vocabulary/learn" element={<VocabLearn />} />
          <Route path="/english/vocabulary/revise" element={<VocabRevise />} />
          <Route path="/english/daily-checklist" element={<ChecklistHome />} />
          <Route path="/english/daily-checklist/play" element={<ChecklistPlay />} />
          <Route path="/english/daily-checklist/banks" element={<ChecklistBanks />} />
          <Route path="/english/daily-checklist/banks/:bank" element={<ChecklistBanks />} />
          <Route path="/english/daily-checklist/:date" element={<ChecklistDay />} />
          <Route path="/english/idioms" element={<IdiomsHub />} />
          <Route path="/english/idioms/library" element={<IdiomLibrary />} />
          <Route path="/english/idioms/quiz" element={<IdiomQuiz />} />
          <Route path="/english/idioms/add" element={<AddIdiom />} />
          <Route path="/english/idioms/learn" element={<IdiomsLearn />} />
          <Route path="/english/idioms/revise" element={<IdiomsRevise />} />
          <Route path="/english/one-word-substitution" element={<OneWordHub />} />
          <Route path="/english/one-word-substitution/library" element={<OneWordLibrary />} />
          <Route path="/english/one-word-substitution/quiz" element={<OneWordQuiz />} />
          <Route path="/english/one-word-substitution/add" element={<AddOneWord />} />
          <Route path="/english/one-word-substitution/learn" element={<OneWordLearn />} />
          <Route path="/english/one-word-substitution/revise" element={<OneWordRevise />} />
          <Route path="/english/phrasal-verbs" element={<PhrasalVerbsHub />} />
          <Route path="/english/phrasal-verbs/library" element={<PhrasalVerbsLibrary />} />
          <Route path="/english/phrasal-verbs/quiz" element={<PhrasalVerbsQuiz />} />
          <Route path="/english/phrasal-verbs/add" element={<AddPhrasalVerb />} />
          <Route path="/english/phrasal-verbs/learn" element={<PhrasalVerbsLearn />} />
          <Route path="/english/phrasal-verbs/revise" element={<PhrasalVerbsRevise />} />
          <Route path="/english/synonyms" element={<SynonymsHub />} />
          <Route path="/english/synonyms/quiz" element={<SynonymsQuiz />} />
          <Route path="/english/antonyms" element={<AntonymsHub />} />
          <Route path="/english/antonyms/quiz" element={<AntonymsQuiz />} />
          <Route path="/english/mnemonic-vocab" element={<MnemonicHub />} />
          <Route path="/english/mnemonic-vocab/learn" element={<MnemonicLearn />} />
          <Route path="/english/mnemonic-vocab/library" element={<MnemonicLibrary />} />
          <Route path="/english/mnemonic-vocab/revise" element={<MnemonicRevise />} />
          <Route path="/english/hindu-vocab" element={<HinduHub />} />
          <Route path="/english/hindu-vocab/learn" element={<HinduLearn />} />
          <Route path="/english/hindu-vocab/library" element={<HinduLibrary />} />
          <Route path="/english/hindu-vocab/practice" element={<HinduPractice />} />
          <Route path="/english/column-match" element={<ColumnMatch />} />
          <Route path="/english/word-sequence" element={<WordSequence />} />
          <Route path="/english/word-usage" element={<WordUsageHub />} />
          <Route path="/english/word-usage/play" element={<WordUsagePlay />} />
          <Route path="/english/word-usage/library" element={<WordUsageLibrary />} />
          <Route path="/english/word-bank/library" element={<WordBankLibrary />} />
          <Route path="/english/word-bank/add" element={<AddWordBankEntry />} />
          <Route path="/english/phrase-rearrangement" element={<PhraseRearrangement />} />
          <Route path="/english/fillers" element={<Fillers />} />
          <Route path="/english/error-detection" element={<ErrorDetection />} />
          <Route path="/english/cloze-test" element={<ClozeTest />} />
          <Route path="/english/para-jumble" element={<ParaJumble />} />
          <Route path="/english/sentence-improvement" element={<SentenceImprovement />} />
          <Route path="/english/grammar-rules" element={<GrammarHub />} />
          <Route path="/english/grammar-rules/lab" element={<RuleLab />} />
          <Route path="/english/grammar-rules/lab/:id" element={<RuleCard />} />
          <Route path="/english/grammar-rules/spot" element={<SpotTheRule />} />
          <Route path="/english/grammar-rules/fix-it" element={<FixIt />} />
          <Route path="/english/grammar-rules/duel" element={<RuleDuel />} />
          <Route path="/english/grammar-rules/sort" element={<RuleSort />} />
          <Route path="/english/grammar-rules/fresh" element={<FreshSentences />} />
          <Route path="/english/grammar-rules/mistake" element={<MistakeOrNot />} />
          <Route path="/english/my-words" element={<MyWordsHub />} />
          <Route path="/english/my-words/daily" element={<MyWordsDaily />} />
          <Route path="/english/my-words/fill" element={<MyWordsFill />} />
          <Route path="/english/my-words/match" element={<MyWordsMatch />} />
          <Route path="/english/my-words/usage" element={<MyWordsUsage />} />
          <Route path="/english/grammar-rules/map" element={<MasteryMap />} />
          <Route path="/english/descriptive" element={<DescriptiveHub />} />
          <Route path="/english/descriptive/pyq" element={<DescriptivePyq />} />
          <Route path="/english/descriptive/guide" element={<DescriptiveGuide />} />
          <Route path="/english/descriptive/practice" element={<DescriptivePractice />} />
          <Route path="/english/descriptive/practice/:id" element={<DescriptiveWrite />} />
          <Route path="/english/descriptive/mock" element={<DescriptiveMock />} />
          <Route path="/general-awareness" element={<GeneralAwareness />} />
          <Route path="/general-awareness/banking/exam-bank" element={<ExamBankHub />} />
          <Route path="/general-awareness/banking/exam-bank/browse" element={<ExamBankBrowse />} />
          <Route path="/general-awareness/banking/exam-bank/daily" element={<ExamDaily />} />
          <Route path="/general-awareness/banking/exam-bank/practice" element={<ExamPractice />} />
          <Route path="/general-awareness/:book" element={<BookGate />}>
            <Route index element={<BookHub />} />
            <Route path="book" element={<BookIndex />} />
            <Route path="book/:chapterId" element={<ChapterPage />} />
            <Route path="questions" element={<QuestionBankPage />} />
            <Route path="quiz" element={<CaQuiz />} />
            <Route path="mindmaps" element={<MindMapsPage />} />
            <Route path="guess" element={<GuessState />} />
          </Route>
          <Route path="/timepass" element={<Timepass />} />
          <Route path="/timepass/sudoku" element={<Sudoku />} />
          <Route path="/timepass/kakuro" element={<Kakuro />} />
          <Route path="/timepass/kenken" element={<KenKen />} />
          <Route path="/timepass/mastermind" element={<Mastermind />} />
          <Route path="/timepass/knights" element={<Knights />} />
          <Route path="/timepass/minesweeper" element={<Minesweeper />} />
          <Route path="/timepass/logicgrid" element={<LogicGrid />} />
          <Route path="/timepass/lightsout" element={<LightsOut />} />
          <Route path="/timepass/hanoi" element={<Hanoi />} />
          <Route path="/timepass/sliding" element={<Sliding />} />
          <Route path="/timepass/nonogram" element={<Nonogram />} />
          <Route path="/timepass/memorymatrix" element={<MemoryMatrix />} />
          <Route path="/timepass/nback" element={<NBack />} />
          <Route path="/typing" element={<TypingHub />} />
          <Route path="/typing/lesson/:id" element={<TypingPlay />} />
          <Route path="/typing/drill/:content/:secs" element={<TypingPlay />} />
          <Route path="/typing/weak" element={<TypingPlay weak />} />
          <Route path="/daily" element={<DailyHome />} />
          <Route path="/daily/:section" element={<DailyQuiz />} />
          <Route path="/mocks" element={<MocksHome />} />
          <Route path="/mocks/history" element={<MockHistory />} />
          <Route path="/mocks/result/:attemptId" element={<MockResult />} />
          <Route path="/mocks/:exam" element={<MockExam />} />
          <Route path="/mocks/:exam/:kind" element={<MockLaunch />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {/* The exam window is deliberately outside Layout: like the real test software, it fills the screen with no site header. */}
        <Route path="/mocks/test/:attemptId" element={<MockTest />} />
      </Routes>
      </SyncRefresh>
        </Suspense>
      </ErrorBoundary>
      </AuthProvider>
    </HashRouter>
  )
}
