/**
 * "store" is a shop in "a pet store" and a verb in "store recipes". The ontology lists it as a name for commerce, so the
 * verb must go before a product type is read. Position decides. When it is unclear, "store" is no evidence of a shop:
 * reading a notes app as a shop gives it prices and a cart, while a missed shop only stays unnamed.
 */
const words = (list: string) => list.split(' ').join('|');

/** What follows a shop: nothing, punctuation, or a word about the shop or its page. Anything else is an object. */
const SHOP_GOES_ON = new RegExp(`^(?!\\s+(?:in\\s+(?:one|a\\s+single)\\s+place|in\\s+the\\s+cloud|at\\s+scale|with\\s+(?:confidence|ease))\\b)\\s*(?:$|[^\\sa-z0-9]|(?:${words(
  'website web site homepage page landing app mobile online for with that which in on at of near is are where selling by from to '
  + 'and or front owner owners manager managers management locator finder directory hours dashboard admin analytics catalog '
  + 'catalogue checkout builder menu lookbook pickup event events launch opening redesign called named',
)})\\b|home\\s+page\\b|gift\\s+card|product\\s+(?:pages?|list|details?|grid)\\b|(?:ui|theme|template|concept)\\s*(?:$|[^\\sa-z0-9]))`);
/** "stores" is mostly a verb ("the tool stores and shares files"), so it needs clearer words after it: "stores near you". */
const STORES_GO_ON = /^\s*(?:$|[.!?)\n]|(?:near|selling|locator|finder|directory|map|owners?|managers?)\b|(?:website|site|homepage|page)\s*(?:$|[^\sa-z0-9]))/;
const OBJECT_FOLLOWS = new RegExp(`^\\s+(?:${words('your my our their his her its the this these those it them all any every everything anything something a an')})\\b`);

/** Always a verb ("how to store", "never store", "easily store"), or a noun that is no shop ("app store", "event store"). */
const NEVER_A_SHOP = new RegExp(`(?:^|[^a-z0-9])(?:${words(
  'to can could will would should must cannot not never always that which who it i we you they '
  + 'app play data object vector key[-\\s]?value feature document event state log memory session secret file blob metadata',
)}|[a-z]+n['’]t|(?!(?:supply|lily|butterfly|curly|lovely|family|daily|weekly|monthly|only|friendly|jelly|assembly)\\b)[a-z]+ly)\\s+$`);

const HELPED = '(?:lets?|helps?)\\s+(?:[a-z]+\\s+){0,2}(?:them|us|me|team|family|staff|company|group)';
const PEOPLE = '(?:people|everyone|anyone|someone|children|men|women|staff|crews?|(?!(?:[a-z]*(?:ss|us|is))\\b)[a-z]{2,}s)';
/** "shoes store Berlin": goods sold by a shop. They cannot store anything, so only "store your ..." makes a verb. */
const GOODS_BEFORE = new RegExp(`(?:^|[^a-z0-9'’])(?:${words(
  'accessories antiques bikes books boots candles clothes comics cosmetics crafts drinks electronics flowers gifts '
  + 'glasses goods groceries guitars herbs jeans plants shoes snacks sneakers souvenirs sports sunglasses supplies toys '
  + 'vitamins wines',
)})\\s+$`);
/** "users store", "helps your team store". An unlisted plural can also be goods ("tents store"), so what follows decides. */
const SOMEONE_BEFORE = new RegExp(`(?:^|[^a-z0-9'’])(?:${PEOPLE}|${HELPED})\\s+$`);
/** "a pet store", "our little store". */
const NOUN_PHRASE = /(?:^|[^a-z0-9])(?:an?|the|our|my|your|this)\s+(?:[a-z0-9'’&-]+\s+){0,2}$/;
const STARTS = /(?:^|[.!?:;•\n(—–]|(?:^|\s)-)\s*$/;

/** In a list, "store" is a place only beside another place: "restaurant and store menu", but "record, store and replay". */
const PLACES = `(?:${words(
  'shop cafe café bakery restaurant bar studio gallery showroom workshop grocery groceries pharmacy salon spa gym farm market '
  + 'museum warehouse brand blog website school clinic kitchen hotel brewery winery roastery florist boutique outlet',
)})s?`;
const LIST = '(?:[,/&]|\\b(?:and|or)\\b)';
const LISTED_AFTER = new RegExp(`${LIST}\\s*$`);
const PLACE_BEFORE = new RegExp(`(?:^|[^a-z0-9])${PLACES}\\s*(?:${LIST}\\s*)+$`);
const LIST_GOES_ON = new RegExp(`^\\s*(?:[.,/&]|and\\b|or\\b)[\\s,/&]*(?:(?:and|or)\\s+)?(?=[a-z])`);
const PLACE_AFTER = new RegExp(`${LIST_GOES_ON.source}(?:an?\\s+)?(?:[a-z]+\\s+)?${PLACES}\\b`);
/** After "users", a list may also be of shops ("sports store and outlet"), so only a verb tells. */
const VERB_GOES_ON = new RegExp(`${LIST_GOES_ON.source}(?:${words(
  'share search find sync track manage organize organise edit view send export download access browse sort read print reuse',
)})\\b`);

function isStorage(before: string, word: string, after: string): boolean {
  if (NEVER_A_SHOP.test(before)) return true;
  if (/(?:^|\s)in\s+$/.test(before)) return /^\s+for\b/.test(after); // "what's in store for 2027"
  if (GOODS_BEFORE.test(before)) return OBJECT_FOLLOWS.test(after);
  if (word === 'stores') return !PLACE_AFTER.test(after) && (LISTED_AFTER.test(before) || !STORES_GO_ON.test(after));
  const goesOn = SHOP_GOES_ON.test(after);
  if (SOMEONE_BEFORE.test(before)) return !goesOn || VERB_GOES_ON.test(after);
  if (LISTED_AFTER.test(before)) return !goesOn || !(PLACE_BEFORE.test(before) || PLACE_AFTER.test(after));
  if (STARTS.test(before)) {
    if (/\n\s*-?\s*$/.test(before) && /^\s*(?:\n|$)/.test(after)) return true; // a task that is only "store"
    return !goesOn || (LIST_GOES_ON.test(after) && !PLACE_AFTER.test(after));
  }
  return !NOUN_PHRASE.test(before) && OBJECT_FOLLOWS.test(after);
}

/** The text without the uses of "store" that mean keeping something. `text` is lower case. */
export function withoutStorage(text: string): string {
  return text.replace(/(?<![a-z0-9-])stores?(?![a-z0-9-])/g, (word, at: number) => (
    isStorage(text.slice(Math.max(0, at - 60), at), word, text.slice(at + word.length, at + word.length + 40)) ? ' ' : word
  ));
}
