// The opt-in "interaction-states" group: hover, focus and disabled rules read from the submitted HTML and CSS by
// audit_page_structure, the plan entries, and the round trip through validate_design_audit_result.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { DEFAULT_AUDIT_GROUP_IDS, planDesignAudit } from '../src/audit/planner.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { auditPageStructure } from '../src/structure/audit.js';
import { INTERACTION_STATE_CHECK_IDS } from '../src/structure/interaction-states.js';
import { renderStructureAudit } from '../src/structure/render.js';

const repo = CatalogRepository.load();
const statesPage = readFileSync(new URL('./fixtures/craft/pages/states.html', import.meta.url), 'utf8');
const STATIC_IDS = ['interaction-focus-style', 'interaction-hover-style', 'interaction-disabled-style'];

const states = (body: string, css: string[] = [], head = '') => {
  const html = `<!doctype html><html><head>${head}</head><body><main>${body}</main></body></html>`;
  const result = auditPageStructure({ html, css, includeGroups: ['interaction-states'] }, repo);
  return Object.fromEntries(result.interactionStates!.checks.map((check) => [check.checkId.replace('interaction-', '').replace('-style', ''), `${check.verdict}${check.note ? ` (${check.note})` : ''}`]));
};

describe('interaction-state rules', () => {
  it('finds the three planted defects of the states fixture, and stays out of results that did not ask for it', () => {
    const result = auditPageStructure({ html: statesPage, includeGroups: ['interaction-states'], targetId: 'states' }, repo);
    const checks = result.interactionStates!.checks;
    expect(checks.map((check) => `${check.checkId}:${check.verdict}:${check.count}`)).toEqual([
      'interaction-focus-style:FIX_NOW:1', 'interaction-hover-style:RISK:1', 'interaction-disabled-style:RISK:1',
    ]);
    expect(checks[0]!.items[0]).toMatch(/button\.plain:nth-of-type\(1\)$/);
    expect(checks[2]!.items[0]).toMatch(/button\.plain:nth-of-type\(2\)$/);
    expect(result.interactionStates!.results.every((r) => r.remediation)).toBe(true);
    expect(result.interactionStates!.evidence.map((e) => e.id)).toEqual(['states:states:states-failed']);
    expect(renderStructureAudit(result, 'en')).toContain('Interaction states: [FIX_NOW] interaction-focus-style (1)');
    expect(result.guidance.join(' ')).toContain('"interaction-states"');

    const plain = auditPageStructure({ html: statesPage }, repo);
    expect('interactionStates' in plain).toBe(false);
    expect(renderStructureAudit(plain, 'en')).not.toContain('Interaction states');
  });

  it.each([
    ['Tailwind state variants', '<button class="bg-blue-600 text-white outline-none hover:bg-blue-700 focus-visible:ring-2 disabled:opacity-50" disabled>Go</button><button class="bg-blue-600 text-white outline-none hover:bg-blue-700 focus-visible:ring-2">Go</button>', [], { focus: 'PASS', hover: 'PASS', disabled: 'PASS' }],
    ['focus:outline-none alone', '<button class="bg-blue-600 text-white focus:outline-none">Go</button>', [], { focus: 'FIX_NOW', hover: 'RISK', disabled: 'NOT_APPLICABLE' }],
    ['an outline removed only for the pointer', '<button class="b">Go</button>', ['.b{background:#123;color:#fff}.b:hover{background:#234}.b:focus:not(:focus-visible){outline:none}'], { focus: 'PASS', hover: 'PASS', disabled: 'NOT_APPLICABLE' }],
    ['a hidden input that draws focus on its label', '<input type="checkbox" class="sr" id="c"><label for="c">Opt in</label>', ['.sr{outline:none}.sr:focus-visible + label{box-shadow:0 0 0 2px #000}'], { focus: 'PASS', hover: 'NOT_APPLICABLE', disabled: 'NOT_APPLICABLE' }],
    ['a field that shows focus on its wrapper', '<div class="field"><input id="e" type="email"></div>', ['.field input{outline:none;border:1px solid #ccc}.field:focus-within{box-shadow:0 0 0 2px #06f}'], { focus: 'PASS', hover: 'NOT_APPLICABLE', disabled: 'NOT_APPLICABLE' }],
    ['outline: none on every element', '<button class="b">Go</button>', ['*{outline:none}.b{background:#123;color:#fff}.b:hover{background:#234}'], { focus: 'FIX_NOW', hover: 'PASS', disabled: 'NOT_APPLICABLE' }],
    ['hover limited to enabled buttons and a disabled rule', '<button class="b">Go</button><button class="b" disabled>Go</button>', ['.b{background:#123;color:#fff}.b:not(:disabled):hover{background:#234}.b:disabled{opacity:.5}'], { focus: 'PASS', hover: 'PASS', disabled: 'PASS' }],
    ['an aria-disabled link with its own rule', '<a class="b" href="#" aria-disabled="true">Go</a>', ['.b{background:#123;color:#fff;padding:8px}.b:hover{background:#234}.b[aria-disabled="true"]{background:#999}'], { focus: 'PASS', hover: 'NOT_APPLICABLE', disabled: 'PASS' }],
    ['states grouped in :is()', '<button class="b">Go</button>', ['.b{background:#123;color:#fff;outline:none}.b:is(:hover,:focus-visible){background:#234}'], { focus: 'PASS', hover: 'PASS', disabled: 'NOT_APPLICABLE' }],
    ['a page without controls', '<p>Only text.</p>', [], { focus: 'NOT_APPLICABLE', hover: 'NOT_APPLICABLE', disabled: 'NOT_APPLICABLE' }],
  ] as const)('%s', (_, body, css, expected) => {
    expect(states(body, [...css])).toEqual(expected);
  });

  it('withholds PASS when the page links stylesheets that were not submitted', () => {
    expect(states('<button class="b">Go</button>', [], '<link rel="stylesheet" href="/app.css">')).toEqual({
      focus: 'NOT_VERIFIED (linked)', hover: 'NOT_VERIFIED (linked)', disabled: 'NOT_APPLICABLE',
    });
    // A font stylesheet holds no state rules.
    expect(states('<button>Go</button>', [], '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">').focus).toBe('PASS');
  });

  it('speaks Korean and Japanese', () => {
    for (const locale of ['ko', 'ja'] as const) {
      const result = auditPageStructure({ html: statesPage, includeGroups: ['interaction-states'], locale }, repo);
      const en = auditPageStructure({ html: statesPage, includeGroups: ['interaction-states'] }, repo);
      result.interactionStates!.results.forEach((r, i) => expect(r.remediation, locale).not.toBe(en.interactionStates!.results[i]!.remediation));
    }
  });
});

describe('the interaction-states plan group', () => {
  it('is opt-in: the default plan and its hash stay as they were', () => {
    const plain = planDesignAudit({}, repo);
    expect(plain.query.includeGroups).toEqual([...DEFAULT_AUDIT_GROUP_IDS]);
    expect(plain.checks.some((check) => check.id.startsWith('interaction-'))).toBe(false);
    const withStates = planDesignAudit({ includeGroups: ['interaction-states'] }, repo);
    expect(withStates.checks.map((check) => check.id)).toEqual([...INTERACTION_STATE_CHECK_IDS]);
    expect(withStates.checks.map((check) => check.evidenceTypes)).toEqual([['dom'], ['dom'], ['dom'], ['interaction', 'screenshot']]);
    expect(withStates.checks.every((check) => check.applicability === 'when-present' && check.groupId === 'interaction-states')).toBe(true);
    for (const locale of ['ko', 'ja'] as const) {
      const local = planDesignAudit({ includeGroups: ['interaction-states'], locale }, repo);
      local.checks.forEach((check, i) => expect(check.criterion, locale).not.toBe(withStates.checks[i]!.criterion));
    }
  });
});

describe('interaction states over MCP with validate_design_audit_result', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'interaction-states', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  it('validates the static checks with no issue', async () => {
    const audited = await client.callTool({ name: 'audit_page_structure', arguments: { html: statesPage, includeGroups: ['interaction-states'], targetId: 'states', viewportWidth: 1440 } });
    expect(audited.isError).toBeFalsy();
    const section = (audited.structuredContent as { interactionStates: { evidence: unknown[]; results: unknown[] } }).interactionStates;
    const plan = { includeGroups: ['interaction-states'] };
    const planned = await client.callTool({ name: 'get_design_audit_plan', arguments: plan });
    const validated = await client.callTool({
      name: 'validate_design_audit_result',
      arguments: {
        plan, expectedPlanHash: (planned.structuredContent as { identity: { planHash: string } }).identity.planHash,
        targets: [{ id: 'states', surface: 'global', viewport: { width: 1440, height: 900 } }], evidence: section.evidence, results: section.results,
      },
    });
    const body = validated.structuredContent as { issues: Array<{ checkId?: string }>; results: Array<{ checkId: string; verdict: string }> };
    expect(body.issues.filter((i) => i.checkId && STATIC_IDS.includes(i.checkId))).toEqual([]);
    expect(body.results.filter((r) => STATIC_IDS.includes(r.checkId)).map((r) => r.verdict)).toEqual(['FIX_NOW', 'RISK', 'RISK']);
  });

  it('rejects an unknown opt-in group', async () => {
    const r = await client.callTool({ name: 'audit_page_structure', arguments: { html: statesPage, includeGroups: ['craft'] } });
    expect(r.isError).toBe(true);
  });
});
