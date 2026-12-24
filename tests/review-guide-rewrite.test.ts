// Independent review of the 2026-12 guide rewrite: what an agent receives when it follows start_ui_design and its own
// `next` calls, checked against the rules the rewrite set for itself.
import { beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { ok } from '../src/protocol/result.js';
import { requestKeys } from '../src/recommendation/lexicon.js';
import { createWebStylebookServer } from '../src/server.js';
import { START_UI_DESIGN_BUDGET_BYTES, renderStartUiDesign, startUiDesign } from '../src/start/start-ui-design.js';

const repo = CatalogRepository.load();
let client: Client;
beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'review-guide-rewrite', version: '0.0.0' });
  await Promise.all([createWebStylebookServer(repo).connect(serverTransport), client.connect(clientTransport)]);
});

describe('demo content stays out of the calls start_ui_design asks for next', () => {
  it.each([
    ['editorial-silence', /The Salt Year|turn the opening pages/],
    ['brutalist-grid', /CONCRETE INDEX|bus station photograph|Preston/],
    ['aurora-gradient', /fjord|tour headings/],
    ['cyberpunk-glitch', /on a bench|your ticket/],
  ])('%s: the first next call returns no instruction about the demo page', async (styleId, demo) => {
    const next = startUiDesign({ productDescription: 'An invoicing tool', styleId }, repo).next[0]!;
    const result = await client.callTool({ name: 'compose_design_tokens', arguments: (next as { arguments: Record<string, unknown> }).arguments });
    expect(result.isError).toBeFalsy();
    expect(JSON.stringify(result.structuredContent)).not.toMatch(demo);
  });
});

describe('"store" as a verb is not a shop', () => {
  it.each([
    'A page that lets users store recipes', 'Collect and store receipts app', 'An app to upload and store photos',
    'Store your files safely', 'Tool where teams store passwords',
  ])('%s', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).not.toBe('commerce');
  });

  it.each(['Furniture store', 'Online clothing store', 'A pet store'])('%s is still a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).toBe('commerce');
  });
});

describe('start_ui_design budget with a real brief', () => {
  // The benchmark sends "A page" with an explicit page role, so inferred facets never add assumptions to the result.
  it.each(['macos-liquid-glass', 'quiet-utility'])('%s stays within the budget', (styleId) => {
    const result = startUiDesign({
      productDescription: '차분하고 전문적인 온라인 매거진 구독 상품 상세 페이지. 다크 모드와 라이트 모드 지원', locale: 'ko', productType: 'content-editorial', styleId,
    }, repo);
    expect(Buffer.byteLength(JSON.stringify(ok(result, renderStartUiDesign(result))))).toBeLessThanOrEqual(START_UI_DESIGN_BUDGET_BYTES);
  });
});

describe('copy voice on a changelog page', () => {
  it('is not the shop\'s', () => {
    const result = startUiDesign({ productDescription: 'Changelog page for an online shop', productType: 'commerce' }, repo);
    expect(result.copy.voice?.productType).not.toBe('commerce');
  });
});

// Second round: the fixes themselves.
describe('a change history inside another page does not make it a docs page', () => {
  it.each([
    ['대시보드에 변경 이력 표시', 'dashboard'],
    ['재고 관리 대시보드. 재고 변경 이력을 보여 줍니다', 'dashboard'],
    ['Admin dashboard with release notes', 'dashboard'],
    ['Blog post about our release notes', 'blog-article'],
  ])('%s', (productDescription, role) => {
    expect(startUiDesign({ productDescription, productType: 'operational-saas' }, repo).page.pageRole?.value).toBe(role);
  });

  it.each(['계약서 변경 이력 관리 시스템', '契約書の変更履歴を管理するシステム'])('%s is a tool, not a page to read', (productDescription) => {
    expect(startUiDesign({ productDescription, productType: 'operational-saas' }, repo).page.pageRole?.value).not.toBe('docs');
  });
});

describe('"store" in the places a brief uses it', () => {
  it('reads a primary task as a verb', () => {
    expect(startUiDesign({ productDescription: 'Recipe notebook', primaryTasks: ['store recipes', 'share recipes'] }, repo).page.productType.value).not.toBe('commerce');
  });

  it.each([
    'Upload, store and share files', 'Store passwords', 'Easily store receipts', 'A place where families store photos', 'Notes app\nStore your notes',
  ])('%s is not a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).not.toBe('commerce');
  });

  it.each(['Grocery and store pickup site', 'Restaurant and store menu', 'A studio and store called Mori'])('%s is a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).toBe('commerce');
  });
});

describe('the served contract', () => {
  it('differs from the pinned one in provenance.notes and nothing else', () => {
    // Written without withoutSpecimenNotes, which the parity tests share with the code they check.
    for (const style of repo.allStyles()) {
      const pinned = repo.visualContracts.resolve(style.id);
      const served = repo.getVisualContract(style.id);
      expect({ ...served, provenance: { ...served.provenance, notes: pinned.provenance.notes } }, style.id).toEqual(pinned);
      expect(pinned.provenance.notes, style.id).toEqual(expect.arrayContaining(served.provenance.notes));
    }
  });
});

// Third round.
describe('"store" as a verb after a verb or a negation the list lacks', () => {
  it.each([
    'Never store passwords in plain text', 'Save, tag, and store bookmarks', 'Warehouse app: receive, store and ship pallets', 'Record, store and replay calls',
    'Cloud drive - store anything', 'App (store and share photos)',
  ])('%s is not a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).not.toBe('commerce');
  });

  it('reads a task written as a list item', () => {
    expect(startUiDesign({ productDescription: 'Recipe notebook', primaryTasks: ['- store recipes'] }, repo).page.productType.value).not.toBe('commerce');
  });

  it.each(['Pet supply store', 'Art supply store website', 'Office supply store'])('%s is a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).toBe('commerce');
  });
});

describe('a dashboard that has a change-history page is still a dashboard', () => {
  it.each(['주문 변경 이력 페이지가 있는 관리자 대시보드', 'Admin dashboard with a changelog page'])('%s', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.pageRole?.value).toBe('dashboard');
  });
});

// Fourth round.
describe('a changelog page is only a hint: another page named in the brief wins', () => {
  it.each([
    ['Company homepage with a release notes page', 'marketing-landing'],
    ['Admin panel with a changelog page', 'dashboard'],
    ['회사 홈페이지. 릴리스 노트 페이지 포함', 'marketing-landing'],
    ['管理画面とリリースノートページ', 'dashboard'],
    ['SaaS website with a changelog page', 'marketing-landing'],
    ['스타트업 웹사이트와 릴리스 노트 페이지', 'marketing-landing'],
    ['オープンソースのウェブサイトと更新履歴ページ', 'marketing-landing'],
  ])('%s', (productDescription, role) => {
    expect(startUiDesign({ productDescription }, repo).page.pageRole?.value).toBe(role);
  });

  it.each([
    ['관리자 콘솔의 변경 이력 페이지', 'docs'],
    ['ホームページの更新履歴ページ', 'docs'],
    ['Changelog page for the admin panel', 'docs'],
    ['Changelog page in our dashboard', 'docs'],
    ['Release notes page on our website', 'docs'],
    ['릴리스 노트 페이지가 있는 회사 홈페이지', 'marketing-landing'],
    ['Homepage with a changelog page for developers', 'marketing-landing'],
  ])('the page that owns the changelog does not replace it: %s', (productDescription, role) => {
    expect(startUiDesign({ productDescription }, repo).page.pageRole?.value).toBe(role);
  });

  it.each(['Changelog page', '업데이트 내역 페이지', '更新履歴ページ', 'Release-notes page'])('%s alone is a docs page', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.pageRole?.value).toBe('docs');
  });
});

describe('"stores" and "store" after a subject are verbs', () => {
  it.each(['This tool stores recipes', 'Vault stores passwords', 'Notes app that syncs and stores drafts', 'The server stores logs', 'A tool that uploads, stores and shares files', 'The server stores and serves files', 'Clinic system stores on local servers'])('%s shares no word with shop styles', (text) => {
    expect(requestKeys(text)).not.toContain('shop');
  });

  it.each(['Children store recipes', 'Staff store shift notes', 'Teams store at scale', 'Phones store photos offline'])('%s is not a shop', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).not.toBe('commerce');
  });
});

describe('a shop named by its plural goods is still a shop', () => {
  it.each(['Sports store redesign', 'Shoes store product page', 'Electronics store product page', 'Sneakers store Berlin', 'Kids store in Busan', 'Store product page'])('%s', (productDescription) => {
    expect(startUiDesign({ productDescription }, repo).page.productType.value).toBe('commerce');
  });
});
