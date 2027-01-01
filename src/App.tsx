import { Suspense, useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import LinkPrefetch from './components/LinkPrefetch'
import { lazyPage } from './lib/lazyPage'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import AuthProvider from './components/AuthProvider'
import QbankSync from './components/QbankSync'
import UserDataSync, { SyncRefresh } from './components/UserDataSync'
const Home = lazyPage(() => import('./pages/Home'))
const NotFound = lazyPage(() => import('./pages/NotFound'))
const Maths = lazyPage(() => import('./pages/Maths'))
const Timepass = lazyPage(() => import('./pages/Timepass'))
const Sudoku = lazyPage(() => import('./pages/timepass/Sudoku'))
const Kakuro = lazyPage(() => import('./pages/timepass/Kakuro'))
const KenKen = lazyPage(() => import('./pages/timepass/KenKen'))
const Mastermind = lazyPage(() => import('./pages/timepass/Mastermind'))
const Knights = lazyPage(() => import('./pages/timepass/Knights'))
const Minesweeper = lazyPage(() => import('./pages/timepass/Minesweeper'))
const LogicGrid = lazyPage(() => import('./pages/timepass/LogicGrid'))
const LightsOut = lazyPage(() => import('./pages/timepass/LightsOut'))
const Hanoi = lazyPage(() => import('./pages/timepass/Hanoi'))
const Sliding = lazyPage(() => import('./pages/timepass/Sliding'))
const Nonogram = lazyPage(() => import('./pages/timepass/Nonogram'))
const MemoryMatrix = lazyPage(() => import('./pages/timepass/MemoryMatrix'))
const NBack = lazyPage(() => import('./pages/timepass/NBack'))
const MathsSection = lazyPage(() => import('./pages/MathsSection'))
const StudyHome = lazyPage(() => import('./pages/study/StudyHome'))
const StudyIndex = lazyPage(() => import('./pages/study/StudyIndex'))
const StudyDocPage = lazyPage(() => import('./pages/study/StudyDocPage'))
const StudyHandbook = lazyPage(() => import('./pages/study/StudyHandbook'))
const SurdsGame = lazyPage(() => import('./pages/games/SurdsGame'))
const VedicLesson = lazyPage(() => import('./pages/vedic/VedicLesson'))
const VedicPractice = lazyPage(() => import('./pages/vedic/VedicPractice'))
const SquareCubeRoots = lazyPage(() => import('./pages/games/SquareCubeRoots'))
const QuadraticEquations = lazyPage(() => import('./pages/games/QuadraticEquations'))
const ChapterPractice = lazyPage(() => import('./pages/arithmetic/ChapterPractice'))
const QuadraticBank = lazyPage(() => import('./pages/quant/QuadraticBank'))
const QuantityComparison = lazyPage(() => import('./pages/games/QuantityComparison'))
const SeriesWarmup = lazyPage(() => import('./pages/games/SeriesWarmup'))
const DiHome = lazyPage(() => import('./pages/di/DiHome'))
const DataSufficiency = lazyPage(() => import('./pages/dataAnalysis/DataSufficiency'))
const PncCases = lazyPage(() => import('./pages/dataAnalysis/PncCases'))
const DiBrowse = lazyPage(() => import('./pages/di/DiBrowse'))
const MissingNumberSeries = lazyPage(() => import('./pages/games/MissingNumberSeries'))
const WrongNumberSeries = lazyPage(() => import('./pages/games/WrongNumberSeries'))
const FlashChain = lazyPage(() => import('./pages/games/FlashChain'))
const MentalMemory = lazyPage(() => import('./pages/games/MentalMemory'))
const BeatTheClock = lazyPage(() => import('./pages/games/BeatTheClock'))
const MultiplyNearBase = lazyPage(() => import('./pages/games/MultiplyNearBase'))
const PercentageOfNumber = lazyPage(() => import('./pages/games/PercentageOfNumber'))
const Approximation = lazyPage(() => import('./pages/games/Approximation'))
const CompareFractions = lazyPage(() => import('./pages/games/CompareFractions'))
const SuccessivePercent = lazyPage(() => import('./pages/games/SuccessivePercent'))
const MissingDigit = lazyPage(() => import('./pages/games/MissingDigit'))
const FactorPairs = lazyPage(() => import('./pages/games/FactorPairs'))
const AdditionsPractice = lazyPage(() => import('./pages/games/AdditionsPractice'))
const SubtractionPractice = lazyPage(() => import('./pages/games/SubtractionPractice'))
const DivisionPractice = lazyPage(() => import('./pages/games/DivisionPractice'))
const TablesPractice = lazyPage(() => import('./pages/games/TablesPractice'))
const Powers = lazyPage(() => import('./pages/games/Powers'))
const SquaresCubes = lazyPage(() => import('./pages/games/SquaresCubes'))
const RatioPercent = lazyPage(() => import('./pages/games/RatioPercent'))
const PercentToRatio = lazyPage(() => import('./pages/games/PercentToRatio'))
const PythagoreanTriplets = lazyPage(() => import('./pages/games/PythagoreanTriplets'))
const TwinNumberProducts = lazyPage(() => import('./pages/games/TwinNumberProducts'))
const Reasoning = lazyPage(() => import('./pages/Reasoning'))
const AlphaNumericTest = lazyPage(() => import('./pages/games/AlphaNumericTest'))
const AlphaNumSeries = lazyPage(() => import('./pages/games/AlphaNumSeries'))
const ElementFinder = lazyPage(() => import('./pages/games/ElementFinder'))
const LetterArrangement = lazyPage(() => import('./pages/games/LetterArrangement'))
const LetterPairs = lazyPage(() => import('./pages/games/LetterPairs'))
const NumberArrangement = lazyPage(() => import('./pages/games/NumberArrangement'))
const DigitOperations = lazyPage(() => import('./pages/games/DigitOperations'))
const DigitPositions = lazyPage(() => import('./pages/games/DigitPositions'))
const WordRearrangement = lazyPage(() => import('./pages/games/WordRearrangement'))
const MeaningfulWords = lazyPage(() => import('./pages/games/MeaningfulWords'))
const WordSet = lazyPage(() => import('./pages/games/WordSet'))
const FamilyTree = lazyPage(() => import('./pages/games/FamilyTree'))
const StatementConclusions = lazyPage(() => import('./pages/games/StatementConclusions'))
const StatementArguments = lazyPage(() => import('./pages/games/StatementArguments'))
const StatementEffect = lazyPage(() => import('./pages/games/StatementEffect'))
const CourseOfAction = lazyPage(() => import('./pages/games/CourseOfAction'))
const StatementInference = lazyPage(() => import('./pages/games/StatementInference'))
const CodedInequality = lazyPage(() => import('./pages/games/CodedInequality'))
const NumberLetterSeries = lazyPage(() => import('./pages/games/NumberLetterSeries'))
const CodingDecoding = lazyPage(() => import('./pages/games/CodingDecoding'))
const Syllogism = lazyPage(() => import('./pages/games/Syllogism'))
const BloodRelations = lazyPage(() => import('./pages/games/BloodRelations'))
const DirectionSense = lazyPage(() => import('./pages/games/DirectionSense'))
const RankingOrder = lazyPage(() => import('./pages/games/RankingOrder'))
const InputOutput = lazyPage(() => import('./pages/games/InputOutput'))
const PuzzleSolver = lazyPage(() => import('./pages/games/PuzzleSolver'))
const SyllogismSolver = lazyPage(() => import('./pages/games/SyllogismSolver'))
const ReasoningPyqBank = lazyPage(() => import('./pages/reasoningPyq/PyqBank'))
const ReasoningPyqPractice = lazyPage(() => import('./pages/reasoningPyq/PyqPractice'))
const QuestionBank = lazyPage(() => import('./pages/quant/QuestionBank'))
const QuestionPlay = lazyPage(() => import('./pages/quant/QuestionPlay'))
const AddQuestion = lazyPage(() => import('./pages/quant/AddQuestion'))
const QuantPyqHub = lazyPage(() => import('./pages/quant/pyq/PyqHub'))
const QuantPyqList = lazyPage(() => import('./pages/quant/pyq/PyqList'))
const QuantPyqPractice = lazyPage(() => import('./pages/quant/pyq/PyqPractice'))
const Divisibility = lazyPage(() => import('./pages/games/Divisibility'))
const PercentDegree = lazyPage(() => import('./pages/games/PercentDegree'))
const English = lazyPage(() => import('./pages/English'))
const VocabularyHub = lazyPage(() => import('./pages/vocabulary/VocabularyHub'))
const VocabLibrary = lazyPage(() => import('./pages/vocabulary/VocabLibrary'))
const VocabQuiz = lazyPage(() => import('./pages/vocabulary/VocabQuiz'))
const AddWord = lazyPage(() => import('./pages/vocabulary/AddWord'))
const VocabLearn = lazyPage(() => import('./pages/vocabulary/VocabLearn'))
const VocabRevise = lazyPage(() => import('./pages/vocabulary/VocabRevise'))
const ChecklistHome = lazyPage(() => import('./pages/checklist/ChecklistHome'))
const ChecklistDay = lazyPage(() => import('./pages/checklist/ChecklistDay'))
const ChecklistBanks = lazyPage(() => import('./pages/checklist/ChecklistBanks'))
const ChecklistPlay = lazyPage(() => import('./pages/checklist/ChecklistPlay'))
const EditorialHome = lazyPage(() => import('./pages/editorial/EditorialHome'))
const EditorialDay = lazyPage(() => import('./pages/editorial/EditorialDay'))
const EditorialStory = lazyPage(() => import('./pages/editorial/EditorialStory'))
const EditorialPlay = lazyPage(() => import('./pages/editorial/EditorialPlay'))
const EditorialBanks = lazyPage(() => import('./pages/editorial/EditorialBanks'))
const EditorialRevise = lazyPage(() => import('./pages/editorial/EditorialRevise'))
const EditorialGame = lazyPage(() => import('./pages/editorial/games/EditorialGame'))
const SubjectHome = lazyPage(() => import('./pages/englishSubject/SubjectHome'))
const SubjectTopic = lazyPage(() => import('./pages/englishSubject/TopicPage'))
const SubjectPractice = lazyPage(() => import('./pages/englishSubject/TopicPractice'))
const SubjectGame = lazyPage(() => import('./pages/englishSubject/SubjectGame'))
const Dictionary = lazyPage(() => import('./pages/dictionary/Dictionary'))
const DictionaryFavourites = lazyPage(() => import('./pages/dictionary/DictionaryFavourites'))
const ConfusingHub = lazyPage(() => import('./pages/confusing/ConfusingHub'))
const ConfusingLearn = lazyPage(() => import('./pages/confusing/ConfusingLearn'))
const ConfusingLibrary = lazyPage(() => import('./pages/confusing/ConfusingLibrary'))
const ConfusingRevise = lazyPage(() => import('./pages/confusing/ConfusingRevise'))
const VerbFormsList = lazyPage(() => import('./pages/englishSubject/VerbFormsList'))
const VerbGame = lazyPage(() => import('./pages/englishSubject/VerbGame'))
const TagGame = lazyPage(() => import('./pages/englishSubject/TagGame'))
const PerfectionHome = lazyPage(() => import('./pages/perfection/PerfectionHome'))
const PerfectionDay = lazyPage(() => import('./pages/perfection/PerfectionDay'))
const PerfectionPlay = lazyPage(() => import('./pages/perfection/PerfectionPlay'))
const PerfectionBank = lazyPage(() => import('./pages/perfection/PerfectionBank'))
const PerfectionRevise = lazyPage(() => import('./pages/perfection/PerfectionRevise'))
const PerfectionGame = lazyPage(() => import('./pages/perfection/PerfectionGame'))
const IdiomsHub = lazyPage(() => import('./pages/idioms/IdiomsHub'))
const IdiomLibrary = lazyPage(() => import('./pages/idioms/IdiomLibrary'))
const IdiomQuiz = lazyPage(() => import('./pages/idioms/IdiomQuiz'))
const AddIdiom = lazyPage(() => import('./pages/idioms/AddIdiom'))
const IdiomsLearn = lazyPage(() => import('./pages/idioms/IdiomsLearn'))
const IdiomsRevise = lazyPage(() => import('./pages/idioms/IdiomsRevise'))
const OneWordHub = lazyPage(() => import('./pages/onewordsub/OneWordHub'))
const OneWordLibrary = lazyPage(() => import('./pages/onewordsub/OneWordLibrary'))
const OneWordQuiz = lazyPage(() => import('./pages/onewordsub/OneWordQuiz'))
const AddOneWord = lazyPage(() => import('./pages/onewordsub/AddOneWord'))
const OneWordLearn = lazyPage(() => import('./pages/onewordsub/OneWordLearn'))
const OneWordRevise = lazyPage(() => import('./pages/onewordsub/OneWordRevise'))
const PhrasalVerbsHub = lazyPage(() => import('./pages/phrasalverbs/PhrasalVerbsHub'))
const PhrasalVerbsLibrary = lazyPage(() => import('./pages/phrasalverbs/PhrasalVerbsLibrary'))
const PhrasalVerbsQuiz = lazyPage(() => import('./pages/phrasalverbs/PhrasalVerbsQuiz'))
const AddPhrasalVerb = lazyPage(() => import('./pages/phrasalverbs/AddPhrasalVerb'))
const PhrasalVerbsLearn = lazyPage(() => import('./pages/phrasalverbs/PhrasalVerbsLearn'))
const PhrasalVerbsRevise = lazyPage(() => import('./pages/phrasalverbs/PhrasalVerbsRevise'))
const SynonymsHub = lazyPage(() => import('./pages/synonyms/SynonymsHub'))
const SynonymsQuiz = lazyPage(() => import('./pages/synonyms/SynonymsQuiz'))
const AntonymsHub = lazyPage(() => import('./pages/antonyms/AntonymsHub'))
const AntonymsQuiz = lazyPage(() => import('./pages/antonyms/AntonymsQuiz'))
const MnemonicHub = lazyPage(() => import('./pages/mnemonic/MnemonicHub'))
const MnemonicLearn = lazyPage(() => import('./pages/mnemonic/MnemonicLearn'))
const MnemonicLibrary = lazyPage(() => import('./pages/mnemonic/MnemonicLibrary'))
const MnemonicRevise = lazyPage(() => import('./pages/mnemonic/MnemonicRevise'))
const RootHub = lazyPage(() => import('./pages/rootWords/RootHub'))
const RootLearn = lazyPage(() => import('./pages/rootWords/RootLearn'))
const RootLibrary = lazyPage(() => import('./pages/rootWords/RootLibrary'))
const RootRevise = lazyPage(() => import('./pages/rootWords/RootRevise'))
const HinduHub = lazyPage(() => import('./pages/hindu/HinduHub'))
const HinduLearn = lazyPage(() => import('./pages/hindu/HinduLearn'))
const HinduLibrary = lazyPage(() => import('./pages/hindu/HinduLibrary'))
const HinduPractice = lazyPage(() => import('./pages/hindu/HinduPractice'))
const ColumnMatch = lazyPage(() => import('./pages/games/ColumnMatch'))
const WordSequence = lazyPage(() => import('./pages/games/WordSequence'))
const WordUsageHub = lazyPage(() => import('./pages/wordusage/WordUsageHub'))
const WordUsagePlay = lazyPage(() => import('./pages/wordusage/WordUsagePlay'))
const WordUsageLibrary = lazyPage(() => import('./pages/wordusage/WordUsageLibrary'))
const WordBankLibrary = lazyPage(() => import('./pages/wordbank/WordBankLibrary'))
const AddWordBankEntry = lazyPage(() => import('./pages/wordbank/AddWordBankEntry'))
const PhraseRearrangement = lazyPage(() => import('./pages/games/PhraseRearrangement'))
const Fillers = lazyPage(() => import('./pages/games/Fillers'))
const ErrorDetection = lazyPage(() => import('./pages/games/ErrorDetection'))
const ClozeTest = lazyPage(() => import('./pages/games/ClozeTest'))
const ParaJumble = lazyPage(() => import('./pages/games/ParaJumble'))
const SentenceImprovement = lazyPage(() => import('./pages/games/SentenceImprovement'))
const LcmHcfSimplification = lazyPage(() => import('./pages/games/LcmHcfSimplification'))
const GrammarHub = lazyPage(() => import('./pages/grammar/GrammarHub'))
const DescriptiveHub = lazyPage(() => import('./pages/descriptive/DescriptiveHub'))
const DescriptivePyq = lazyPage(() => import('./pages/descriptive/DescriptivePyq'))
const DescriptiveGuide = lazyPage(() => import('./pages/descriptive/DescriptiveGuide'))
const DescriptivePractice = lazyPage(() => import('./pages/descriptive/DescriptivePractice'))
const DescriptiveWrite = lazyPage(() => import('./pages/descriptive/DescriptiveWrite'))
const DescriptiveMock = lazyPage(() => import('./pages/descriptive/DescriptiveMock'))
const RuleLab = lazyPage(() => import('./pages/grammar/RuleLab'))
const RuleCard = lazyPage(() => import('./pages/grammar/RuleCard'))
const SpotTheRule = lazyPage(() => import('./pages/grammar/SpotTheRule'))
const MasteryMap = lazyPage(() => import('./pages/grammar/MasteryMap'))
const FixIt = lazyPage(() => import('./pages/grammar/FixIt'))
const RuleDuel = lazyPage(() => import('./pages/grammar/RuleDuel'))
const RuleSort = lazyPage(() => import('./pages/grammar/RuleSort'))
const FreshSentences = lazyPage(() => import('./pages/grammar/FreshSentences'))
const MistakeOrNot = lazyPage(() => import('./pages/grammar/MistakeOrNot'))
const MyWordsHub = lazyPage(() => import('./pages/myWords/MyWordsHub'))
const MyWordsDaily = lazyPage(() => import('./pages/myWords/DailyReview'))
const MyWordsFill = lazyPage(() => import('./pages/myWords/FillBlank'))
const MyWordsMatch = lazyPage(() => import('./pages/myWords/MatchPairs'))
const MyWordsUsage = lazyPage(() => import('./pages/myWords/UseItRight'))
const MocksHome = lazyPage(() => import('./pages/mocks/MocksHome'))
const MockExam = lazyPage(() => import('./pages/mocks/MockExam'))
const MockLaunch = lazyPage(() => import('./pages/mocks/MockLaunch'))
const MockTest = lazyPage(() => import('./pages/mocks/MockTest'))
const MockResult = lazyPage(() => import('./pages/mocks/MockResult'))
const MockHistory = lazyPage(() => import('./pages/mocks/MockHistory'))
const GeneralAwareness = lazyPage(() => import('./pages/GeneralAwareness'))
const BookGate = lazyPage(() => import('./pages/awareness/BookGate'))
const BookHub = lazyPage(() => import('./pages/awareness/BookHub'))
const BookIndex = lazyPage(() => import('./pages/awareness/BookIndex'))
const ChapterPage = lazyPage(() => import('./pages/awareness/ChapterPage'))
const QuestionBankPage = lazyPage(() => import('./pages/awareness/QuestionBankPage'))
const CaQuiz = lazyPage(() => import('./pages/awareness/CaQuiz'))
const MindMapsPage = lazyPage(() => import('./pages/awareness/MindMapsPage'))
const GuessState = lazyPage(() => import('./pages/awareness/GuessState'))
const IndiaMapGame = lazyPage(() => import('./pages/awareness/IndiaMapGame'))
const CurrentAffairsHub = lazyPage(() => import('./pages/awareness/currentAffairs/CurrentAffairsHub'))
const CaDayPage = lazyPage(() => import('./pages/awareness/currentAffairs/CaDayPage'))
const CaPlay = lazyPage(() => import('./pages/awareness/currentAffairs/CaPlay'))
const ExamBankHub = lazyPage(() => import('./pages/awareness/exam/ExamBankHub'))
const ExamBankBrowse = lazyPage(() => import('./pages/awareness/exam/ExamBankBrowse'))
const ExamDaily = lazyPage(() => import('./pages/awareness/exam/ExamDaily'))
const ExamPractice = lazyPage(() => import('./pages/awareness/exam/ExamPractice'))
const GaPyqHub = lazyPage(() => import('./pages/awareness/gaPyq/GaPyqHub'))
const GaPyqBank = lazyPage(() => import('./pages/awareness/gaPyq/GaPyqBank'))
const GaPyqRevise = lazyPage(() => import('./pages/awareness/gaPyq/GaPyqRevise'))
const PyqHub = lazyPage(() => import('./pages/awareness/pyq/PyqHub'))
const PyqBrowse = lazyPage(() => import('./pages/awareness/pyq/PyqBrowse'))
const PyqPlay = lazyPage(() => import('./pages/awareness/pyq/PyqPlay'))
const DailyHome = lazyPage(() => import('./pages/daily/DailyHome'))
const DailyQuiz = lazyPage(() => import('./pages/daily/DailyQuiz'))
const TypingHub = lazyPage(() => import('./pages/typing/TypingHub'))
const TypingPlay = lazyPage(() => import('./pages/typing/TypingPlay'))

/** Every page, as <Route> elements: rendered by <Routes>, and read by LinkPrefetch to find a link's page. */
const routeTree = (
  <>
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
          <Route path="/maths/pyq" element={<QuantPyqHub />} />
          <Route path="/maths/pyq/:exam" element={<QuantPyqList />} />
          <Route path="/maths/pyq/:exam/practice" element={<QuantPyqPractice />} />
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
          <Route path="/reasoning/pyq" element={<ReasoningPyqBank />} />
          <Route path="/reasoning/pyq/practice" element={<ReasoningPyqPractice />} />
          <Route path="/quant/bank" element={<QuestionBank />} />
          <Route path="/quant/bank/add" element={<AddQuestion />} />
          <Route path="/quant/bank/q/:id" element={<QuestionPlay />} />
          <Route path="/quant/divisibility" element={<Divisibility />} />
          <Route path="/quant/percent-degree" element={<PercentDegree />} />
          <Route path="/english" element={<English />} />
          <Route path="/english/subject" element={<SubjectHome />} />
          <Route path="/english/subject/game" element={<SubjectGame />} />
          <Route path="/english/subject/question-tags/game" element={<TagGame />} />
          <Route path="/english/subject/verb-forms/list" element={<VerbFormsList />} />
          <Route path="/english/subject/verb-forms/game" element={<VerbGame />} />
          <Route path="/english/dictionary" element={<Dictionary />} />
          <Route path="/english/dictionary/favourites" element={<DictionaryFavourites />} />
          <Route path="/english/confusing-words" element={<ConfusingHub />} />
          <Route path="/english/confusing-words/learn" element={<ConfusingLearn />} />
          <Route path="/english/confusing-words/library" element={<ConfusingLibrary />} />
          <Route path="/english/confusing-words/revise" element={<ConfusingRevise />} />
          <Route path="/english/confusing-words/rules" element={<SubjectTopic topicId="confusing-words" />} />
          <Route path="/english/confusing-words/practice" element={<SubjectPractice topicId="confusing-words" />} />
          {/* it was a Learn English chapter at first */}
          <Route path="/english/subject/confusing-words/*" element={<Navigate to="/english/confusing-words" replace />} />
          <Route path="/english/subject/:topic" element={<SubjectTopic />} />
          <Route path="/english/subject/:topic/practice" element={<SubjectPractice />} />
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
          <Route path="/english/daily-editorial" element={<EditorialHome />} />
          <Route path="/english/daily-editorial/play" element={<EditorialPlay />} />
          <Route path="/english/daily-editorial/revise" element={<EditorialRevise />} />
          <Route path="/english/daily-editorial/games" element={<EditorialGame />} />
          <Route path="/english/daily-editorial/games/:game" element={<EditorialGame />} />
          <Route path="/english/daily-editorial/banks" element={<EditorialBanks />} />
          <Route path="/english/daily-editorial/banks/:bank" element={<EditorialBanks />} />
          <Route path="/english/daily-editorial/:date" element={<EditorialDay />} />
          <Route path="/english/daily-editorial/:date/story" element={<EditorialStory />} />
          <Route path="/english/perfection-vocab" element={<PerfectionHome />} />
          <Route path="/english/perfection-vocab/play" element={<PerfectionPlay />} />
          <Route path="/english/perfection-vocab/revise" element={<PerfectionRevise />} />
          <Route path="/english/perfection-vocab/games" element={<PerfectionGame />} />
          <Route path="/english/perfection-vocab/games/:game" element={<PerfectionGame />} />
          <Route path="/english/perfection-vocab/bank" element={<PerfectionBank />} />
          <Route path="/english/perfection-vocab/:date" element={<PerfectionDay />} />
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
          <Route path="/english/root-words" element={<RootHub />} />
          <Route path="/english/root-words/learn" element={<RootLearn />} />
          <Route path="/english/root-words/library" element={<RootLibrary />} />
          <Route path="/english/root-words/revise" element={<RootRevise />} />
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
          <Route path="/general-awareness/previous-years" element={<GaPyqHub />} />
          <Route path="/general-awareness/previous-years/bank" element={<GaPyqBank />} />
          <Route path="/general-awareness/previous-years/revise" element={<GaPyqRevise />} />
          <Route path="/general-awareness/india-map" element={<IndiaMapGame />} />
          <Route path="/general-awareness/current-affairs" element={<CurrentAffairsHub />} />
          <Route path="/general-awareness/current-affairs/day/:date" element={<CaDayPage />} />
          <Route path="/general-awareness/current-affairs/play" element={<CaPlay />} />
          <Route path="/general-awareness/banking/exam-bank" element={<ExamBankHub />} />
          <Route path="/general-awareness/banking/exam-bank/browse" element={<ExamBankBrowse />} />
          <Route path="/general-awareness/banking/exam-bank/daily" element={<ExamDaily />} />
          <Route path="/general-awareness/banking/exam-bank/practice" element={<ExamPractice />} />
          <Route path="/general-awareness/banking/previous-year" element={<PyqHub />} />
          <Route path="/general-awareness/banking/previous-year/browse" element={<PyqBrowse />} />
          <Route path="/general-awareness/banking/previous-year/play" element={<PyqPlay />} />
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
  </>
)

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
      <Routes>{routeTree}</Routes>
      <LinkPrefetch routes={routeTree} />
      </SyncRefresh>
        </Suspense>
      </ErrorBoundary>
      </AuthProvider>
    </HashRouter>
  )
}
