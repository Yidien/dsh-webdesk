window.__ModuleLoader__.load({id:'dsh-webdesk',factory(require){
  const React=require('react'),h=React.createElement;
  function Open({sessionId,t,useMobile,open}){
    const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    if(useMobile()||!globalThis.dshDesktop)return null;
    const title=t(busy?'busy':'open');
    return h('div',{style:{display:'flex',alignItems:'center',WebkitAppRegion:'no-drag'}},
      error&&h('span',{role:'alert',title:error},t('failure')),
      h('button',{type:'button',title,'aria-label':title,disabled:busy,
        style:{display:'grid',placeItems:'center',width:28,height:28,border:0,borderRadius:6,color:'inherit',background:'transparent',opacity:busy?.45:1,cursor:busy?'wait':'pointer'},
        onMouseEnter:e=>e.currentTarget.style.background='color-mix(in srgb,currentColor 10%,transparent)',onMouseLeave:e=>e.currentTarget.style.background='transparent',
        async onClick(){setBusy(true);setError('');try{await open(sessionId);}catch(e){setError(String(e));}finally{setBusy(false);}}
      },h('svg',{viewBox:'0 0 24 24',width:17,height:17,stroke:'currentColor',strokeWidth:1.75,strokeLinejoin:'round',fill:'none','aria-hidden':true},h('path',{d:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'}))));
  }
  return {inject:['slots','locale','remote','remote.commands'],apply(ctx){
    ctx.effect(()=>ctx.locale.register('webdesk','zh',{open:'打开或唤回 WebDesk 独立窗口',busy:'正在打开工作台',failure:'启动失败'}));
    ctx.effect(()=>ctx.locale.register('webdesk','en',{open:'Open or focus WebDesk',busy:'Opening WebDesk',failure:'Launch failed'}));
    async function open(id){const r=await ctx.remote.commands.execute(id,'/webdesk',[]);if(!r.ok)throw Error(r.error.message);if(r.value?.result.kind!=='success')throw Error(r.value?.result.text||'WebDesk');}
    ctx.slots.inject('conversation.session.header.utilities',()=>ctx.slots.register({name:'conversation.session.header.utilities',id:'local-webdesk',order:-12,locale:'webdesk',inject:()=>({open})},Open));
  }};
}});
