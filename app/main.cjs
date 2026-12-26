const {app,BaseWindow,WebContentsView,ipcMain,screen,session}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const test=process.argv.includes('--self-test');
const profile=path.join(app.getPath('appData'),'DSH-WebDesk-Standalone',test?'offline-test':'profile');
fs.mkdirSync(profile,{recursive:true});
app.setPath('userData',profile);
const partition=test?'lab-test':'persist:webdesk-standalone';
const allowed=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
let active,view,free=false,closing=false;
const guests=new Set();
let raised=0;
app.on('second-instance',()=>{
  raised++;
  if(!active||test)return;
  if(active.isMinimized())active.restore();
  active.show();active.focus();
});
function quit(code){if(closing)return;closing=true;if(view&&!view.webContents.isDestroyed())view.webContents.close();app.exit(code)}
function place(next){
  const old=active;
  const work=(old?screen.getDisplayMatching(old.getBounds()):screen.getPrimaryDisplay()).workArea;
  const width=Math.min(work.width,Math.max(480,Math.round(work.width*(next?.79:.43))));
  const height=next?Math.round(work.height*.85):work.height;
  const win=new BaseWindow({show:false,title:next?'WebDesk · 自由窗口':'WebDesk · 屏幕右侧',minWidth:400,minHeight:320,width,height,x:work.x+(next?Math.floor((work.width-width)/2):work.width-width),y:work.y+Math.floor((work.height-height)/2)});
  win.removeMenu();
  function fit(){if(active!==win)return;const [width,height]=win.getContentSize();view.setBounds({x:0,y:0,width,height})}
  win.on('resize',fit);win.on('closed',()=>{if(active===win)quit(0)});
  active=win;free=next;
  if(old)old.contentView.removeChildView(view);
  win.contentView.addChildView(view);fit();
  if(old){view.webContents.send('lab-mode',free);old.close()}
  if(!test)win.show();
}
async function start(){
  const ses=session.fromPartition(partition);
  ses.setPermissionRequestHandler((_c,_p,done)=>done(false));ses.setPermissionCheckHandler(()=>false);
  ses.on('will-download',e=>e.preventDefault());
  if(test)ses.protocol.handle('https',()=>new Response('<!doctype html><title>Local test</title><textarea></textarea>',{headers:{'content-type':'text/html'}}));
  view=new WebContentsView({webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:true,additionalArguments:test?['--offline-lab']:[]}});
  const wc=view.webContents;
  wc.setWindowOpenHandler(()=>({action:'deny'}));wc.on('will-navigate',e=>e.preventDefault());
  wc.on('will-attach-webview',(e,p,params)=>{
    if(!allowed(params.src)||params.partition!==partition){e.preventDefault();return}
    delete p.preload;Object.assign(p,{sandbox:true,nodeIntegration:false,nodeIntegrationInSubFrames:false,contextIsolation:true,webSecurity:true,webviewTag:false,allowRunningInsecureContent:false});
  });
  wc.on('did-attach-webview',(_e,g)=>{
    guests.add(g);g.once('destroyed',()=>guests.delete(g));g.setWindowOpenHandler(()=>({action:'deny'}));
    for(const name of ['will-navigate','will-redirect'])g.on(name,(e,url)=>{if(!allowed(url))e.preventDefault()});
  });
  ipcMain.on('lab-switch',e=>{if(e.sender===wc&&e.senderFrame===wc.mainFrame)place(!free)});
  place(!test);await wc.loadFile(path.join(__dirname,'index.html'));
  if(!test)return;
  const until=async fn=>{for(let i=0;i<160;i++){if(await fn())return;await new Promise(r=>setTimeout(r,50))}throw Error('Timeout: '+fn)};
  await until(()=>guests.size===3&&[...guests].every(g=>g.getURL().startsWith('https:')&&!g.isLoading()));
  const ids=()=>[...guests].map(g=>g.id),original=ids(),windows=[active.id];
  for(const g of guests){assert.equal(g.session,ses);await g.executeJavaScript(`document.querySelector('textarea').value='local-test-${g.id}'`)}
  for(const label of ['移出窄窗','贴靠右侧']){
    const before=active.id;
    await wc.executeJavaScript(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent===${JSON.stringify(label)}).click()`);
    await until(()=>active.id!==before);windows.push(active.id);
    await until(()=>wc.executeJavaScript(`Array.from(document.querySelectorAll('button')).some(b=>b.textContent===${JSON.stringify(free?'贴靠右侧':'移出窄窗')})`));
    assert.deepEqual(ids(),original);
    for(const g of guests)assert.equal(await g.executeJavaScript(`document.querySelector('textarea').value`),'local-test-'+g.id);
  }
  const child=require('node:child_process').spawn(process.execPath,[__dirname,'--self-test','--check-lock'],{stdio:'ignore'});
  await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error('lock '+code)))});
  await until(()=>raised>0);assert.deepEqual(ids(),original);
  console.log(JSON.stringify({windows,guests:ids(),drafts:'preserved',singleInstance:true,offline:true}));quit(0);
}
if(test)setTimeout(()=>quit(2),22000);
if(!app.requestSingleInstanceLock())app.exit(0);
else if(process.argv.includes('--check-lock'))app.exit(3);
else app.whenReady().then(start).catch(e=>{console.error(e);quit(1)});
