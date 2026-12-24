import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { PAGE_KINDS } from '../src/recommendation/page-roles.js';
import { catalogRecordView, styleGuideView, styleLookSummary, structureRulesetHash, styleMoods, styleVariables } from '../src/structure/guidance.js';
import { GUIDES } from '../src/structure/guides/index.js';
import { LAYOUT_FOR_KIND } from '../src/structure/layout.js';
import { GLOBAL_PATTERNS } from '../src/structure/patterns.js';
import { phraseOverlap, vocabularyOverlap } from '../src/structure/similarity.js';
import type { StyleGuideDef } from '../src/structure/types.js';
import { DUPLICATE_LIMITS, LOOK_MAX_CHARS, carriedParts, duplicateLooks, lookText, placementWords, validateStyleGuides } from '../src/structure/validate.js';
import { LANGS } from '../src/types.js';

const repo = CatalogRepository.load();
const guide = (id: string) => GUIDES.find((item) => item.styleId === id)!;
const textOf = (item: StyleGuideDef) => lookText(item.look).join(' ');

describe('style looks', () => {
  it('cover all 48 catalog styles exactly once and pass grounding validation', () => {
    expect(GUIDES.map((item) => item.styleId).sort()).toEqual(repo.allStyles().map((style) => style.id).sort());
    expect(GUIDES).toHaveLength(48);
    expect(validateStyleGuides(GUIDES, repo)).toEqual([]);
  });

  it('say how things appear and never what goes where', () => {
    for (const item of GUIDES) expect(placementWords(item), item.styleId).toEqual([]);
    const paper = guide('paper-cut');
    const placed = (how: string) => validateStyleGuides([{ ...paper, look: { ...paper.look, space: how } }], repo, false).filter((message) => message.includes('places things on a page'));
    expect(placed('The hero holds one sheet, 86svh tall, and three columns follow.')).toEqual([expect.stringContaining('hero, 86svh, columns')]);
    expect(placed('The scene opens as the visitor scrolls through the sections.')).toHaveLength(1);
    expect(placed('Calm: few things at a time, and overlaps show what is in front.')).toEqual([]);
  });

  it('name nothing that belongs to the subject of the website page', () => {
    for (const item of GUIDES) expect(carriedParts(item), item.styleId).toEqual([]);
    const metal = guide('fusion-noir-metal');
    const look = { ...metal.look, motion: 'A reel turns slowly with weight, then stops without bouncing.' };
    expect(carriedParts({ ...metal, look })).toEqual(['reel']);
    expect(validateStyleGuides([{ ...metal, look }], repo, false).some((message) => message.includes("names 'reel'"))).toBe(true);
  });

  it('stay short, and send a caller a style line, the names of its moods and where the rest is', () => {
    for (const item of GUIDES) {
      expect(textOf(item).length, item.styleId).toBeLessThanOrEqual(LOOK_MAX_CHARS);
      expect(styleLookSummary(item.styleId)).toEqual({ essence: item.look.essence, moods: item.moods.map(({ name }) => name), resourceUri: `webstylebook://styles/${item.styleId}` });
      expect(Object.keys(styleGuideView(item.styleId)).sort(), item.styleId).toEqual(['allowedPatterns', 'look']);
    }
  });

  it('leave the layout to the scene, with one line per kind of page and the same for every style', () => {
    expect(new Set(PAGE_KINDS.map((kind) => LAYOUT_FOR_KIND[kind])).size).toBe(PAGE_KINDS.length);
    for (const style of repo.allStyles()) expect(JSON.stringify(LAYOUT_FOR_KIND)).not.toContain(style.id);
  });

  it('give every style several moods that differ, instead of one set of colours', () => {
    for (const { id } of repo.allStyles()) {
      const moods = styleMoods(id);
      expect(moods.length, id).toBeGreaterThanOrEqual(5);
      expect(new Set(moods.map((mood) => mood.colors.ground)).size, id).toBe(moods.length);
      // A style of two tones may do without a mark; the marks there are differ.
      const marks = moods.filter((mood) => mood.colors.mark || mood.vars).map((mood) => JSON.stringify([mood.colors.mark, mood.vars]));
      expect(new Set(marks).size, id).toBe(marks.length);
      for (const value of Object.values(styleVariables(id))) expect(JSON.stringify(moods), id).not.toContain(`"${value}"`);
      for (const key of ['accent', 'palette']) expect(catalogRecordView(repo.getStyle(id)!), id).not.toHaveProperty(key);
    }
    const noir = guide('midnight-noir');
    const errors = (change: Partial<typeof noir>) => validateStyleGuides([{ ...noir, ...change }], repo, false).join('\n');
    const [first, ...others] = noir.moods;
    expect(errors({})).toBe('');
    expect(errors({ moods: others.slice(1) })).toContain('at least 5');
    expect(errors({ moods: [{ ...first!, id: others[0]!.id }, ...others] })).toContain('two moods share a id');
    expect(errors({ moods: [{ ...first!, scenes: [first!.scenes[0], 'Warm and calm.'] }, ...others] })).toContain('needs two scenes');
    const scenes = GUIDES.flatMap((item) => item.moods.flatMap((mood) => mood.scenes));
    expect(new Set(scenes).size).toBe(scenes.length);
    expect(errors({ moods: [{ ...first!, colors: { ...first!.colors, words: '#444444' } }, ...others] })).toContain('hard to read');
    expect(errors({ variables: { '--glow': '#ffffff' } })).toContain('does not give the style\'s CSS variables');
  });

  it('keep the catalog text about the website page out of what a caller reads', () => {
    const record = catalogRecordView(repo.getStyle('fusion-noir-metal')!);
    for (const key of ['description', 'summary', 'layout', 'motion', 'typography', 'visualProfile', 'constraints']) expect(record).not.toHaveProperty(key);
    const { visualContract: _contract, ...claims } = record; // its provenance notes name the page the values came from
    expect(JSON.stringify(claims)).not.toMatch(/reel|sleeve|meters/);
    expect(catalogRecordView(repo.getStyle('fusion-strict-console')!).recommendationFacets.risks).toEqual(['split-flap legibility', 'motion sensitivity']);
    // A risk about scrolling or sections is a risk of that page's layout.
    expect(catalogRecordView(repo.getStyle('swiss-poster')!).recommendationFacets.risks).toEqual(['rigid grid', 'low decoration tolerance']);
  });

  it('agree with the tokens an agent gets next: no colour of the website, and no typeface it is not told to load', () => {
    const loaded = (id: string) => JSON.stringify(repo.getVisualContract(id).typography);
    const families = [...new Set(repo.allStyles().flatMap((style) => repo.getVisualContract(style.id).typography.fonts.map((font) => font.family)))].concat('Shrikhand', 'Archivo Black');
    for (const item of GUIDES) {
      const button = repo.getVisualContract(item.styleId).colors.actionPrimary.toLowerCase();
      // The mood brings the colour of the button.
      expect(textOf(item).toLowerCase(), item.styleId).not.toContain(button);
      const extra = families.filter((family) => new RegExp(`\\b${family}\\b(?! Mono)`).test(textOf(item)) && !loaded(item.styleId).includes(family));
      if (extra.length) expect(item.look.type, `${item.styleId}: ${extra.join(', ')}`).toMatch(/\bload (?:it|these two) as well\b/i);
    }
  });

  it('flags two styles that share a near-identical look, including a renamed copy', () => {
    const base = guide('brutalist-grid');
    const copy: StyleGuideDef = { ...guide('editorial-silence'), look: { ...base.look, essence: `${base.look.essence} copy` } };
    expect(duplicateLooks([base, copy], repo).length).toBeGreaterThan(0);
    const renamed = JSON.parse(JSON.stringify(base).replaceAll('Brutalist Grid', 'Swiss Poster')) as StyleGuideDef;
    renamed.styleId = 'swiss-poster';
    expect(duplicateLooks([base, renamed], repo).some((message) => message.includes('brutalist-grid / swiss-poster'))).toBe(true);
    const errors = validateStyleGuides([...GUIDES.filter((item) => item.styleId !== 'editorial-silence'), copy], repo);
    expect(errors.some((message) => message.includes('brutalist-grid / editorial-silence'))).toBe(true);
  });

  it('flags a single line copied from another style with its words reordered', () => {
    const base = guide('brutalist-grid');
    const poster = guide('swiss-poster');
    const reordered = { ...poster, look: { ...poster.look, type: base.look.type.split(' ').reverse().join(' ') } };
    expect(duplicateLooks([base, reordered], repo).some((message) => message.includes('type vocabulary'))).toBe(true);
  });

  it('keeps every real pair of styles under the duplicate limits', () => {
    let phrase = 0; let vocabulary = 0;
    for (let i = 0; i < GUIDES.length; i++) {
      for (let j = i + 1; j < GUIDES.length; j++) {
        phrase = Math.max(phrase, phraseOverlap(textOf(GUIDES[i]!), textOf(GUIDES[j]!)));
        vocabulary = Math.max(vocabulary, vocabularyOverlap(textOf(GUIDES[i]!), textOf(GUIDES[j]!)));
      }
    }
    expect(phrase).toBeLessThan(DUPLICATE_LIMITS.guidePhrase);
    expect(vocabulary).toBeLessThan(DUPLICATE_LIMITS.guideVocabulary);
  });

  it('never prescribes the one-accent-word headline that the catalog flags as the AI headline cadence', () => {
    const cadence = /\bone (?:word|phrase)\b|\b(?:accent|hot|lit|brass|amber|mint|rust) (?:word|phrase)\b/i;
    for (const item of GUIDES) expect(textOf(item), item.styleId).not.toMatch(cadence);
  });
});

describe('banned pattern definitions', () => {
  it('localize every global pattern and point at real catalog anti-patterns and audit checks', () => {
    for (const pattern of GLOBAL_PATTERNS) {
      for (const field of [pattern.name, pattern.description, pattern.replace]) {
        for (const lang of LANGS) expect(field[lang]?.trim(), `${pattern.id}.${lang}`).toBeTruthy();
      }
      expect(pattern.criteria.length).toBeGreaterThan(0);
      for (const id of pattern.antiPatternIds) expect(repo.policies.antiPatterns.some((item) => item.id === id), id).toBe(true);
      for (const id of pattern.auditCheckIds) expect(repo.policies.auditChecks.some((item) => item.id === id), id).toBe(true);
    }
  });

  it('expose a stable ruleset hash', () => {
    expect(structureRulesetHash()).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(structureRulesetHash()).toBe(structureRulesetHash());
  });
});
