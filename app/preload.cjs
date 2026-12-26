const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('lab',{
  partition:process.argv.includes('--offline-lab')?'lab-test':'persist:webdesk-standalone',
  switchWindow:()=>ipcRenderer.send('lab-switch'),
  onMode:fn=>ipcRenderer.on('lab-mode',(_,floating)=>fn(floating))
});
