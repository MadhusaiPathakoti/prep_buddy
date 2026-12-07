/**
 * Four-letter words that are the ONLY everyday English word their letters can make (FISH: no other word uses F, I, S, H once each).
 * The "Letters of a word" questions of the Meaningful Words game use these letter sets for the "exactly one word" answers, so the list is
 * kept short and cautious: a word is left out if another common word can be made from its letters (GOAT/TOGA, SURF/FURS, TOLD/DOLT,
 * WIRE/WEIR, ROCK/CORK, PLUG/GULP, RAMP/PRAM, SKIP/KIPS ...).
 * `scripts/verify-pick-letters.ts` checks that none of these letter sets also appears in the multi-word lists.
 */
const WORDS = `
APEX AREA BALD BALL BAND BASH BEEF BELL BEND BILL BIND BOLD BOMB BOND BOSS BULL BURN CAGE CAKE CALF CAVE CHEF COLD COPY CORD CUBE CULT CURL
CUTE DASH DATA DIRT DOCK DOLL DUMB DULL EASE FACT FAIL FAKE FALL FILL FILM FIND FIRM FISH FLAG FLAT FLEW FLIP FOAM FOLD FORK FROG FUND GANG
GIFT GIRL GLAD GLOW GOLD GOLF GOWN GRIM GRIP GROW HALF HALL HANG HARM HAUL HELP HERB HOLD HOLY HOME HOOD HORN HUGE HUNG HUNT HUSH JOIN JUST
KEPT KNEW KNOW LAMB LAND LEND LIFT LOFT LONG LUNG MARK MASS MATH MILD MIND MUCH MUST NECK NEXT NORM OWED PACK PICK PLUS POND PONY PULL PUMP
QUIT RACK SACK SICK SILK SOFT SUCH TACK TALK TALL TASK TICK TOMB TYPE UGLY WALL WEEK WILD WIND WINE WING WOKE WOOL WORN
`

export const PICK_SINGLE_WORDS: string[] = [...new Set(WORDS.split(/\s+/).filter(Boolean))]
