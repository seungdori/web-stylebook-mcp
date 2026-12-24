import type { CatalogStyle } from '../types.js';
import type { CatalogRepository } from '../catalog/repository.js';
import { groundMode, styleMoods } from '../structure/guidance.js';

/** What a constraint can ask of a style. The first four are the catalog's own constraint ids, whose risks they match. */
export const RISK_NEEDS = ['reduced-motion-required', 'high-contrast-required', 'no-decoration', 'keyboard-first'] as const;
export type ConstraintNeed = (typeof RISK_NEEDS)[number] | 'dark-mode' | 'light-mode';
export interface ReadConstraint {
  /** The caller's words. */
  text: string;
  needs: ConstraintNeed[];
}

const NOUN = '(?:mode|theme|themed|background|ui|screen|모드|테마|배경|화면|モード|テーマ|背景|画面)s?';
/**
 * Constraints are read by a closed vocabulary: a clause counts only when every word in it is listed below. "Dark mode
 * required" is, "no pure black in dark mode" is not, so the second is handed back to the caller instead of being read as
 * a refusal of dark mode. Terms are regular expression alternatives; a space also matches none, because Korean spacing
 * varies.
 *
 * "Before" words act on the subject after them ("no animation"), "after" words on the one before ("애니메이션 금지").
 */
const VOCABULARY = {
  dark: `dark|night(?= ${NOUN})|다크|어두운|어둡게|야간(?= ${NOUN})|ダーク|暗い|夜間(?=${NOUN})`,
  light: `light|라이트|밝은|밝게|주간(?= ${NOUN})|ライト|明るい`,
  /** Asking for one asks for the mode; refusing pure white says nothing about the mode. */
  black: `black(?= ${NOUN})|(?:검은|검정|블랙)(?= ${NOUN})|黒い?(?=${NOUN})`,
  white: `white(?= ${NOUN})|(?:흰|흰색|화이트)(?= ${NOUN})|白い?(?=${NOUN})`,
  motion: 'motion|animations?|동작|모션|애니메이션|움직임|動き|モーション|アニメーション',
  contrast: '(?:high|higher|strong|sufficient|enough|good|wcag aaa?) (?:colou?r )?contrast(?: text)?|(?:text |colou?r )?contrast ratio|contrast(?= (?:of )?(?:at least )?[0-9.]+ ?: ?1)|'
    + '고대비|(?:높은|충분한|강한|뚜렷한|wcag aaa?) (?:명도 |색상? )?대비|(?:명도|색상?) 대비|명암비|대비(?:가|를)? (?:높|충분)|(?:ハイ|高)コントラスト|コントラスト比|(?:高い|十分な|強い)コントラスト|コントラスト[がを]高',
  keyboard: 'keyboard|키보드(?:만으로|로)? 동작|키보드|キーボード',
  decoration: 'decorations?|decorative|ornaments?|ornamentation|장식|装飾|飾り',
  /** Names the need without a subject to reduce. */
  calm: 'vestibular(?: disorders?)?|視差効果を減らす',
  noBefore: "no|not|non|avoid|avoiding|without|never|exclude|excluding|remove|skip|forget|don't|do not|isn't|aren't|shouldn't|mustn't",
  noAfter: '(?:is |are )?not (?:allowed|acceptable|supported|wanted|permitted)|forbidden|prohibited|excluded|disallowed|banned|unsupported|'
    + '없(?:이|는|음|게|애기|앰|으면|어서는)|제외|금지|불가능?|안 (?:됨|돼요?|된다|됩니다|되|함|합니다|하면|쓰기|씀|쓰면)|(?:쓰지|사용하지|넣지|하지) (?:말 것|마세요|말아 주세요|않기|않음|않으면)|지원하지 (?:않음|않기)|말 것|마세요|말고|아닌|아님|피하기|피할 것|피함|피해 주세요|빼기|빼고|빼면|빠지면|뺄 것|빼 주세요|반대|미지원|끄기|지양|배제|'
    + 'なし|無し|ない(?:こと)?|ないと|なければ|ならない|困る|禁止|不可|避ける|避けて|除く|除外|以外|ng|非対応|だめ|ダメ|オフ|使わない|使用しない|入れない|しない',
  less: 'reduced?|reducing|reduces|reduction|less|low|minimal|minimi[sz]e|limit|limited|restrained|subtle|(?:to )?a minimum|sensitiv(?:e|ity)|'
    + '줄이기|줄임|줄여|줄인|감소|최소화|최소한|최소|제한|자제|절제|적게|민감|減らす|減らして|抑える|抑えた|抑えて|控えめ|控える|最小限|最小|軽減|低減|制限|少なめ|少なく|苦手',
  waived: "optional|(?:not|isn't|aren't) (?:strictly |really |a )?(?:required|needed|necessary|mandatory|essential|must|requirement|priority)|nice to have|no need(?: for| of)?|(?:don't|do not|doesn't|does not) (?:need|matter|require)|"
    + '선택 사항|선택|필수(?:가|는)? (?:아님|아니다|아닙니다|아니에요)|필요(?:는|가)? 없(?:음|다|습니다|어요)|필요(?:로)? 하지(?:는)? 않(?:음|다|습니다|아요)|없어도 (?:됨|돼요?|된다|됩니다|괜찮음|괜찮아요|괜찮습니다|무방함|상관없음)|(?:안 해도|하지 않아도) (?:됨|돼요?|된다|됩니다)|불필요(?:함|합니다)?|있으면 좋음|'
    + '不要|任意|必須(?:では|じゃ)(?:ない|ありません)|必要(?:は|が|では|じゃ)?(?:ない|ありません)|必要とし(?:ない|ません)|(?:し)?なくて(?:も)?(?:いい|よい|良い|可)|なくても|なしでも(?:いい|よい|良い|可)?',
  /** "Unnecessary animation" says which animation to leave out; "animation is unnecessary" waives it. */
  needless: 'unnecessary|needless|gratuitous|불필요한|필요 없는|쓸데없는|의미 없는|不要な|無駄な|無意味な',
  either: 'or|또는|이나|거나|または|もしくは|か',
  /** "Not only dark mode" is about both modes and names one. */
  unclear: 'not (?:only|just)|뿐만? 아니라|だけで(?:は)?なく',
  toggle: 'toggle|switch|switcher|전환|切り替え',
  /** What a color mode is of. "Light and fast" names none. */
  surface: 'modes?|themes?|themed|ui|palettes?|backgrounds?|interface|appearance|(?:colou?r )?schemes?|screens?|모드|테마|화면|배경|팔레트|톤|인터페이스|モード|テーマ|画面|背景|配色',
  only: 'only|전용|만|専用|のみ|だけ',
  /** "Dark mode is not the default" leaves dark mode allowed. */
  base: 'default|first|기본(?:값|으로)?|우선|デフォルト|基本|優先',
  needed: 'needs?|required?|requires|requirement|mandatory|essential|necessary|not optional|필수(?:적|로|인|의|입니다)?|필요(?:함|합니다|해요)?|必須|必要',
  must: 'must|should|shall|want|해야|되어야|있어야|있으면 좋겠(?:어요|습니다|음)|(?:만들어|해)? ?(?:주세요|줘요?)|(?:して|作って|つくって)?ください',
  /** Joins subjects that may share a refusal. */
  sep: 'and|[,/&+·・、]|와|과|및|그리고|と',
  /** Requirements that say nothing about the ones beside them. They are handed back, never dropped. */
  neutral: 'wcag(?: 2\\.[0-2])?(?: aaa?)?|korean|english|japanese|copy|mobile|responsive|한국어|영어|일본어|카피|문구|모바일|반응형|日本語|英語|韓国語|コピー|モバイル|レスポンシブ',
  filler: 'a|an|the|we|i|our|your|my|it|please|be|is|are|have|has|for|in|on|of|by|to|via|with|at least|also|always|both|all|every|users?|people|friendly|work|works|'
    + 'support(?:s|ed|ing)?|provide|includes?|offer|use|uses|using|prefers?|preferred|respects?|honou?r|follow|ensure|keep|ship|'
    + 'colou?rs?|settings?|fully?|heavy|excessive|flashy|navigable|navigation|accessible|accessibility|operable|operation|usable|access|minimum|elements?|graphics|effects|purely|[0-9.]+ ?: ?1|'
    + '은|는|이|가|을|를|도|의|에|에서|로|으로|만으로|색상|색|함|합니다|해|해요|하기|사용|쓰기|쓰면|적용|모두|둘 다|모든|기능|사용자(?:를)?|위해|위한|꼭|반드시|있음|함께|요소|효과|과한|과도한|화려한|조작(?:할 수)?|가능(?:해야)?|탐색|접근(?:성)?|완전히|이상|유지|확보|준수|대응|설정|존중|배려|게|하게|깔끔하게|심플하게|'
    + '지원(?:함|합니다|해야|할 것)?|만들기|제작|할 것|제공|'
    + 'は|が|を|の|も|に|で|する|して|こと|です|ます|使用|使う|両方|すべて|全て|ユーザー|向け|操作|可能|できる|ナビゲーション|アクセス|完全|過度な|派手な|要素|効果|配慮|設定|尊重|必ず|常に|以上|シンプルに|対応|サポート|提供|作って|つくって',
} as const;
type Word = keyof typeof VOCABULARY;

/** One pattern source per term: split on the "|" between terms, not inside a group; Latin terms match whole words. */
const termsOf = (list: string) => list.split(/\|(?![^(]*\))/).sort((a, b) => b.length - a.length).map((term) => {
  const spaced = term.replace(/ (?!\?)/g, '\\s*');
  return /^(?:\(\?:)?[a-z0-9]/.test(term) ? `(?<![a-z0-9])(?:${spaced})(?![a-z0-9])` : spaced;
});
const LEXICON = (Object.entries(VOCABULARY) as Array<[Word, string]>).map(([word, list]) => ({ word, patterns: termsOf(list).map((term) => new RegExp(term, 'y')) }));

/** "Darkmode" is two words; hyphens join words the vocabulary lists apart. */
const plain = (text: string) => text.toLowerCase().replace(/[’`]/g, "'").replace(/[-_]+/g, ' ').replace(/\b(dark|light|night)(?=(?:mode|theme)s?\b)/g, '$1 ');

/** The kinds of the words in a clause, or undefined when one of them is not in the vocabulary. */
function wordsOf(clause: string): Word[] | undefined {
  const text = plain(clause);
  const out: Word[] = [];
  for (let at = 0; at < text.length;) {
    if (/[\s.!?:"'()~*•]/.test(text[at]!)) { at++; continue; }
    let longest = 0;
    let kind: Word | undefined;
    for (const { word, patterns } of LEXICON) {
      for (const pattern of patterns) {
        pattern.lastIndex = at;
        const length = pattern.exec(text)?.[0].length ?? 0;
        if (length > longest) { longest = length; kind = word; }
      }
    }
    if (!kind) return undefined;
    out.push(kind);
    at += longest;
  }
  return out;
}

const SUBJECTS = ['dark', 'light', 'black', 'white', 'motion', 'contrast', 'keyboard', 'decoration', 'calm'] as const;
type Subject = (typeof SUBJECTS)[number];
const isSubject = (word: Word): word is Subject => (SUBJECTS as readonly Word[]).includes(word);
const MODE_OF: Partial<Record<Word, 'dark' | 'light'>> = { dark: 'dark', black: 'dark', light: 'light', white: 'light' };
const REDUCIBLE: readonly Word[] = ['motion', 'decoration', 'calm'];
/** Words that turn or drop what they act on. */
const TURNS: readonly Word[] = ['noBefore', 'noAfter', 'waived', 'needless', 'less'];
/** Words that ask for their subject outright. */
const STATES: readonly Word[] = ['needed', 'must'];
const count = (words: Word[], word: Word) => words.filter((w) => w === word).length;

/** One subject of a clause and what is said of it. `states`: its own words say what is wanted, whatever a neighbor says. `ahead`: the refusal stands before it, so it may also reach what follows. */
interface Claim { subject: Subject; refused: boolean; waived: boolean; less: boolean; states: boolean; ahead: boolean }

/** The claims between two separators, or undefined when a word has no subject on the side it acts on. */
function claimsOf(words: Word[]): Claim[] | undefined {
  const at = words.flatMap((word, i) => (isSubject(word) ? [i] : []));
  if (!at.length) return words.some((word) => TURNS.includes(word)) ? undefined : [];
  const claims: Claim[] = [];
  for (const [n, i] of at.entries()) {
    const [first, last] = [n === 0, n === at.length - 1];
    const before = words.slice(first ? 0 : at[n - 1]! + 1, i);
    const after = words.slice(i + 1, at[n + 1]);
    // "Dark mode - no", "Forbidden: dark mode", "dark mode optional light mode".
    if ((first && before.includes('noAfter')) || (last && after.includes('noBefore')) || (!last && after.includes('waived'))) return undefined;
    const subject = words[i] as Subject;
    const lessBefore = before.includes('less') && (first || !REDUCIBLE.includes(words[at[n - 1]!]!));
    const lessAfter = after.includes('less') && (last || !REDUCIBLE.includes(words[at[n + 1]!]!));
    const less = REDUCIBLE.includes(subject) ? before.includes('less') || after.includes('less') : lessBefore || lessAfter;
    // "Never ship without dark mode" refuses twice, so it asks for one.
    const refusals = count(before, 'noBefore') + count(after, 'noAfter');
    const refused = refusals % 2 === 1;
    const waived = before.includes('waived') || after.includes('waived') || after.includes('needless');
    // Refusing a need ("no dark mode required") or a default is not refusing the thing.
    const need = after.includes('needed') || before.slice(first ? 0 : before.lastIndexOf('noBefore') + 1).includes('needed');
    if ((refused && need) || ((refused || waived) && (before.includes('base') || after.includes('base')))) return undefined;
    if (refused && (subject === 'black' || subject === 'white' || words.includes('toggle'))) return undefined;
    if (before.includes('needless') && !refused && !less) return undefined;
    claims.push({ subject, refused, waived, less, states: refusals > 0 || [...before, ...after].some((word) => STATES.includes(word)), ahead: before.includes('noBefore') });
  }
  return claims;
}

function needOf({ subject, refused, less }: Claim): ConstraintNeed | undefined {
  const mode = MODE_OF[subject];
  if (mode) return less ? undefined : (mode === 'dark') !== refused ? 'dark-mode' : 'light-mode';
  if (subject === 'motion' || subject === 'decoration') return refused === less ? undefined : subject === 'motion' ? 'reduced-motion-required' : 'no-decoration';
  if (refused || (less && subject !== 'calm')) return undefined;
  return subject === 'contrast' ? 'high-contrast-required' : subject === 'keyboard' ? 'keyboard-first' : 'reduced-motion-required';
}

/** "Light or dark mode" accepts either; "no animation or decoration" refuses both. */
function needsOfEither(words: Word[]): ConstraintNeed[] | undefined {
  const subjects = words.filter(isSubject);
  const modes = subjects.flatMap((subject) => MODE_OF[subject] ?? []);
  if (!words.some((word) => TURNS.includes(word))) return modes.length === 2 && subjects.length === 2 && modes[0] !== modes[1] ? [] : undefined;
  const lead = count(words.slice(0, words.findIndex(isSubject)), 'noBefore');
  const close = count(words.slice(words.lastIndexOf(subjects.at(-1)!)), 'noAfter');
  if (modes.length || lead + close !== 1 || words.filter((word) => TURNS.includes(word)).length !== 1) return undefined;
  const needs = subjects.map((subject) => needOf({ subject, refused: true, waived: false, less: false, states: false, ahead: false }));
  return needs.includes(undefined) ? undefined : (needs as ConstraintNeed[]);
}

/**
 * What one clause asks for: [] when it only waives or allows, undefined when it cannot be read with confidence. Beside a
 * clause that refuses (`refused`) or was not understood (`unknown`), every subject must state its own need.
 */
function needsOf(words: Word[] | undefined, isWhole: boolean, beside?: 'refused' | 'unknown'): ConstraintNeed[] | undefined {
  if (!words?.some(isSubject) || words.includes('neutral')) return undefined;
  const modes = new Set(words.flatMap((word) => MODE_OF[word] ?? []));
  if (modes.size === 1 && !words.some((word) => word === 'surface' || word === 'only' || word === 'base') && !(isWhole && words.length === 1)) return undefined;
  if (words.includes('either')) return needsOfEither(words);
  const parts: Word[][] = [[]];
  for (const word of words) word === 'sep' ? parts.push([]) : parts.at(-1)!.push(word);
  const read = parts.map(claimsOf);
  if (read.includes(undefined)) return undefined;
  const claims = (read as Claim[][]).flat();
  if (beside && claims.some((claim) => !claim.states && !claim.waived && !(claim.less && beside === 'refused'))) return undefined;
  for (const [j, turned] of claims.entries()) {
    if (!turned.refused && !turned.waived) continue;
    // "Dark backgrounds and animation are forbidden" may refuse both. Only the other color mode is a contrast.
    const reach = turned.waived ? claims : turned.ahead ? claims.slice(j + 1) : claims.slice(0, j);
    const contrast = (other: Claim) => !turned.waived && MODE_OF[turned.subject] && MODE_OF[other.subject] && MODE_OF[turned.subject] !== MODE_OF[other.subject];
    if (reach.some((other) => !other.refused && !other.waived && !other.less && !other.states && !contrast(other))) return undefined;
    if (claims.some((other) => other.refused !== turned.refused && MODE_OF[other.subject] && MODE_OF[other.subject] === MODE_OF[turned.subject])) return undefined;
  }
  const needs = claims.filter((claim) => !claim.waived).map(needOf);
  return needs.includes(undefined) ? undefined : (needs as ConstraintNeed[]);
}

const MODE_WORD = '(?:dark|light|night|다크|라이트|어두운|밝은|ダーク|ライト|暗い|明るい)';
const SENTENCE_END = /。|(?<!\d)\.\s|\sbut\s|\s?하지만\s?/i;
/** Commas and "and" end a clause, except between two color modes: "light and dark mode" shares its noun. */
const CLAUSE_END = new RegExp(`[;\\n]|(?<!${MODE_WORD}\\s?(?:${NOUN})?\\s?)(?:[,、&+]|\\sand\\s|\\s및\\s|\\s?그리고\\s?)|(?:[,、&+]|\\sand\\s|\\s및\\s|\\s?그리고\\s?)(?!\\s*${MODE_WORD})`, 'i');
const REFUSES_ON = new RegExp(termsOf(VOCABULARY.noBefore).join('|'));
/** Refusals that close a list ("그라디언트, 어두운 배경, 그림자 금지"); "없이" and "なし" stay with their own noun. */
const REFUSES_BACK = /\bnot (?:allowed|acceptable|supported|wanted|permitted)|forbidden|prohibited|excluded|disallowed|banned|금지|제외|불가|지양|배제|피하|피할|피해|빼|뺄|안 ?(?:됨|돼|된|됩)|마세요|말 ?것|반대|禁止|不可|避け|除|\bng\b|だめ|ダメ|使わない|しない/;

interface ReadClause { clause: string; words: Word[] | undefined; needs: ConstraintNeed[] | undefined }

/**
 * Reads a text clause by clause. What a clause says can be turned by its neighbors ("no gradients, dark backgrounds",
 * "dark backgrounds and gradients should be avoided"), so one that only names its subject counts only beside clauses
 * that were understood and neither refuse nor waive anything. "Dark mode required" says for itself what it wants and always counts.
 */
function readClauses(text: string, sentenceEnd: RegExp, isConstraint: boolean): ReadClause[] {
  const sentences = text.split(sentenceEnd).filter((sentence) => sentence?.trim()).map((sentence) => sentence.split(CLAUSE_END).map((clause) => clause.trim()).filter(Boolean));
  // The sentences of a description are about different things; a constraint is about one.
  const groups = isConstraint ? [sentences.flat()] : sentences;
  const read = groups.flatMap((group) => {
    const clauses = group.map((clause) => {
      const words = wordsOf(clause);
      const needs = needsOf(words, isConstraint && group.length === 1);
      return { clause, words, needs, understood: words !== undefined && (needs !== undefined || !words.some(isSubject)) };
    });
    return clauses.map((it, i): ReadClause => {
      const others = clauses.filter((other) => other !== it);
      const unknown = others.some((other) => !other.understood);
      const refused = (others.some(({ words }) => words?.includes('waived')) || clauses.slice(0, i).some(({ clause }) => REFUSES_ON.test(plain(clause)))
        || clauses.slice(i + 1).some(({ clause }) => REFUSES_BACK.test(plain(clause))));
      return { clause: it.clause, words: it.words, needs: unknown || refused ? needsOf(it.words, false, unknown ? 'unknown' : 'refused') : it.needs };
    });
  });
  // "Dark mode? No." and "Dark mode. Not required." answer another clause; which one is a guess.
  const answers = read.some(({ words }) => words && !words.some(isSubject) && words.some((word) => TURNS.includes(word)));
  if (answers || UNCLEAR.test(plain(text))) return read.map((clause) => ({ ...clause, needs: undefined }));
  // "Dark backgrounds, no dark mode" asks for a mode and refuses it.
  const names = ({ words }: ReadClause, need: ConstraintNeed) => words!.some((word) => MODE_OF[word] === need.replace('-mode', ''));
  const opposed = (['dark-mode', 'light-mode'] as const).some((need, i, modes) =>
    read.some((it) => it.needs?.includes(need) && names(it, need)) && read.some((it) => it.needs?.includes(modes[1 - i]!) && !names(it, modes[1 - i]!)));
  return opposed ? read.map((it) => (it.needs?.some((need) => need === 'dark-mode' || need === 'light-mode') ? { ...it, needs: undefined } : it)) : read;
}
const UNCLEAR = new RegExp(termsOf(VOCABULARY.unclear).join('|'));

/**
 * What a constraint asks of a style, clause by clause, and the clauses that could not be used ("WCAG AA", "single
 * index.html"), in the caller's words.
 */
export function readConstraint(raw: string): { needs: ConstraintNeed[]; unread: string[] } {
  const read = readClauses(raw.normalize('NFKC'), SENTENCE_END, true);
  const unread = read.filter(({ needs }) => !needs).map(({ clause }) => clause);
  return { needs: [...new Set(read.flatMap(({ needs }) => needs ?? []))], unread: unread.length === read.length ? [raw] : unread };
}

/** In a description the mode may close the sentence ("Analytics tool with a dark theme") or open it ("다크 모드가 필수인 대시보드"). */
const DESCRIPTION_END = new RegExp(`${SENTENCE_END.source}|\\s(?=(?:with|in)\\s(?:an? |the |both )?${MODE_WORD})|(?<=필수인|필수의|必須の)(?!\\s*(?:것|게|건|わけ|もの))`, 'i');

/**
 * The color modes a product description asks for in a clause of its own ("Analytics tool, dark mode required"). A
 * product about dark mode ("an extension that adds dark mode to any website") says nothing about its own page.
 */
export function describedColorModes(text: string): ReadConstraint | undefined {
  const normal = text.normalize('NFKC');
  const refused = REFUSES_ON.test(plain(normal));
  const read = readClauses(normal, DESCRIPTION_END, false)
    .map(({ clause, words, needs }) => ({ clause, words, needs: (needs ?? []).filter((need) => need === 'dark-mode' || need === 'light-mode') }))
    .filter(({ words, needs }) => needs.length && (!refused || words!.some((word) => STATES.includes(word) || word === 'noBefore')));
  return read.length ? { text: read.map(({ clause }) => clause).join(', '), needs: [...new Set(read.flatMap(({ needs }) => needs))] } : undefined;
}

const NAMED_MODE = new RegExp(`${MODE_WORD}[\\s-]?${NOUN}`, 'i');

/** The first color mode a text names, whatever it says about it. */
export const namedColorMode = (text: string): string | undefined => NAMED_MODE.exec(text.normalize('NFKC'))?.[0];

/** False for a style without a contract: its modes are unknown, not missing. */
export function lacksMode(style: CatalogStyle, mode: 'dark' | 'light'): boolean {
  return style.visualContract !== undefined && style.visualContract.modes[mode] === undefined;
}

/** Whether neither the website nor any mood of the style is as light or dark as asked. */
const neverIn = (style: CatalogStyle, mode: 'dark' | 'light') => lacksMode(style, mode) && !styleMoods(style.id).some((mood) => groundMode(mood.colors.ground) === mode);

/** Whether a style breaks a need: a color mode by its moods and the website, everything else by the catalog's risk mapping. */
export function breaksNeed(need: ConstraintNeed, style: CatalogStyle, repo: CatalogRepository): { broken: boolean; hard: boolean } {
  if (need === 'dark-mode') return { broken: neverIn(style, 'dark'), hard: false };
  if (need === 'light-mode') return { broken: neverIn(style, 'light'), hard: false };
  const risks = new Set(style.recommendationFacets.risks.map((risk) => risk.toLowerCase()));
  const hits = repo.ontology.constraintMappings.filter((m) => m.constraint === need && m.matchesRisks.some((risk) => risks.has(risk.toLowerCase())));
  return { broken: hits.length > 0, hard: hits.some((m) => m.hardReject === 'ACCESSIBILITY_CONFLICT') };
}
