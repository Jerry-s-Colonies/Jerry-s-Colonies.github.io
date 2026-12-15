const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'resource-packs.js'), 'utf8');

function setup(fetch) {
    function element() {
        return {
            children: [], textContent: '', disabled: false,
            append(...items) { this.children.push(...items); },
            replaceChildren() { this.children = []; },
            setAttribute(key, value) { this[key] = value; },
            addEventListener(event, callback) { this[event] = callback; }
        };
    }
    const nodes = { 'packs-list': element(), 'packs-status': element(), 'packs-refresh': element() };
    const document = { readyState: 'complete', getElementById: id => nodes[id], createElement: element };
    vm.runInNewContext(script, { document, fetch, URL, console });
    return nodes;
}

function release(packs, published_at, id) {
    return { tag_name: `resource-packs-${id}`, id, published_at, draft: false, prerelease: false,
        body: `<!-- frontier-resource-pack-catalog:${JSON.stringify({ schema: 1, packs })} -->` };
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('shows newest catalog with direct links, including packs from older releases', async () => {
    const url = 'https://github.com/Jerry-s-Colonies/Jerry-s-Colonies.github.io/releases/download/old/pack.mcpack';
    const old = release({}, '2026-01-01T00:00:00Z', 1);
    const latest = release({ 'My Pack': { version: '1.2.3', url } }, '2026-02-01T00:00:00Z', 2);
    const nodes = setup(async () => ({ ok: true, json: async () => [old, latest] }));
    await settle();
    assert.equal(nodes['packs-status'].textContent, '1 resource pack available.');
    const [info, link] = nodes['packs-list'].children[0].children;
    assert.equal(info.children[0].textContent, 'My Pack');
    assert.equal(info.children[1].textContent, 'Version 1.2.3');
    assert.equal(link.href, url);
});

test('empty, failed, and refreshed responses are reported', async () => {
    let response = { ok: true, json: async () => [] };
    const nodes = setup(async () => response);
    await settle();
    assert.match(nodes['packs-status'].textContent, /No resource packs/);
    response = { ok: false, status: 403 };
    await nodes['packs-refresh'].click();
    assert.match(nodes['packs-status'].textContent, /Could not load/);
    assert.equal(nodes['packs-refresh'].disabled, false);
});

test('rejects unsafe download URLs', async () => {
    const item = release({ Bad: { version: '1', url: 'javascript:alert(1)' } }, '2026-01-01', 1);
    const nodes = setup(async () => ({ ok: true, json: async () => [item] }));
    await settle();
    assert.match(nodes['packs-status'].textContent, /Could not load/);
    assert.equal(nodes['packs-list'].children.length, 0);
});
