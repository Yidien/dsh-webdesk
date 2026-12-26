const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const source=fs.readFileSync(path.join(__dirname,'client.js'),'utf8').replaceAll('\r\n','\n');
function take(start,end){const i=source.indexOf(start),j=source.indexOf(end,i+start.length);if(i<0||j<=i)throw Error('WebDesk source changed: '+start);return source.slice(i,j)}
// Import only product UI, not DSH slots, leases, or host code.
const core=[take('  const icons=', '  function Bar('), take('  const urls=', '  // Session tabs'), take('  const primary=', '  return {inject:'), take('    const listeners=new Set();\n    let snapshot=', '    let docking,timeout,waiting;')].join('\n');
const ui=core.replace(/const \{bridge,res\}=await connect\(\);[\s\S]*?v=document.createElement\('webview'\);/,"v=document.createElement('webview');")
.replace(/v\.dataset\.sidebarBrowserFrame=[^\n]+/,"v.setAttribute('partition',window.lab.partition);")
.replace(/v\.setAttribute\('allowpopups'[\s\S]*?let first=true;/,"v.setAttribute('aria-label',name);v.addEventListener('dom-ready',()=>{if(!closed)guest.current=v;});v.setAttribute('src',home);let first=true;")
.replace('用内置浏览器打开','复制首页地址').replace('全局共享 · 拖动 ⠿ 换位，双击放大 · 退出后需重新登录','独立资料 · 拖动 ⠿ 换位，双击放大 · 切换窗口保留页面');
if(/bridge\.|res\.lease|dshDesktop|ctx\./.test(ui)||!ui.includes('window.lab.partition'))throw Error('Unexpected host dependency');
const entry=`import React from 'react';import {createRoot} from 'react-dom/client';
const h=React.createElement,connect=null,standard=url=>navigator.clipboard.writeText(url);
${ui}
const t=k=>({embed:'贴靠右侧',float:'移出窄窗',grid:'四屏',trio:'一主两辅'})[k]||k;
if(window.lab.partition!=='lab-test') update({floating:true});
desk.moveTo=()=>window.lab.switchWindow();
window.lab.onMode(floating=>update({floating}));
function App(){const state=React.useSyncExternalStore(desk.subscribe,desk.read);return h(Desk,{desk,t,...state})}
createRoot(document.getElementById('root')).render(h(App));`;
esbuild.buildSync({stdin:{contents:entry,resolveDir:__dirname},bundle:true,outfile:path.join(__dirname,'app/bundle.js'),define:{'process.env.NODE_ENV':'"production"'}});
