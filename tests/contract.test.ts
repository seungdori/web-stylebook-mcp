import { describe, it, expect, beforeAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createWebStylebookServer } from '../src/server.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { recommendDesignDirection } from '../src/recommendation/index.js';
import { planDesignAudit } from '../src/audit/planner.js';
import { PROMPT_NAMES } from '../src/server-info.js';

let client: Client;

beforeAll(async () => {
  const server = createWebStylebookServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'contract-test', version: '0.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});

describe('MCP contract', () => {
  it('advertises server instructions and the packaged server version', () => {
    expect(client.getServerVersion()).toEqual({ name: 'web-stylebook', version: '0.29.0' });
    const instructions = client.getInstructions() ?? '';
    expect(instructions).toContain('recommend_design_direction');
    expect(instructions).toContain('get_design_principle_plan');
    expect(instructions).toContain('get_ux_principle_plan');
    expect(instructions).toContain('get_design_audit_plan');
    expect(instructions).toContain('validate_design_audit_result');
    expect(instructions).toContain('search_design_references');
    expect(instructions).toContain('get_design_reference');
    expect(instructions).toContain('brand assets');
    expect(instructions).toContain('read-only');
  });

  it('exposes exactly the 20 compute tools, all read-only and without an outputSchema', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      'audit_copy', 'audit_page_structure', 'audit_rendered_checks', 'audit_rendered_craft', 'audit_rendered_ux',
      'build_style_specimen', 'compare_design_directions', 'compare_page_revisions', 'compose_design_tokens', 'get_design_audit_plan',
      'get_design_improvement_plan', 'get_design_principle_plan', 'get_design_reference', 'get_ui_state_plan',
      'get_ux_principle_plan',
      'recommend_design_direction',
      'search_design_references',
      'start_ui_design',
      'validate_design_audit_result',
      'validate_design_improvement_result',
    ]);
    for (const t of tools) {
      expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false, openWorldHint: false });
      expect(t.outputSchema).toBeUndefined();
    }
  });

  it('lists fixed resources and templates', async () => {
    const { resources } = await client.listResources();
    const uris = resources.map((r) => r.uri);
    expect(uris).toContain('webstylebook://manifest');
    expect(uris).toContain('webstylebook://styles');
    expect(uris).toContain('webstylebook://design-principles');
    expect(uris).toContain('webstylebook://principles');
    expect(uris).toContain('webstylebook://references');
    expect(uris).toContain('webstylebook://policies/audit-checks');
    expect(uris).toContain('webstylebook://structure/banned-patterns');
    const { resourceTemplates } = await client.listResourceTemplates();
    expect(resourceTemplates.map((t) => t.uriTemplate)).toContain('webstylebook://styles/{styleId}');
    expect(resourceTemplates.map((t) => t.uriTemplate))
      .toContain('webstylebook://design-principles/{designPrincipleId}');
    expect(resourceTemplates.map((t) => t.uriTemplate)).toContain('webstylebook://principles/{principleId}');
    expect(resourceTemplates.map((t) => t.uriTemplate)).toContain('webstylebook://references/{referenceId}');
  });

  it('reads the manifest resource', async () => {
    const res = await client.readResource({ uri: 'webstylebook://manifest' });
    const body = JSON.parse(res.contents[0]!.text as string);
    expect(body.counts.styles).toBe(48);
    expect(body.counts.principles).toBe(29);
    expect(body.counts.designPrinciples).toBeGreaterThan(0);
    expect(body.counts.auditChecks).toBe(51);
    expect(body.counts.designReferences).toBe(520);
    expect(body.domains).toContain('design-principles');
    expect(body.domains).toContain('principles');
    expect(body.domains).toContain('references');
    expect(body.tools).toHaveLength(20);
    expect(body.structure).toMatchObject({ schema: 'webstylebook.structure.v2', styles: 48, catalogStyles: 48, globalBannedPatterns: 9 });
    expect(body.structure.rulesetHash).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(body.resourceUriTemplates).toContain('webstylebook://design-principles/{id}');
    expect(body.resourceUriTemplates).toContain('webstylebook://principles/{id}');
    expect(body.resourceUriTemplates).toContain('webstylebook://references/{id}');
    expect(body.contentHash).toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it('reads a style detail via template', async () => {
    const res = await client.readResource({ uri: 'webstylebook://styles/runtime-signal' });
    const body = JSON.parse(res.contents[0]!.text as string);
    expect(body.id).toBe('runtime-signal');
    expect(body.recommendationFacets).toBeDefined();
    expect(body.moods).toHaveLength(6);
    // A style forbids nothing, and its measured values come without the record of the website's own page.
    for (const key of ['avoid', 'bans']) expect(body).not.toHaveProperty(key);
    for (const key of ['usage', 'provenance', 'origins', 'components', 'colors']) expect(body.visualContract).not.toHaveProperty(key);
    expect(Object.keys(body.layout.byPageKind).sort()).toEqual(['operate', 'present', 'read']);
    // A style says how things appear; the composition of the website page is not served.
    for (const key of ['structure', 'summary', 'motion', 'typography', 'visualProfile']) expect(body).not.toHaveProperty(key);
  });

  it('serves no contract note about the website specimen page, from the resource or in any token format', async () => {
    for (const style of CatalogRepository.load().allStyles()) {
      const specimen = style.visualContract!.provenance.notes.filter((note) => !note.startsWith('Typography recipe:'));
      const detail = await client.readResource({ uri: `webstylebook://styles/${style.id}` });
      for (const note of specimen) expect((detail.contents[0] as any).text, style.id).not.toContain(note);
      for (const format of ['json', 'css-variables', 'tailwind', 'typescript']) {
        const res: any = await client.callTool({ name: 'compose_design_tokens', arguments: { primaryStyleId: style.id, format, contract: { schema: 'webstylebook.visual.v1' } } });
        expect(res.isError, `${style.id} ${format}`).toBeFalsy();
        const served = JSON.stringify([res.structuredContent, res.content]);
        for (const note of specimen) expect(served.includes(note.slice(0, 40)), `${style.id} ${format}: ${note.slice(0, 60)}`).toBe(false);
      }
    }
  });

  it('reads the banned-pattern catalog resource', async () => {
    const res = await client.readResource({ uri: 'webstylebook://structure/banned-patterns' });
    const body = JSON.parse(res.contents[0]!.text as string);
    expect(body.global.map((pattern: any) => pattern.id)).toContain('logo-strip');
    expect(body.global.every((pattern: any) => pattern.criteria.length > 0 && pattern.name.ko && pattern.name.ja)).toBe(true);
    expect(body.thresholds.logoMinItems).toBe(4);
  });

  it('reads a state recipe via nested template', async () => {
    const res = await client.readResource({ uri: 'webstylebook://states/checkout/payment-declined' });
    const body = JSON.parse(res.contents[0]!.text as string);
    expect(body.id).toBe('payment-declined');
    expect(body.mustNot.length).toBeGreaterThan(0);
  });

  it('reads the design-principles index and a detailed principle', async () => {
    const index = await client.readResource({ uri: 'webstylebook://design-principles' });
    const indexBody = JSON.parse(index.contents[0]!.text as string);
    expect(indexBody.principles.length).toBeGreaterThan(0);
    expect(indexBody.categories).toHaveLength(7);
    expect(indexBody).not.toHaveProperty('attribution');

    const principleId = indexBody.principles[0].id as string;
    const detail = await client.readResource({
      uri: `webstylebook://design-principles/${principleId}`,
    });
    const detailBody = JSON.parse(detail.contents[0]!.text as string);
    expect(detailBody.id).toBe(principleId);
    expect(detailBody.placement.length).toBeGreaterThan(0);
    expect(detailBody.apply.length).toBeGreaterThan(0);
    expect(detailBody.verify.length).toBeGreaterThan(0);
    expect(detailBody).not.toHaveProperty('attribution');
  });

  it('reads the principles index and a fully attributed principle detail', async () => {
    const index = await client.readResource({ uri: 'webstylebook://principles' });
    const indexBody = JSON.parse(index.contents[0]!.text as string);
    expect(indexBody.principles).toHaveLength(29);
    expect(indexBody.categories).toHaveLength(6);
    expect(indexBody.attribution.sourceLicense.name).toBe('CC BY-NC-ND 4.0');
    expect(indexBody.attribution.authoredContentLicense.name).toBe('MIT');

    const detail = await client.readResource({ uri: 'webstylebook://principles/hicks-law' });
    const detailBody = JSON.parse(detail.contents[0]!.text as string);
    expect(detailBody.id).toBe('hicks-law');
    expect(detailBody.caution.en).toBeTruthy();
    expect(detailBody.evidence.references[0].title).toBeTruthy();
    expect(detailBody.evidence.references[0].url).toMatch(/^https:\/\//);
    expect(detailBody.attribution.sourceName).toBe('Laws of UX');
  });

  it('reads the attributed reference index and one full reference detail', async () => {
    const index = await client.readResource({ uri: 'webstylebook://references' });
    const indexBody = JSON.parse(index.contents[0]!.text as string);
    expect(indexBody.schema).toBe('webstylebook.reference-library.v1');
    expect(indexBody.count).toBe(520);
    expect(indexBody.references).toHaveLength(520);
    expect(indexBody.attribution.sourceLicense.name).toBe('CC BY 4.0');
    expect(indexBody.tags).toContain('Dark Mode');

    const detail = await client.readResource({ uri: 'webstylebook://references/linear' });
    const detailBody = JSON.parse(detail.contents[0]!.text as string);
    expect(detailBody.id).toBe('linear');
    expect(detailBody.tokens.colors).toBeDefined();
    expect(detailBody.analysis.notes.ko).toBeTruthy();
    expect(detailBody.attribution.sourceLicense.name).toBe('CC BY 4.0');
    expect(detailBody.attribution.rightsNotice.en).toMatch(/property/i);
  });

  it('state-recipe URI validates the surface segment, not just the state id (r3)', async () => {
    // 'populated' is a data-table recipe; requesting it under /chat must NOT succeed
    const wrong = await client.readResource({ uri: 'webstylebook://states/chat/populated' });
    const wb = JSON.parse(wrong.contents[0]!.text as string);
    expect(wb.error, 'cross-surface recipe URI must be a not-found').toBeTruthy();
    expect(wb.id).toBeUndefined();
    const right = await client.readResource({ uri: 'webstylebook://states/data-table/populated' });
    expect(JSON.parse(right.contents[0]!.text as string).id).toBe('populated');
  });

  it('recommend: structuredContent + text fallback + golden expectations', async () => {
    const r = await client.callTool({
      name: 'recommend_design_direction',
      arguments: {
        productType: 'operational-saas',
        productDescription: 'Daily monitoring dashboard for SREs; high density; must not look busy.',
        tone: ['calm', 'technical'], density: 'high', usageFrequency: 'daily', avoid: ['cyberpunk decoration'],
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.candidates.map((c: any) => c.styleId)).toContain('runtime-signal');
    expect(sc.rejected.map((x: any) => x.styleId)).toContain('cyberpunk-glitch');
    expect(sc.rejected.find((x: any) => x.styleId === 'cyberpunk-glitch').reasonCodes).toContain('EXPLICITLY_AVOIDED');
    const text = (r.content as any[]).find((c) => c.type === 'text')?.text ?? '';
    expect(text).toContain('runtime-signal');
    for (const candidate of sc.candidates) {
      expect(candidate.look).toMatchObject({ essence: expect.any(String), resourceUri: `webstylebook://styles/${candidate.styleId}` });
      expect(candidate.look.moods).toHaveLength(6);
    }
    expect(text).toContain('look:');
  });

  it('audit_page_structure: flags banned patterns in submitted markup and says what to do', async () => {
    const r = await client.callTool({
      name: 'audit_page_structure',
      arguments: {
        styleId: 'quiet-utility',
        html: '<main><section style="text-align:center"><p>New</p><h1>Run payroll in minutes</h1><p>All-in-one HR platform for modern growing teams everywhere.</p><a href="/s">Start free trial</a><a href="/d">Book a demo</a></section><section><h2>Trusted by 2,000+ teams</h2></section></main>',
        locale: 'ko',
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.identity.schema).toBe('webstylebook.structure-audit.v2');
    expect(sc.findings.map((finding: any) => finding.patternId)).toEqual(expect.arrayContaining(['centered-stack-hero', 'trusted-by-band']));
    expect(sc.findings.find((finding: any) => finding.patternId === 'centered-stack-hero').fix.length).toBeGreaterThan(20);
    const text = (r.content as any[]).find((c) => c.type === 'text')?.text ?? '';
    expect(text).toContain('# 페이지 구조 감사');
    expect(text).toContain('centered-stack-hero');
    const bad = await client.callTool({ name: 'audit_page_structure', arguments: { html: '<main></main>', styleId: 'quiet-utilty' } });
    expect(bad.isError).toBe(true);
    expect((bad.structuredContent as any).error.code).toBe('STYLE_NOT_FOUND');
    expect((bad.structuredContent as any).suggestions).toContain('quiet-utility');
  });

  it('get_ui_state_plan: required states for checkout', async () => {
    const r = await client.callTool({ name: 'get_ui_state_plan', arguments: { surfaceId: 'checkout' } });
    const sc = r.structuredContent as any;
    expect(sc.required.map((s: any) => s.id)).toContain('payment-declined');
    expect(sc.implementationOrder.length).toBeGreaterThan(5);
  });

  it('search_design_references: filters deterministically and localizes concise results', async () => {
    const r = await client.callTool({
      name: 'search_design_references',
      arguments: {
        query: 'linear',
        category: 'technology',
        tags: ['Dark Mode', 'SaaS'],
        locale: 'ko',
        limit: 3,
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.totalMatches).toBe(1);
    expect(sc.returned).toBe(1);
    expect(sc.results[0].id).toBe('linear');
    expect(sc.results[0].summary).toMatch(/[가-힣]/);
    expect(typeof sc.results[0].summary).toBe('string');
    expect(sc.results[0]).not.toHaveProperty('tokens');
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('# 디자인 레퍼런스');
    expect(fallback).toContain('Linear');
    expect(fallback).toContain('리소스:');
    expect((r.content as any[]).some((item) => item.type === 'resource_link'
      && item.uri === 'webstylebook://references/linear')).toBe(true);
  });

  it('get_design_reference: returns one localized full reference with attribution and rights', async () => {
    const r = await client.callTool({
      name: 'get_design_reference',
      arguments: { referenceId: 'linear', locale: 'ja' },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.reference.id).toBe('linear');
    expect(sc.reference.tokens.motion).toBeDefined();
    expect(sc.reference.analysis.notes).toMatch(/[ぁ-んァ-ヶ一-龠]/);
    expect(typeof sc.reference.analysis.notes).toBe('string');
    expect(sc.attribution.sourceLicense.name).toBe('CC BY 4.0');
    expect(sc.attribution.adaptationNotice).toMatch(/[ぁ-んァ-ヶ一-龠]/);
    expect(sc.attribution.rightsNotice).toMatch(/[ぁ-んァ-ヶ一-龠]/);
    expect(sc.library.sourceRevision).toMatch(/^[0-9a-f]{40}$/);
  });

  it('get_design_principle_plan: returns placement and verification guidance with resource links', async () => {
    const repo = CatalogRepository.load();
    const principle = repo.data.designPrinciples.find((item) => item.references.length > 0)!;
    const r = await client.callTool({
      name: 'get_design_principle_plan',
      arguments: {
        principleIds: [principle.id],
        locale: 'ko',
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.principles[0].id).toBe(principle.id);
    expect(sc.principles[0].categoryId).toBe(principle.category);
    expect(sc.principles[0].placement.length).toBeGreaterThan(0);
    expect(sc.principles[0].apply.length).toBeGreaterThan(0);
    expect(sc.principles[0].verify.length).toBeGreaterThan(0);
    expect(sc.principles[0].relatedDesignPrincipleIds).toBeDefined();
    expect(sc.principles[0].relatedUxPrincipleIds).toBeDefined();
    expect(sc.principles[0].references).toEqual(principle.references);
    expect(sc).not.toHaveProperty('attribution');
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('# 디자인 원칙 계획');
    expect(fallback).toContain('- 배치:');
    expect(fallback).toContain('- 참고 자료:');
    expect(fallback).toContain(principle.references[0]!.publisher);
    expect(fallback).toContain('리소스:');
    expect((r.content as any[]).filter((item) => item.type === 'resource_link')).toHaveLength(1);
  });

  it('localizes the complete design-principle text fallback for Japanese', async () => {
    const principleId = CatalogRepository.load().data.designPrinciples[0]!.id;
    const r = await client.callTool({
      name: 'get_design_principle_plan',
      arguments: { principleIds: [principleId], locale: 'ja' },
    });
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('# デザイン原則プラン');
    expect(fallback).toContain('- 関連性:');
    expect(fallback).toContain('- 設計上の問い:');
    expect(fallback).toContain('- 配置:');
    expect(fallback).toContain('リソース:');
    expect(fallback).not.toContain('- Relevance:');
    expect(fallback).not.toContain('- Placement:');
  });

  it('get_ux_principle_plan: the text names the checks only participants or analytics can answer', async () => {
    const result = await client.callTool({ name: 'get_ux_principle_plan', arguments: { principleIds: ['hicks-law'], locale: 'en' } });
    const { inspect } = (result.structuredContent as { principles: Array<{ inspect: { try: Array<{ text: string }>; needsResearch: string[] } }> }).principles[0]!;
    const text = (result.content as Array<{ text: string }>)[0]!.text;
    expect(inspect.needsResearch.length).toBeGreaterThan(0);
    expect(text).toContain(`- Only participants or analytics can show: ${inspect.needsResearch.join(' · ')}`);
    expect(text).toContain(`- Verify: ${inspect.try.map((item) => item.text).join(' · ')}`);
  });

  it('get_ux_principle_plan: returns a focused, evidence-labeled plan and resource links', async () => {
    const r = await client.callTool({
      name: 'get_ux_principle_plan',
      arguments: {
        outcomes: ['feedback'],
        surface: 'chat',
        phase: 'interaction',
        limit: 2,
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.principles.map((principle: any) => principle.id))
      .toEqual(['doherty-threshold', 'flow']);
    expect(sc.principles[0].apply.length).toBeGreaterThan(0);
    expect(sc.principles[0].verify.length).toBeGreaterThan(0);
    expect(sc.principles[0].evidence.confidence).toBeTruthy();
    expect(sc.attribution.sourceLicense.name).toBe('CC BY-NC-ND 4.0');
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('webstylebook://principles/doherty-threshold');
    expect((r.content as any[]).filter((item) => item.type === 'resource_link')).toHaveLength(2);
  });

  it('get_design_audit_plan: returns localized evidence contracts without multilingual policy payloads', async () => {
    const r = await client.callTool({
      name: 'get_design_audit_plan',
      arguments: {
        styleId: 'platform-core',
        surfaces: ['settings'],
        designPrincipleIds: ['explicit-labels-and-semantics'],
        uxPrincipleIds: ['mental-model'],
        includeDocumentation: false,
        locale: 'ko',
      },
    });
    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.verdicts.map((verdict: any) => verdict.id)).toContain('NOT_VERIFIED');
    expect(sc.identity.schema).toBe('webstylebook.audit-plan.v1');
    expect(sc.identity.planHash).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(sc.evidenceRule).toMatch(/증거/);
    expect(sc.evidenceLegend.screenshot).toMatch(/스크린샷/);
    expect(sc.applicabilityLegend.always).toMatch(/검사/);
    expect(sc.checks.some((check: any) => check.id === 'opening-demonstrates-product')).toBe(false);
    expect(sc.checks.some((check: any) => check.applicability === 'workflow-only')).toBe(false);
    expect(sc.checks.some((check: any) => check.id === 'copy-uses-audience-language')).toBe(true);
    expect(sc.checks.some((check: any) => check.id === 'copy-avoids-pseudo-precision')).toBe(true);
    expect(sc.checks.some((check: any) => check.id === 'copy-matches-claims-to-support')).toBe(true);
    expect(sc.checks.some((check: any) => check.id === 'copy-is-concrete-and-specific')).toBe(true);
    expect(sc.checks.some((check: any) => check.id === 'copy-prominence-matches-substance')).toBe(true);
    expect(sc.principles.design[0].id).toBe('explicit-labels-and-semantics');
    expect(sc.principles.ux[0].evidenceConfidence).toBeTruthy();
    expect(JSON.stringify(sc)).not.toContain('"ja":');
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('# 디자인 감사 계획');
    expect(fallback).toContain('판정:');
    expect(fallback).toContain('NOT_VERIFIED');
    expect(fallback).toContain(`계획 해시: ${sc.identity.planHash}`);
    expect(fallback).toContain('keyboard-focus-is-visible');
    expect((r.content as any[]).some((item) => item.type === 'resource_link'
      && item.uri === 'webstylebook://styles/platform-core')).toBe(true);
  });

  it('validate_design_audit_result: validates complete evidence and returns stable identities', async () => {
    const repo = CatalogRepository.load();
    const planInput = {
      surfaces: ['global'] as const,
      includeGroups: ['build'] as const,
      includeDocumentation: false,
      locale: 'ko' as const,
    };
    const plan = planDesignAudit(planInput, repo);
    const targetId = 'home-desktop';
    const evidence: any[] = [];
    const results: any[] = [];
    for (const check of plan.checks) {
      const evidenceRefs = check.evidenceTypes.map((type) => {
        const id = `${check.id}-${type}`;
        evidence.push({
          id,
          targetId,
          type,
          phase: type === 'interaction' ? 'after' : 'static',
          summary: `${check.id} ${type} evidence`,
          outcome: 'passed',
          artifactRef: `artifacts/${id}.json`,
        });
        return id;
      });
      results.push({
        checkId: check.id,
        targetId,
        verdict: 'PASS',
        evidenceRefs,
        rationale: '필요한 증거를 모두 확인했습니다.',
      });
    }

    const r = await client.callTool({
      name: 'validate_design_audit_result',
      arguments: {
        plan: planInput,
        expectedPlanHash: plan.identity.planHash,
        targets: [{
          id: targetId,
          surface: 'global',
          route: '/',
          viewport: { width: 1440, height: 900 },
          theme: 'light',
        }],
        evidence,
        results,
      },
    });

    expect(r.isError).toBeFalsy();
    const sc = r.structuredContent as any;
    expect(sc.valid).toBe(true);
    expect(sc.identity.schema).toBe('webstylebook.audit-result.v1');
    expect(sc.identity.planHash).toBe(plan.identity.planHash);
    expect(sc.coverage).toMatchObject({ state: 'full', expectedSlots: 5, missingSlots: 0 });
    expect(sc.verdictCounts.PASS).toBe(5);
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain('# 디자인 감사 결과 검증');
    expect(fallback).toContain('계약: 유효');
    expect(fallback).toContain(`결과 해시: ${sc.identity.resultHash}`);
  });

  it.each([
    ['ko', '# UX 원칙 계획', '- 관련성:', '- 설계 질문:', '리소스:'],
    ['ja', '# UX原則プラン', '- 関連性:', '- 設計上の問い:', 'リソース:'],
  ])('localizes the complete UX principle text fallback for %s', async (
    locale, title, relevance, question, resources,
  ) => {
    const r = await client.callTool({
      name: 'get_ux_principle_plan',
      arguments: { principleIds: ['working-memory'], locale },
    });
    const fallback = (r.content as any[]).find((item) => item.type === 'text')?.text ?? '';
    expect(fallback).toContain(title);
    expect(fallback).toContain(relevance);
    expect(fallback).toContain(question);
    expect(fallback).toContain(resources);
    expect(fallback).not.toContain('- Relevance:');
    expect(fallback).not.toContain('- Design question:');
  });

  it('compose_design_tokens: css-variables with contrast awareness', async () => {
    const r = await client.callTool({
      name: 'compose_design_tokens',
      arguments: { primaryStyleId: 'runtime-signal', format: 'css-variables', colorMode: 'dark' },
    });
    const sc = r.structuredContent as any;
    expect(sc.rendered).toContain('--color-canvas');
    expect(Array.isArray(sc.warnings)).toBe(true);
    // Tokens set values; the look and the layout are on the style resource and in start_ui_design.
    expect(sc).not.toHaveProperty('structure');
  });

  it('compare_design_directions: no single winner', async () => {
    const r = await client.callTool({
      name: 'compare_design_directions',
      arguments: { directions: [{ primaryStyleId: 'runtime-signal' }, { primaryStyleId: 'cyberpunk-glitch' }] },
    });
    const sc = r.structuredContent as any;
    expect(sc.directions).toHaveLength(2);
    expect(sc.note.toLowerCase()).toContain('no single winner');
  });

  it('unknown style id -> STYLE_NOT_FOUND with suggestions', async () => {
    const r = await client.callTool({ name: 'compose_design_tokens', arguments: { primaryStyleId: 'runtime-signl', format: 'json' } });
    expect(r.isError).toBe(true);
    const sc = r.structuredContent as any;
    expect(sc.error.code).toBe('STYLE_NOT_FOUND');
    expect(sc.suggestions).toContain('runtime-signal');
  });

  it('unknown design reference id -> REFERENCE_NOT_FOUND with suggestions', async () => {
    const r = await client.callTool({
      name: 'get_design_reference',
      arguments: { referenceId: 'lineaar' },
    });
    expect(r.isError).toBe(true);
    const sc = r.structuredContent as any;
    expect(sc.error.code).toBe('REFERENCE_NOT_FOUND');
    expect(sc.suggestions).toContain('linear');
  });

  it('unknown surface -> STATE_SURFACE_NOT_FOUND', async () => {
    const r = await client.callTool({ name: 'get_ui_state_plan', arguments: { surfaceId: 'nope' } });
    expect(r.isError).toBe(true);
    expect((r.structuredContent as any).error.code).toBe('STATE_SURFACE_NOT_FOUND');
  });

  it('unknown design principle id -> DESIGN_PRINCIPLE_NOT_FOUND with suggestions', async () => {
    const principleId = CatalogRepository.load().data.designPrinciples[0]!.id;
    const nearMiss = `${principleId}x`;
    const r = await client.callTool({
      name: 'get_design_principle_plan',
      arguments: { principleIds: [nearMiss] },
    });
    expect(r.isError).toBe(true);
    const sc = r.structuredContent as any;
    expect(sc.error.code).toBe('DESIGN_PRINCIPLE_NOT_FOUND');
    expect(sc.suggestions).toContain(principleId);
  });

  it('design principle planner requires at least one selector', async () => {
    const r = await client.callTool({ name: 'get_design_principle_plan', arguments: {} });
    expect(r.isError).toBe(true);
    expect((r.structuredContent as any).error.code).toBe('INVALID_INPUT');
  });

  it('unknown UX principle id -> UX_PRINCIPLE_NOT_FOUND with suggestions', async () => {
    const r = await client.callTool({
      name: 'get_ux_principle_plan',
      arguments: { principleIds: ['hicks-lw'] },
    });
    expect(r.isError).toBe(true);
    const sc = r.structuredContent as any;
    expect(sc.error.code).toBe('UX_PRINCIPLE_NOT_FOUND');
    expect(sc.suggestions).toContain('hicks-law');
  });

  it('UX principle planner requires at least one selector', async () => {
    const r = await client.callTool({ name: 'get_ux_principle_plan', arguments: {} });
    expect(r.isError).toBe(true);
    expect((r.structuredContent as any).error.code).toBe('INVALID_INPUT');
  });

  it('avoiding every surviving style for a narrow product -> NO_COMPATIBLE_STYLE', async () => {
    // derive the surviving pool dynamically (robust to facet changes), then avoid all of it.
    const repo = CatalogRepository.load();
    // operational-saas keeps 20 survivors (the avoid limit); consumer-app keeps 23 since web-stylebook a8515dd.
    const probe = recommendDesignDirection({ productType: 'operational-saas', productDescription: 'x' }, repo);
    const rejected = new Set(probe.rejected.map((r) => r.styleId));
    const survivors = repo.allStyles().map((s) => s.id).filter((id) => !rejected.has(id));
    expect(survivors.length).toBeGreaterThan(0);
    expect(survivors.length).toBeLessThanOrEqual(20);
    const r = await client.callTool({ name: 'recommend_design_direction', arguments: { productType: 'operational-saas', productDescription: 'x', avoid: survivors } });
    expect(r.isError).toBe(true);
    const sc = r.structuredContent as any;
    expect(sc.error.code).toBe('NO_COMPATIBLE_STYLE');
    expect(sc.suggestions.length).toBeGreaterThan(0);
  });

  it('zod input validation rejects bad args', async () => {
    const r = await client.callTool({ name: 'recommend_design_direction', arguments: { productDescription: 'x', candidateLimit: 99 } }).catch((e) => ({ thrown: e }));
    // SDK may surface this as isError or a thrown protocol error; either is acceptable, but it must NOT silently succeed with 99 candidates
    if ('thrown' in (r as any)) { expect((r as any).thrown).toBeTruthy(); } else { expect((r as any).isError ?? false).toBeTruthy(); }
  });

  it('compose_design_tokens secondary overlay surfaces accentSecondary', async () => {
    const r = await client.callTool({ name: 'compose_design_tokens', arguments: { primaryStyleId: 'runtime-signal', secondaryStyleId: 'quiet-utility', format: 'json', colorMode: 'light' } });
    expect((r.structuredContent as any).tokens.color.accentSecondary).toBe(CatalogRepository.load().getStyle('quiet-utility')!.accent);
    const website = await client.callTool({ name: 'compose_design_tokens', arguments: { primaryStyleId: 'runtime-signal', secondaryStyleId: 'quiet-utility', format: 'json', colorMode: 'light', mood: 'original' } });
    const sc = website.structuredContent as any;
    expect(sc.tokens.color.accentSecondary).toBeTruthy();
    expect(sc.notes.some((n: string) => n.includes('Secondary overlay'))).toBe(true);
  });

  it('empty / invalid accentOverride never produces a corrupt success (#1/#2)', async () => {
    for (const bad of ['', 'red', '#xyz']) {
      const r: any = await client.callTool({ name: 'compose_design_tokens', arguments: { primaryStyleId: 'brutalist-grid', format: 'css-variables', accentOverride: bad } }).catch((e) => ({ thrown: e }));
      if ('thrown' in r) { expect(r.thrown).toBeTruthy(); continue; } // schema rejected at protocol layer (-32602)
      // if it ever returns a result, it must be an error — NOT a success with an empty accent token
      expect(r.isError, `accentOverride='${bad}' should not succeed`).toBe(true);
      const code = (r.structuredContent as any)?.error?.code;
      if (code) expect(code).not.toBe('STYLE_NOT_FOUND'); // a color problem is not a missing style
      const text = (r.content as any[]).find((c) => c.type === 'text')?.text ?? '';
      expect(text).not.toContain('--color-accent: ;');
    }
  });

  it('lists 10 prompts and renders one', async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name).sort()).toEqual([
      'audit-design-direction', 'audit-design-principles', 'audit-ux-principles', 'build-page',
      'complete-ui-states', 'design-product', 'design-screen', 'improve-ui', 'redesign-with-style',
      'review-in-fresh-context',
    ]);
    expect([...PROMPT_NAMES].sort()).toEqual(prompts.map((p) => p.name).sort());
    const got = await client.getPrompt({ name: 'design-product', arguments: { product: 'SRE dashboard' } });
    expect(got.messages[0]!.content.type).toBe('text');
    expect((got.messages[0]!.content as any).text).toMatch(/^1\. start_ui_design/m);
    expect((got.messages[0]!.content as any).text).toContain('audit_copy once');
  });

  it('build-page walks one page from start_ui_design to one copy check', async () => {
    const got = await client.getPrompt({ name: 'build-page', arguments: { product: 'a payments API', pageRole: 'marketing-landing', locale: 'ko' } });
    const text = (got.messages[0]!.content as any).text as string;
    const order = ['start_ui_design', 'compose_design_tokens', 'Look at the page at a phone and a desktop width', 'audit_copy'];
    const at = order.map((tool) => text.indexOf(tool));
    expect(at.every((index) => index >= 0), text).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(text).toContain('"a payments API"');
    expect(text).toContain('marketing-landing');
    expect(text).toContain('locale "ko"');
    await expect(client.getPrompt({ name: 'build-page', arguments: { product: 'x', pageRole: 'homepage' } })).rejects.toThrow();
  });

  it('review-in-fresh-context judges first impressions before any tool, stays read-only and plans every measured group', async () => {
    const args = { request: 'a checkout page for a bakery', target: 'http://localhost:3000/checkout' };
    const text = ((await client.getPrompt({ name: 'review-in-fresh-context', arguments: { ...args, styleId: 'platform-core' } })).messages[0]!.content as any).text as string;
    const order = ['five seconds', 'keyboard only', 'audit_rendered_checks', 'audit_page_structure', 'build_style_specimen', 'get_design_audit_plan', 'validate_design_audit_result'];
    const at = order.map((step) => text.indexOf(step));
    expect(at.every((index) => index >= 0), text).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(text).toContain('"a checkout page for a bakery"');
    expect(text).toMatch(/Do not read the builder's notes/);
    expect(text).toMatch(/Stay read-only/);
    expect(text).toContain('shows "hover"');
    expect(text).toContain('["build","layout","fidelity","content","behavior","principles","docs","anti-patterns","structure","assets","copy","craft","interaction-states"]');
    const plain = ((await client.getPrompt({ name: 'review-in-fresh-context', arguments: args })).messages[0]!.content as any).text as string;
    expect(plain).not.toContain('build_style_specimen');
    expect(plain).toContain('do not guess one from the page');
    expect(plain).toMatch(/^5\. Call get_design_audit_plan with includeGroups/m);
  });
});
