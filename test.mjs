import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const manifest=JSON.parse(readFileSync(new URL('package.json',import.meta.url),'utf8'));
assert.equal(manifest.engines.dsh,'^0.4.0-rc.2');
const launcher=readFileSync(new URL(manifest.exports['./client'],import.meta.url),'utf8');
assert(launcher.includes("'remote:commands'") && !launcher.includes("'remote.commands'"));
assert(launcher.includes("ctx.remote.commands.execute(id,'/webdesk',[])"));
assert(launcher.includes("'conversation.session.header.utilities'"));
const {apply}=await import('./index.js');
let command;apply({commands:{register:c=>command=c}});
assert.equal(command.name,'webdesk');
assert.equal((await command.handler({rawInput:'--unexpected'})).kind,'error');
const source=readFileSync(new URL('client.js',import.meta.url),'utf8');
const part=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)));
assert(!/side\.(float|dock|split|openContent)\(|subagentchat|floatTasks|side\.mounted\.subscribe|remote.commands.execute/.test(source));
const calls=[],snapshot={target:null,floating:false},desk={select:key=>snapshot.mode=key};
let tabs=[];
const side={mounted:{getSnapshot:()=>'session'},openTabs:{getSnapshot:()=>tabs},openTab:k=>calls.push(k),close:id=>{calls.push(id);tabs=tabs.filter(t=>t.tabId!==id)},isExpanded:()=>true,toggleExpanded:()=>calls.push('collapse')};
const {launch,attach}=runInNewContext(part('let docking,timeout,waiting;' , 'ctx.effect(()=>ctx.sidebarRightTabs')+'({launch,attach})',{side,desk,snapshot,setTimeout,clearTimeout,ctx:{effect:()=>{}},bridge:true,update:patch=>Object.assign(snapshot,patch)});
assert.equal(part('function Bar(', 'const urls=').split("h('button'").length,2);
desk.select('trio');launch('session');launch('session');assert.equal(snapshot.mode,'trio');assert(snapshot.floating);desk.moveTo(snapshot.floating?'sidebar':'float');
const own={sessionId:'session',kind:'webdesk',tabId:'mine'};tabs=[own];const release=attach('session',{},'mine');assert(!snapshot.floating);
desk.moveTo(snapshot.floating?'sidebar':'float');release();assert(snapshot.floating&&snapshot.started);assert.equal(snapshot.mode,'trio');
desk.moveTo(snapshot.floating?'sidebar':'float');tabs=[own,{...own,tabId:'other',kind:'terminal'}];attach('session',{},'mine');desk.moveTo(snapshot.floating?'sidebar':'float');
assert.deepEqual(calls,['webdesk','mine','collapse','webdesk','mine']);assert.equal(tabs[0].tabId,'other');
const leave=attach('session',{isConnected:true},'otherdesk');assert(snapshot.floating);desk.moveTo(snapshot.floating?'sidebar':'float');assert(!snapshot.floating);leave();
assert.throws(()=>launch('inactive'),/Session changed/);
const bounds=runInNewContext(part('function bounds(', 'function Surface(')+'bounds');assert.equal(bounds({width:800,height:500,left:800,top:900},1000,600).left,200);
const {cells,exchange,normalize,fixed,validSite}=runInNewContext([
  part('const icons=', 'function Bar('),part('const urls=', 'const btn='),
  part('const storageKey=', '// Session tabs'), '({cells,exchange,normalize,fixed,validSite})'
].join('\n'),{URL,location:{origin:'https://localhost'}});
assert.equal(fixed.length,5);
assert(fixed.every(validSite));
assert.equal(new URL(fixed[4].url).hostname,'mail.google.com');
for(const url of ['https://localhost','file:///x','https://a:p@example.com','http://example.com','data:,x','javascript:1'])assert(!validSite({name:'A',url}));
const {order}=normalize(fixed);
assert.equal(Object.keys(cells('grid',order)).join(','),'gpt,gemini,deepseek,issues');
assert.equal(Object.keys(cells('gmail',order)).join(','),'gmail');
assert.deepEqual({...cells('trio',order)},{gpt:'1 / 1 / 4 / 2',gemini:'1 / 3',deepseek:'3 / 3'});
for(const a of order)for(const b of order){
  const after=exchange(order,a,b);
  assert.equal(exchange(after,a,b).join(),order.join());
  assert.equal(after[order.indexOf(a)],b);
  assert.equal(Object.keys(cells('trio',after)).join(),after.slice(0,3).join());
  for(const mode of ['duo','grid','lead'])assert.equal(new Set(Object.values(cells(mode,after))).size,mode==='duo'?2:4);
}
const extra={name:'Extra',id:'site-1',url:'https://example.com'};
const custom=normalize([...fixed,extra],['site-1','site-1','gone','gmail'],0,2);
assert.equal(custom.order.length,6);assert.equal(custom.x,.2);assert.equal(custom.y,.8);
assert.equal(cells('lead',custom.order)['site-1'],'1 / 1 / 4 / 2');
assert.equal(normalize(fixed,custom.order).order.length,5);
assert(!part('function readWebdeskChat()', 'function Markdown(').includes('mail.google.com'));
assert(!part('function Pane(', 'const storageKey=').includes('sessionId'));
console.log('WebDesk: layouts, swaps, bounds, URLs, export scope OK');

const merge = runInNewContext(part('function prependHistory(', 'async function collectHistory(') + 'prependHistory');
const check = (older, newer, expected, gap = false) => {
  const row = (text) => ({ text });
  const result = merge(older.map(row), newer.map(row));
  assert.deepEqual(result.rows.map((r) => r.text), expected);
  assert.equal(result.gap, gap);
};
check([], ['a'], ['a']);
check(['a', 'b'], [], ['a', 'b']);
check(['a', 'b', 'c'], ['b', 'c', 'd'], ['a', 'b', 'c', 'd']);
check(['a', 'b', 'c'], ['b', 'c'], ['a', 'b', 'c']);
check(['b'], ['a', 'b', 'c'], ['a', 'b', 'c']);
check(['a', 'b', 'a'], ['a', 'c'], ['a', 'b', 'a', 'c']);
check(['a'], ['b'], ['a', 'b'], true);
const history = Array.from({ length: 500 }, (_, i) => ({ key: `msg-${i}`, text: `message ${i % 4}` }));
let collected = [];
for (let end = history.length; end > 0; end -= 7) {
  const result = merge(history.slice(Math.max(0, end - 12), end), collected);
  assert(!result.gap);
  collected = result.rows;
}
assert.deepEqual([...collected], history);
console.log('History: growing DOM, overlapping windows, gaps and 500-message ordering OK');
