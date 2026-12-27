import type { Lang } from '../types.js';
import type { StructureAuditResult } from './audit.js';

const structureLabels: Record<Lang, {
  title: string; clean: string; findings: string; fix: string; checks: string; limits: string;
  mustHaves: string; missing: string; misplaced: string; none: string; assets: string; states: string;
}> = {
  en: { title: 'Page structure audit', clean: 'No banned pattern was found.', findings: 'Findings', fix: 'What to do', checks: 'Checks', limits: 'Limits', mustHaves: 'Must-haves', missing: 'Missing', misplaced: 'Not on the first screen', none: 'none', assets: 'Assets', states: 'Interaction states' },
  ko: { title: '페이지 구조 감사', clean: '금지 패턴을 찾지 못했습니다.', findings: '발견 항목', fix: '할 일', checks: '검사', limits: '한계', mustHaves: '필수 요소', missing: '없음', misplaced: '첫 화면 밖', none: '없음', assets: '에셋', states: '상호작용 상태' },
  ja: { title: 'ページ構造の監査', clean: '禁止パターンは見つかりませんでした。', findings: '検出項目', fix: '対応', checks: '検査', limits: '限界', mustHaves: '必須要素', missing: 'なし', misplaced: 'ファーストビューの外', none: 'なし', assets: 'アセット', states: 'インタラクション状態' },
};

export function renderStructureAudit(r: StructureAuditResult, locale: Lang): string {
  const labels = structureLabels[locale];
  const lines = [
    `# ${labels.title}${r.styleId ? ` — ${r.styleId}` : ''}`,
    `${labels.checks}: ${r.summary.checked} · ${labels.findings}: ${r.summary.findings} (major ${r.summary.major}, minor ${r.summary.minor}) · inputHash ${r.identity.inputHash}`,
  ];
  if (r.mustHaves && r.mustHaves.items.length) {
    const names = (ids: readonly string[]) => (ids.length
      ? ids.map((id) => r.mustHaves!.items.find((item) => item.id === id)!.name).join(', ') : labels.none);
    lines.push('', `${labels.mustHaves} (${r.mustHaves.productType}, ${r.mustHaves.page}): ${labels.missing}: ${names(r.mustHaves.missing)} · ${labels.misplaced}: ${names(r.mustHaves.misplaced)}`);
  }
  if (!r.findings.length) lines.push('', labels.clean);
  for (const finding of r.findings) {
    lines.push('', `- [${finding.severity}] ${finding.patternId} — ${finding.name} @ ${finding.locations[0] ?? ''}${finding.count > 1 ? ` (+${finding.count - 1})` : ''}`,
      `  ${labels.fix}: ${finding.fix}`);
  }
  const assets = r.assets.checks.filter((check) => check.verdict !== 'PASS' && check.verdict !== 'NOT_APPLICABLE');
  if (assets.length) lines.push('', `${labels.assets}: ${assets.map((check) => `[${check.verdict}] ${check.checkId}${check.count ? ` (${check.count}): ${check.items.slice(0, 2).join(', ')}${check.count > 2 ? ', …' : ''}` : ''}`).join(' · ')}`);
  const states = (r.interactionStates?.checks ?? []).filter((check) => check.verdict !== 'PASS' && check.verdict !== 'NOT_APPLICABLE');
  if (states.length) lines.push('', `${labels.states}: ${states.map((check) => `[${check.verdict}] ${check.checkId}${check.count ? ` (${check.count}): ${check.items.slice(0, 2).join(', ')}${check.count > 2 ? ', …' : ''}` : ''}`).join(' · ')}`);
  // The limits are in structuredContent.limits; the text keeps what to do next.
  lines.push('', ...r.guidance);
  return lines.join('\n');
}
