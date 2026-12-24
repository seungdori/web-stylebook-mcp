// A look is written from the material, light and type of the website's specimen page, so a redesigned page used to leave
// guidance that passed every check while describing a style that no longer existed (bento-bloom, zen-minimalism, neumorphism and
// y2k-retro at web-stylebook 1c9eac8). scripts/guide-reviews.mts fingerprints the pages at each sync.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';

const fixtures = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const load = <T>(name: string) => JSON.parse(readFileSync(join(fixtures, name), 'utf8')) as T;
const reviews = load<{ sourceRevision: string; styles: Record<string, { specimen: string; reviewed: string | null }> }>('guide-reviews.v1.json');

describe('looks follow the website pages', () => {
  it('has a fingerprint for every catalog style, from the same website revision as the visual contracts', () => {
    expect(Object.keys(reviews.styles).sort()).toEqual(CatalogRepository.load().allStyles().map((style) => style.id).sort());
    expect(reviews.sourceRevision).toBe(load<{ sourceRevision: string }>('website-visual-parity.v1.json').sourceRevision);
  });

  it('was checked again after each page redesign', () => {
    const stale = Object.entries(reviews.styles).filter(([, entry]) => entry.reviewed !== entry.specimen).map(([id]) => id);
    expect(stale, 'the website redesigned these pages: read each page, update its look in src/structure/guides, then run npm run guides:reviewed -- <style-id>').toEqual([]);
  });
});
