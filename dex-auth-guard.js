(function(){
"use strict";
const ACCOUNT="cuenta.html";
const LAST="dex.auth.lastSeen.v1";
const MAX_IDLE=7*24*60*60*1000;
const here=location.pathname.split("/").pop()||"inicio.html";
if(here==="cuenta.html")return;
function go(){const next=encodeURIComponent(location.pathname+location.search+location.hash);location.replace((location.pathname.includes("/")&&location.pathname.split("/").filter(Boolean).length>1?"../":"")+ACCOUNT+"?next="+next);}
const client=window.dexSupabase;
if(!client){console.error("DEX: no se pudo validar la sesión.");go();return;}
(async()=>{
 try{
  const {data,error}=await client.auth.getSession();
  if(error||!data.session){go();return;}
  const now=Date.now(),last=Number(localStorage.getItem(LAST)||0);
  if(!last||now-last>MAX_IDLE){await client.auth.signOut();localStorage.removeItem(LAST);go();return;}
  localStorage.setItem(LAST,String(now));
  const touch=()=>localStorage.setItem(LAST,String(Date.now()));
  ["pointerdown","keydown","touchstart","scroll"].forEach(evt=>addEventListener(evt,touch,{passive:true}));
  client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||!session)go();});
 }catch(e){console.error("DEX: error validando sesión",e);go();}
})();
})();