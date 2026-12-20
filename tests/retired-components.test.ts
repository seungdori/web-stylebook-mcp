// The 2026-12 catalog split toast-snackbar into toast and badge-chip into badge and chip. A client that saved an old
// component URI still gets the entries that replaced it, and a URI that never existed is still "not found".
import { beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { RETIRED_COMPONENTS } from '../src/protocol/register-resources.js';

const repo = CatalogRepository.load();
let client: Client;
beforeAll(async () => {
  const server = createWebStylebookServer(repo);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'retired-components-test', version: '0.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});
const read = async (uri: string) => JSON.parse((await client.readResource({ uri })).contents[0]!.text as string);

describe('retired component ids', () => {
  it('names only ids the catalog no longer has, replaced by ids it does have', () => {
    for (const [id, replacements] of RETIRED_COMPONENTS) {
      expect(repo.getComponent(id), id).toBeUndefined();
      for (const replacement of replacements) expect(repo.getComponent(replacement), `${id} -> ${replacement}`).toBeDefined();
    }
  });

  it('resolves an old URI to the entries that replaced it', async () => {
    const body = await read('webstylebook://components/badge-chip');
    expect(body.retired).toBe(true);
    expect(body.replacedBy.map((entry: { uri: string }) => entry.uri)).toEqual(['webstylebook://components/badge', 'webstylebook://components/chip']);
    expect(body.replacedBy[0].component).toEqual(repo.getComponent('badge'));
    expect(body.note).toContain("'badge' and 'chip'");
    expect((await read('webstylebook://components/toast-snackbar')).replacedBy[0].component.id).toBe('toast');
  });

  it('keeps an unknown id an error and leaves retired ids out of the list', async () => {
    expect(await read('webstylebook://components/no-such-component')).toEqual({ error: "component 'no-such-component' not found" });
    const listed = (await client.listResources()).resources.map((resource) => resource.uri).filter((uri) => uri.startsWith('webstylebook://components/'));
    expect(listed).toHaveLength(repo.data.components.length);
    for (const uri of listed) expect((await read(uri)).error, uri).toBeUndefined();
    expect(listed.some((uri) => /toast-snackbar|badge-chip/.test(uri))).toBe(false);
    expect((await read('webstylebook://manifest')).counts.components).toBe(repo.data.components.length);
  });

  // Found in review: a plain-object lookup answered these with Object.prototype members and the read threw.
  it.each(['constructor', 'toString', 'hasOwnProperty', '__proto__'])('treats %s as an unknown component', async (id) => {
    expect(await read(`webstylebook://components/${id}`)).toEqual({ error: `component '${id}' not found` });
  });
});
