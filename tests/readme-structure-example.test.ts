import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { auditPageStructure } from '../src/structure/audit.js';
import { structureManifest } from '../src/structure/guidance.js';
import { GUIDES } from '../src/structure/guides/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = CatalogRepository.load();
const fixture = readFileSync(join(root, 'tests', 'fixtures', 'page-structure', 'generic-saas-tailwind.html'), 'utf8');

function shownBlock(file: string, marker: string) {
  const text = readFileSync(join(root, file), 'utf8');
  const start = text.indexOf(marker);
  expect(start, `${file} should contain the structure audit example`).toBeGreaterThan(-1);
  const block = text.slice(text.indexOf('{', start), text.indexOf('\n```', start));
  const others = /\/\/ [^:\n]+: ([a-z0-9/, -]+)$/m.exec(block)?.[1]?.split(', ') ?? [];
  return { text, shown: JSON.parse(block.replace(/\s\/\/.*$/gm, '')) as any, others };
}

describe.each([
  { file: 'docs/reference.md', marker: '// ← structure audit (trimmed)', locale: 'en' as const, counts: /\*\*Looks and page audit:\*\* (\d+) looks · (\d+) moods · (\d+) generic page patterns/ },
  { file: 'docs/reference.ko.md', marker: '// ← 구조 감사 결과 (일부)', locale: 'ko' as const, counts: /\*\*스타일의 모습과 페이지 감사:\*\* 스타일 (\d+) · 느낌 (\d+) · 흔한 페이지 패턴 (\d+)/ },
  { file: 'docs/reference.ja.md', marker: '// ← 構造監査の結果 (一部)', locale: 'ja' as const, counts: /\*\*スタイルの見た目とページ監査:\*\* スタイル (\d+) · 雰囲気 (\d+) · よくあるページパターン (\d+)/ },
])('$file structure example', ({ file, marker, locale, counts }) => {
  it('is the real audit_page_structure output for the fixture page', () => {
    const { shown, others } = shownBlock(file, marker);
    const real = auditPageStructure({ html: fixture, styleId: 'quiet-utility', locale }, repo);
    expect(shown.summary).toEqual(real.summary);
    for (const item of shown.findings) {
      const actual = real.findings.find((finding) => finding.patternId === item.patternId)!;
      expect(actual, item.patternId).toBeDefined();
      for (const key of ['name', 'severity', 'locations', 'observed'] as const) {
        if (key in item) expect(item[key], `${item.patternId}.${key}`).toEqual(actual[key]);
      }
      if (item.fix) expect(item.fix).toBe(actual.fix);
    }
    const shownIds = shown.findings.map((item: { patternId: string }) => item.patternId);
    expect([...shownIds, ...others].sort()).toEqual(real.findings.map((finding) => finding.patternId).sort());
  });

  it('states the real structure counts', () => {
    const { text } = shownBlock(file, marker);
    const match = counts.exec(text);
    expect(match, `${file} structure counts line`).not.toBeNull();
    const summary = structureManifest(repo);
    const numbers = match!.slice(1).map(Number);
    const expected = [summary.styles, summary.moods, summary.globalBannedPatterns];
    expect(numbers).toEqual(expected);
    expect(summary.styles).toBe(GUIDES.length);
  });
});
