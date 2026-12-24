import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const source = readFileSync(new URL('client.js', import.meta.url), 'utf8');
const part = (from, to) => source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from)));
const { maySplit, mayFollow } = runInNewContext(part('function maySplit(', '// Move only') + '({maySplit,mayFollow})');
const tabs = [{ sessionId: 'a', tabId: 'desk' }];
assert(maySplit(true, 'subagentchat', tabs, 'desk'));
assert(!maySplit(false, 'subagentchat', tabs, 'desk'));
assert(!maySplit(true, 'browser', tabs, 'desk'));
assert(!maySplit(true, 'subagentchat', [], 'desk'));
assert(!maySplit(true, 'subagentchat', tabs, 'other'));
assert(!maySplit(true, 'subagentchat', [...tabs, ...tabs], 'desk'));
assert(mayFollow(false, tabs, 'b'));
assert(!mayFollow(false, tabs, 'a'));
assert(!mayFollow(true, [], 'a'));
assert(mayFollow(false, [{ sessionId: 'a', kind: 'guide' }], 'a'));
assert(!mayFollow(false, [{ sessionId: 'a', kind: 'subagentchat' }], 'a'));
const { cells, exchange, normalize, fixed, validSite } = runInNewContext(
  [
    part('const icons', 'function Bar('),
    part('const urls', 'const btn'),
    part('const storageKey', '// Session tabs'),
    '({cells,exchange,normalize,fixed,validSite})',
  ].join('\n'),
  { URL, location: { origin: 'https://localhost' } },
);
assert.equal(fixed.length, 5);
assert(fixed.every(validSite));
assert.equal(new URL(fixed[4].url).hostname, 'mail.google.com');
for (const url of [
  'https://localhost',
  'file:///x',
  'https://a:p@example.com',
  'http://example.com',
  'data:,x',
  'javascript:1',
])
  assert(!validSite({ name: 'A', url }));
const { order } = normalize(fixed);
assert.equal(Object.keys(cells('grid', order)).join(','), 'gpt,gemini,deepseek,issues');
assert.equal(Object.keys(cells('gmail', order)).join(','), 'gmail');
assert.deepEqual({ ...cells('trio', order) }, { gpt: '1 / 1 / 4 / 2', gemini: '1 / 3', deepseek: '3 / 3' });
for (const a of order)
  for (const b of order) {
    const after = exchange(order, a, b);
    assert.equal(exchange(after, a, b).join(), order.join());
    assert.equal(after[order.indexOf(a)], b);
    assert.equal(Object.keys(cells('trio', after)).join(), after.slice(0, 3).join());
    for (const mode of ['duo', 'grid', 'lead'])
      assert.equal(new Set(Object.values(cells(mode, after))).size, mode === 'duo' ? 2 : 4);
  }
const extra = { name: 'Extra', id: 'site-1', url: 'https://example.com' };
const custom = normalize([...fixed, extra], ['site-1', 'site-1', 'gone', 'gmail'], 0, 2);
assert.equal(custom.order.length, 6);
assert.equal(custom.x, 0.2);
assert.equal(custom.y, 0.8);
assert.equal(cells('lead', custom.order)['site-1'], '1 / 1 / 4 / 2');
assert.equal(normalize(fixed, custom.order).order.length, 5);
assert(!part('function readWebdeskChat()', 'function Markdown(').includes('mail.google.com'));
assert(!part('function Pane(', 'const storageKey').includes('sessionId'));
assert.equal(JSON.parse(readFileSync(new URL('package.json', import.meta.url))).name, 'dsh-webdesk');
assert(!source.includes('@local/'));
console.log('WebDesk: layouts, swaps, bounds, URLs, export scope OK');
