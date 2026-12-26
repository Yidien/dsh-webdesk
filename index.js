import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
export const inject=['commands'];
import {join} from 'node:path';
const runtime=join(process.env.LOCALAPPDATA||'', 'WebDeskRuntime','node_modules','electron','dist','electron.exe');
const root=fileURLToPath(new URL('./app/',import.meta.url));
export function apply(ctx){
  ctx.commands.register({name:'webdesk',description:'打开或唤回 WebDesk 独立窗口',recordInput:false,
    async handler({rawInput}){
      if(rawInput?.trim())return {kind:'error',text:'请直接使用 /webdesk'};
      if(process.platform!=='win32'||!process.env.LOCALAPPDATA||!existsSync(runtime)||!existsSync(root+'bundle.js'))return {kind:'error',text:'请按 README 安装 WebDesk Electron 运行时'};
      const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(systemroot|windir|path|temp|tmp|userprofile|appdata|localappdata|homedrive|homepath|comspec|programdata|programfiles|programfiles\(x86\)|username|userdomain|os|pathext|systemdrive)$/i.test(k)));
      return new Promise(resolve=>{
        const child=spawn(runtime,['.'],{cwd:root,env,detached:true,stdio:'ignore'});
        const timer=setTimeout(()=>{child.unref();resolve({kind:'success'});},1500);
        child.once('error',e=>{clearTimeout(timer);resolve({kind:'error',text:'WebDesk: '+e.code});});
        child.once('exit',code=>{clearTimeout(timer);resolve(code===0?{kind:'success'}:{kind:'error',text:'WebDesk exit: '+code});});
      });
    }});
}
