(function(){
"use strict";
const client=window.dexSupabase;
if(!client)return;
const KEYS={favorites:"dex-favorite-cards",abilities:"dex.abilities.owned.v1",raidAbilities:"dex.raidMaster.cardAbilities.v1",raidTeams:"dex.raidMaster.teams.v1",collection:"dex.card.collection.v1"};
const OWNER_KEY="dex.sync.owner.v1";
let ready=false,timer=null,userId=null,syncing=false,syncQueued=false;
function switchLocalAccount(nextUserId){
 const previous=localStorage.getItem(OWNER_KEY);
 if(previous===nextUserId)return;
 const keys=Object.values(KEYS);
 if(previous){
  keys.forEach(key=>{
   const value=localStorage.getItem(key);
   const snapshot="dex.userdata."+encodeURIComponent(previous)+"."+key;
   if(value!==null)localStorage.setItem(snapshot,value);
   else localStorage.removeItem(snapshot);
  });
 }
 keys.forEach(key=>{
  const snapshot="dex.userdata."+encodeURIComponent(nextUserId)+"."+key;
  const saved=localStorage.getItem(snapshot);
  if(saved!==null)localStorage.setItem(key,saved);
  else localStorage.removeItem(key);
 });
 localStorage.setItem(OWNER_KEY,nextUserId);
}
const parse=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||"");return value??fallback}catch(e){return fallback}};
const stamp=()=>new Date().toISOString();
const asObject=value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{};
async function syncAll(){
 if(!ready||!userId)return;
 if(syncing){syncQueued=true;return;}
 syncing=true;
 try{
  const fav=[...new Set((Array.isArray(parse(KEYS.favorites,[]))?parse(KEYS.favorites,[]):[]).map(String))].filter(Boolean);
  if(fav.length){
   const {error}=await client.from("card_favorites").upsert(fav.map(luvi_id=>({user_id:userId,luvi_id})),{onConflict:"user_id,luvi_id"});
   if(error)throw error;
  }
  const abilityRows=[];
  const detailed=asObject(parse(KEYS.abilities,{}));
  Object.entries(detailed).forEach(([key,value])=>{
   const v=asObject(value),[name,...parts]=key.split("::");
   abilityRows.push({user_id:userId,ability_key:key,ability_name:name,element:parts.join("::")||null,owned:!!v.owned,rarity:v.rarity||"Mítico",awakening:String(v.awakening||"A0").replace(/^A/,""),updated_at:v.updatedAt||stamp()});
  });
  const raid=asObject(parse(KEYS.raidAbilities,{}));
  Object.entries(raid).forEach(([name,value])=>{
   const v=asObject(value);
   abilityRows.push({user_id:userId,ability_key:name,ability_name:name,element:null,owned:!!v.owned,rarity:v.rarity||"Mítico",awakening:String(v.awakening??0).replace(/^A/,""),updated_at:v.updatedAt||stamp()});
  });
  if(abilityRows.length){
   const {error}=await client.from("ability_inventory").upsert(abilityRows,{onConflict:"user_id,ability_key"});
   if(error)throw error;
  }
  const teams=parse(KEYS.raidTeams,[]);
  if(Array.isArray(teams)){
   for(const team of teams){
    if(!team||!team.name||!Array.isArray(team.abilities))continue;
    const payload={abilities:team.abilities,updated_at:stamp()};
    const {data,error}=await client.from("raid_teams").update(payload).eq("user_id",userId).eq("name",team.name).select("name");
    if(error)throw error;
    if(!data||!data.length){
     const {error:insertError}=await client.from("raid_teams").insert({user_id:userId,name:team.name,abilities:team.abilities,created_at:team.createdAt||stamp(),updated_at:stamp()});
     if(insertError)throw insertError;
    }
   }
  }
 }finally{
  syncing=false;
  if(syncQueued){syncQueued=false;schedule();}
 }
}
function schedule(){if(!ready)return;clearTimeout(timer);timer=setTimeout(()=>syncAll().catch(e=>console.error("DEX sync:",e)),900);}
async function hydrate(user){
 ready=false;userId=user.id;
 switchLocalAccount(user.id);
 const [f,a,t]=await Promise.all([
  client.from("card_favorites").select("luvi_id").eq("user_id",userId),
  client.from("ability_inventory").select("*").eq("user_id",userId),
  client.from("raid_teams").select("*").eq("user_id",userId)
 ]);
 for(const r of [f,a,t])if(r.error)throw r.error;
 const localFav=parse(KEYS.favorites,[]);
 const cloudFav=(f.data||[]).map(x=>x.luvi_id);
 localStorage.setItem(KEYS.favorites,JSON.stringify([...new Set([...(Array.isArray(localFav)?localFav:[]),...cloudFav])]));
 const localAbilities=asObject(parse(KEYS.abilities,{}));
 const localRaid=asObject(parse(KEYS.raidAbilities,{}));
 (a.data||[]).forEach(row=>{
  if(String(row.ability_key).includes("::")){
   const current=localAbilities[row.ability_key]||{};
   const localTime=Date.parse(current.updatedAt||0)||0,cloudTime=Date.parse(row.updated_at||0)||0;
   if(!current.updatedAt||cloudTime>localTime)localAbilities[row.ability_key]={...current,owned:row.owned,rarity:row.rarity||current.rarity||"Mítico",awakening:"A"+(row.awakening||0),updatedAt:row.updated_at};
  }else{
   const current=localRaid[row.ability_key]||{};
   const localTime=Date.parse(current.updatedAt||0)||0,cloudTime=Date.parse(row.updated_at||0)||0;
   if(!current.updatedAt||cloudTime>localTime)localRaid[row.ability_key]={...current,owned:row.owned,rarity:row.rarity||current.rarity||"Mítico",awakening:Number(row.awakening||0),updatedAt:row.updated_at};
  }
 });
 localStorage.setItem(KEYS.abilities,JSON.stringify(localAbilities));
 localStorage.setItem(KEYS.raidAbilities,JSON.stringify(localRaid));
 const localTeams=parse(KEYS.raidTeams,[]);
 const teamMap=new Map((Array.isArray(localTeams)?localTeams:[]).map(x=>[x.name,x]));
 (t.data||[]).forEach(row=>teamMap.set(row.name,{id:row.name,name:row.name,abilities:row.abilities,createdAt:row.created_at}));
 localStorage.setItem(KEYS.raidTeams,JSON.stringify([...teamMap.values()]));
 ready=true;
 await syncAll();
}
client.auth.getSession().then(({data,error})=>{
 if(error)throw error;
 if(data.session)hydrate(data.session.user).catch(e=>{ready=false;console.error("DEX: no se pudo sincronizar:",e);});
}).catch(e=>console.error("DEX sync:",e));
client.auth.onAuthStateChange((event,session)=>{
 if(event==="SIGNED_IN"&&session)hydrate(session.user).catch(e=>{ready=false;console.error("DEX: no se pudo sincronizar:",e);});
 if(event==="SIGNED_OUT"){ready=false;userId=null;clearTimeout(timer);}
});
const originalSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(key,value){originalSet.call(this,key,value);if(Object.values(KEYS).includes(String(key)))schedule();};
const originalRemove=Storage.prototype.removeItem;
Storage.prototype.removeItem=function(key){originalRemove.call(this,key);if(Object.values(KEYS).includes(String(key)))schedule();};
window.dexDataSync={syncNow:()=>syncAll()};
})();