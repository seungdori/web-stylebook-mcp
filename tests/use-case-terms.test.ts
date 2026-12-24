// A brief in Korean or Japanese shared no word with the catalog's English bestFor and notIdealFor phrases, so "명품 시계
// 브랜드" got the style a brief with no information gets. The website translates every phrase; each translation must
// now earn what its English original earns.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { recommendDesignDirection } from '../src/recommendation/index.js';
import { requestKeys, useCaseEvidence } from '../src/recommendation/lexicon.js';

const repo = CatalogRepository.load();
const load = <T>(name: string) => JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures', name), 'utf8')) as T;
const useText = load<{ sourceRevision: string; phrases: Record<string, { ko: string; ja: string }> }>('website-use-text.v1.json');
const evidence = (style: Parameters<typeof useCaseEvidence>[0], brief: string) => useCaseEvidence(style, new Set(requestKeys(brief)), 'other', repo);

describe('use-case words in three languages', () => {
  it('has the website wording of every catalog phrase, from the synced revision', () => {
    const phrases = new Set(repo.allStyles().flatMap((style) => [...style.bestFor, ...style.notIdealFor]));
    expect([...phrases].filter((phrase) => !useText.phrases[phrase])).toEqual([]);
    expect(useText.sourceRevision).toBe(load<{ sourceRevision: string }>('website-visual-parity.v1.json').sourceRevision);
  });

  it.each(['ko', 'ja'] as const)('%s wording of a catalog phrase earns the same credit as the English one', (lang) => {
    const weaker: string[] = [];
    for (const style of repo.allStyles()) {
      for (const phrase of style.bestFor) {
        const [en, local] = [evidence(style, phrase), evidence(style, useText.phrases[phrase]![lang])];
        if (local.lexical < en.lexical) weaker.push(`${style.id} bestFor "${phrase}" = "${useText.phrases[phrase]![lang]}": ${local.lexical} < ${en.lexical}`);
      }
      for (const phrase of style.notIdealFor) {
        const [en, local] = [evidence(style, phrase), evidence(style, useText.phrases[phrase]![lang])];
        if (local.notIdeal < en.notIdeal) weaker.push(`${style.id} notIdealFor "${phrase}" = "${useText.phrases[phrase]![lang]}"`);
      }
    }
    expect(weaker).toEqual([]);
  });
});
