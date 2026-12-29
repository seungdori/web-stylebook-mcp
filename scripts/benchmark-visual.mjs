// Run after npm run build. Timing is local observational evidence, not a CI wall-clock gate.
import { performance } from 'node:perf_hooks';
import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const began = performance.now();
const { CatalogRepository } = await import('../dist/catalog/repository.js');
const { composeDesignTokens } = await import('../dist/tokens/compile.js');
const repo = CatalogRepository.load();
const startupMs = performance.now() - began;
const input = { primaryStyleId: 'brutalist-grid', format: 'json', contract: { schema: 'webstylebook.visual.v1' } };
const firstBegan = performance.now();
composeDesignTokens(input, repo);
const firstContractCallMs = performance.now() - firstBegan;
const warmBegan = performance.now();
for (let i = 0; i < 250; i++) composeDesignTokens(input, repo);
const warmContractCallMs = (performance.now() - warmBegan) / 250;
const legacyBegan = performance.now();
for (let i = 0; i < 1000; i++) composeDesignTokens({ primaryStyleId: input.primaryStyleId, format: 'json' }, repo);
const warmLegacyCallMs = (performance.now() - legacyBegan) / 1000;
let maximum = { bytes: 0, styleId: '', locale: '' };
for (const style of repo.allStyles()) for (const locale of ['en', 'ko', 'ja']) {
  const result = composeDesignTokens({ ...input, primaryStyleId: style.id, locale }, repo);
  const bytes = Buffer.byteLength(JSON.stringify(result));
  if (bytes > maximum.bytes) maximum = { bytes, styleId: style.id, locale };
}
// start_ui_design: the whole MCP tool result (text fallback and structuredContent), for every style, page role, locale
// and product type, plus every page role, locale and product type with the top-ranked style. The second brief is a real
// one that names tones, a page and color modes, so inferred facets add their assumptions to the result.
const START_BRIEFS = ['A page', '차분하고 전문적인 온라인 매거진 구독 상품 상세 페이지. 다크 모드와 라이트 모드 지원'];
const { startUiDesign, renderStartUiDesign, START_UI_DESIGN_BUDGET_BYTES } = await import('../dist/start/start-ui-design.js');
const { ok } = await import('../dist/protocol/result.js');
const { PAGE_ROLES } = await import('../dist/recommendation/page-roles.js');
const { PRODUCT_TYPES } = await import('../dist/types.js');
let startMaximum = { bytes: 0, styleId: '', pageRole: '', locale: '', productType: '' };
let startCalls = 0;
const startBegan = performance.now();
for (const styleId of [undefined, ...repo.allStyles().map((style) => style.id)]) {
  for (const productDescription of START_BRIEFS) for (const pageRole of [undefined, ...PAGE_ROLES]) for (const locale of ['en', 'ko', 'ja']) for (const productType of PRODUCT_TYPES) {
    const result = startUiDesign({ productDescription, productType, locale, ...(pageRole ? { pageRole } : {}), ...(styleId ? { styleId } : {}) }, repo);
    const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderStartUiDesign(result))));
    startCalls++;
    if (bytes > startMaximum.bytes) startMaximum = { bytes, styleId: result.style.styleId, pageRole: pageRole ?? '', locale, productType };
  }
}
const startUiDesignMs = (performance.now() - startBegan) / startCalls;
// audit_copy: the whole MCP tool result on a page that shows every pattern of the language 50 times, with long
// sentences and the other Korean register so that the voice checks fire too, for every product type.
const { auditCopy, renderCopyAudit, COPY_AUDIT_BUDGET_BYTES } = await import('../dist/copy/audit.js');
const { COPY_PATTERNS } = await import('../dist/copy/lexicon.js');
const VOICE_LINES = {
  en: Array.from({ length: 4 }, () => 'This sentence keeps adding clauses about meetings, owners, due dates, channels, reminders, exports and settings until nobody can follow it any more.'),
  ko: [...Array.from({ length: 6 }, () => '회의가 끝나면 요약을 보내 드려요.'), ...Array.from({ length: 4 }, () => '이 문장은 회의와 담당자와 마감일과 채널과 알림과 내보내기와 설정에 대한 이야기를 계속 덧붙여서 끝까지 따라 읽기가 아주 어려운 문장이 되고 맙니다.')],
  ja: [],
};
let copyMaximum = { bytes: 0, locale: '', productType: '' };
const copyBegan = performance.now();
let copyCalls = 0;
for (const locale of ['en', 'ko', 'ja']) {
  const lines = COPY_PATTERNS.filter((entry) => entry.locales.includes(locale)).flatMap((entry) => Array.from({ length: 50 }, () => entry.example.flagged));
  const html = `<main>${[...lines, ...VOICE_LINES[locale]].map((line) => `<p>${line}</p>`).join('')}</main>`;
  for (const productType of [undefined, ...PRODUCT_TYPES]) {
    const result = auditCopy({ html, locale, ...(productType ? { productType } : {}) }, repo);
    const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderCopyAudit(result))));
    copyCalls++;
    if (bytes > copyMaximum.bytes) copyMaximum = { bytes, locale, productType: productType ?? '' };
  }
}
const auditCopyMs = (performance.now() - copyBegan) / copyCalls;
// audit_page_structure: the whole MCP tool result for the fixed problem page (tests/fixtures/page-structure/
// benchmark-problem-page.html) with every style and none, every language, and every product type and none,
// with the opt-in interaction-states section, which only adds to the result.
const { auditPageStructure, STRUCTURE_AUDIT_BUDGET_BYTES } = await import('../dist/structure/audit.js');
const { renderStructureAudit } = await import('../dist/structure/render.js');
const problemPage = readFileSync(new URL('../tests/fixtures/page-structure/benchmark-problem-page.html', import.meta.url), 'utf8');
let structureMaximum = { bytes: 0, structuredBytes: 0, styleId: '', locale: '', productType: '' };
let structureCalls = 0;
const structureBegan = performance.now();
for (const styleId of [undefined, ...repo.allStyles().map((style) => style.id)]) {
  for (const locale of ['en', 'ko', 'ja']) for (const productType of [undefined, ...PRODUCT_TYPES]) {
    const result = auditPageStructure({ html: problemPage, locale, includeGroups: ['interaction-states'], ...(styleId ? { styleId } : {}), ...(productType ? { productType } : {}) }, repo);
    const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderStructureAudit(result, locale), result.styleId ? [`webstylebook://styles/${result.styleId}`] : [])));
    structureCalls++;
    if (bytes > structureMaximum.bytes) structureMaximum = { bytes, structuredBytes: Buffer.byteLength(JSON.stringify(result)), styleId: styleId ?? '', locale, productType: productType ?? '' };
  }
}
const structureAuditMs = (performance.now() - structureBegan) / structureCalls;
// audit_rendered_craft: the whole MCP tool result for the most-flagged fixture page at both widths (tests/fixtures/craft)
// with three references of two measurements each, for every language and page role and none.
const { auditRenderedCraft, renderCraftAudit, CRAFT_AUDIT_BUDGET_BYTES } = await import('../dist/craft/evaluate.js');
const craftFixture = (name) => JSON.parse(readFileSync(new URL(`../tests/fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const craftPages = ['content-before-390', 'content-before-1440'].map((name) => ({ ...craftFixture(name), targetId: name }));
const craftReferences = ['dashboard-before', 'content-after', 'dashboard-after'].map((name) => ({ name, measurements: [`${name}-390`, `${name}-1440`].map(craftFixture) }));
let craftMaximum = { bytes: 0, locale: '', pageRole: '' };
let craftCalls = 0;
const craftBegan = performance.now();
for (const locale of ['en', 'ko', 'ja']) for (const pageRole of [undefined, ...PAGE_ROLES]) {
  const result = auditRenderedCraft({ measurements: craftPages, reference: craftReferences, locale, ...(pageRole ? { pageRole } : {}) });
  const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderCraftAudit(result))));
  craftCalls++;
  if (bytes > craftMaximum.bytes) craftMaximum = { bytes, locale, pageRole: pageRole ?? '' };
}
const craftAuditMs = (performance.now() - craftBegan) / craftCalls;
// audit_rendered_ux: the whole MCP tool result for the checkout fixture with every planted defect at both widths
// (tests/fixtures/ux), for every language and surface and none.
const { auditRenderedUx, renderUxAudit, UX_AUDIT_BUDGET_BYTES } = await import('../dist/ux/audit.js');
const uxPages = ['checkout-defects-390', 'checkout-defects-1440'].map((name) => JSON.parse(readFileSync(new URL(`../tests/fixtures/ux/${name}.json`, import.meta.url), 'utf8')));
let uxMaximum = { bytes: 0, locale: '', surface: '' };
let uxCalls = 0;
const uxBegan = performance.now();
for (const locale of ['en', 'ko', 'ja']) for (const surface of [undefined, ...repo.listSurfaces().map((entry) => entry.id)]) {
  const result = auditRenderedUx({ measurements: uxPages, locale, ...(surface ? { surface } : {}) });
  const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderUxAudit(result))));
  uxCalls++;
  if (bytes > uxMaximum.bytes) uxMaximum = { bytes, locale, surface: surface ?? '' };
}
const uxAuditMs = (performance.now() - uxBegan) / uxCalls;
// audit_rendered_checks: the whole MCP tool result for every language and both kinds of call (the theme checks take a
// call of their own, the other checks another) on two fixtures: the interaction-states fixture
// (tests/fixtures/craft/states-*) at three widths, which fails every default check, and the themes fixture
// (tests/fixtures/craft/themes-defects-1440*) in its light, dark and forced-colors renders, which fails each theme
// check. Each target has a page and a focus screenshot, and a hover one where a pointer exists.
const { auditRenderedChecks, renderRenderedChecks, RENDERED_CHECKS_BUDGET_BYTES, RENDERED_CHECK_IDS } = await import('../dist/rendered/checks.js');
const { isThemeCheck } = await import('../dist/rendered/themes.js');
const renderedCases = {
  states: [390, 800, 1440].map((width) => ({ ...craftFixture(`states-${width}`), targetId: `states-${width}` })),
  themes: ['', '-dark', '-forced'].map((theme) => ({ ...craftFixture(`themes-defects-1440${theme}`), targetId: `themes-1440${theme || '-light'}` })),
};
const renderedCallChecks = { others: RENDERED_CHECK_IDS.filter((id) => !isThemeCheck(id)), themes: RENDERED_CHECK_IDS.filter(isThemeCheck) };
let renderedMaximum = { bytes: 0, locale: '', fixture: '', call: '' };
let renderedCalls = 0;
const renderedBegan = performance.now();
for (const [fixture, renderedPages] of Object.entries(renderedCases)) {
  const renderedShots = renderedPages.flatMap((page) => (page.viewport.width > 390 ? ['page', 'focus', 'hover'] : ['page', 'focus']).map((shows) => ({
    targetId: page.targetId, shows, artifactRef: `artifacts/${page.targetId}-${shows}.png`,
    ...(shows === 'page' ? {} : { selector: 'main > div.card > button.plain' }), ...(shows === 'hover' ? { changed: false } : {}),
  })));
  for (const [call, checks] of Object.entries(renderedCallChecks)) {
    for (const locale of ['en', 'ko', 'ja']) {
      const result = auditRenderedChecks({ measurements: renderedPages, screenshots: renderedShots, checks, locale });
      const bytes = Buffer.byteLength(JSON.stringify(ok(result, renderRenderedChecks(result))));
      renderedCalls++;
      if (bytes > renderedMaximum.bytes) renderedMaximum = { bytes, locale, fixture, call };
    }
  }
}
const renderedChecksMs = (performance.now() - renderedBegan) / renderedCalls;
const packed = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }))[0];
const report = {
  schema: 'webstylebook.visual-benchmark.v1', runtime: process.version, platform: process.platform,
  catalogHash: repo.contentHash, visualHash: repo.visualContractMetadata.contentHash,
  startupMs, firstContractCallMs, warmContractCallMs, warmLegacyCallMs,
  measurement: 'composeDesignTokens return object, excluding the MCP text fallback and envelope; start_ui_design, audit_copy, audit_page_structure, audit_rendered_craft, audit_rendered_ux and audit_rendered_checks whole MCP tool result',
  maximumSelectedComposedJsonResult: maximum,
  maximumStartUiDesignToolResult: { ...startMaximum, calls: startCalls, warmCallMs: startUiDesignMs },
  maximumAuditCopyToolResult: { ...copyMaximum, calls: copyCalls, warmCallMs: auditCopyMs },
  maximumAuditPageStructureToolResult: { ...structureMaximum, calls: structureCalls, warmCallMs: structureAuditMs },
  maximumAuditRenderedCraftToolResult: { ...craftMaximum, calls: craftCalls, warmCallMs: craftAuditMs },
  maximumAuditRenderedUxToolResult: { ...uxMaximum, calls: uxCalls, warmCallMs: uxAuditMs },
  maximumAuditRenderedChecksToolResult: { ...renderedMaximum, calls: renderedCalls, warmCallMs: renderedChecksMs },
  visualArtifactBytes: statSync(new URL('../generated/visual-contracts.v1.json', import.meta.url)).size,
  catalogBytes: statSync(new URL('../generated/catalog.v1.json', import.meta.url)).size,
  packageBytes: packed.size, packageUnpackedBytes: packed.unpackedSize,
  budgets: { selectedComposedJsonResultBytes: 48 * 1024, startUiDesignToolResultBytes: START_UI_DESIGN_BUDGET_BYTES, auditCopyToolResultBytes: COPY_AUDIT_BUDGET_BYTES, auditPageStructureToolResultBytes: STRUCTURE_AUDIT_BUDGET_BYTES, auditRenderedCraftToolResultBytes: CRAFT_AUDIT_BUDGET_BYTES, auditRenderedUxToolResultBytes: UX_AUDIT_BUDGET_BYTES, auditRenderedChecksToolResultBytes: RENDERED_CHECKS_BUDGET_BYTES, visualArtifactBytes: 1024 * 1024, packageBytes: 1536 * 1024 },
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (maximum.bytes > report.budgets.selectedComposedJsonResultBytes || startMaximum.bytes > report.budgets.startUiDesignToolResultBytes || copyMaximum.bytes > report.budgets.auditCopyToolResultBytes || structureMaximum.bytes > report.budgets.auditPageStructureToolResultBytes || craftMaximum.bytes > report.budgets.auditRenderedCraftToolResultBytes || uxMaximum.bytes > report.budgets.auditRenderedUxToolResultBytes || renderedMaximum.bytes > report.budgets.auditRenderedChecksToolResultBytes || report.visualArtifactBytes > report.budgets.visualArtifactBytes || report.packageBytes > report.budgets.packageBytes) process.exitCode = 1;
