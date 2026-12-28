(function(){
"use strict";
const client=window.dexSupabase;
if(!client)return;
const KEYS={favorites:"dex-favorite-cards",abilities:"dex.abilities.owned.v1",raidAbilities:"dex.raidMaster.cardAbilities.v1",raidTeams:"dex.raidMaster.teams.v1"};
let ready=false,timer=null,userId=null;
const parse=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"")}catch(e){return fallback}};
const stamp=()=>new Date().toISOString();
async function syncAll(){
 if(!ready||!userId)return;
 const fav=[...new Set(parse(KEYS.favorites,[]).map(String))].filter(Boolean);
 const clearFav=await client.from("card_favorites").delete().eq("user_id",userId);if(clearFav.error)throw clearFav.error;if(fav.length){const writeFav=await client.from("card_favorites").insert(fav.map(luvi_id=>({user_id:userId,luvi_id})));if(writeFav.error)throw writeFav.error;}
 const abilityRows=[];
 const detailed=parse(KEYS.abilities,{});
 Object.entries(detailed&&typeof detailed==="object"?detailed:{}).forEach(([key,v])=>{
  const [name,...parts]=key.split("::");
  abilityRows.push({user_id:userId,ability_key:key,ability_name:name,element:parts.join("::")||null,owned:!!v.owned,rarity:v.rarity||"Mítico",awakening:String(v.awakening||"A0").replace(/^A/,""),updated_at:v.updatedAt||stamp()});
 });
 const raid=parse(KEYS.raidAbilities,{});
 Object.entries(raid&&typeof raid==="object"?raid:{}).forEach(([name,v])=>{
  abilityRows.push({user_id:userId,ability_key:name,ability_name:name,element:null,owned:!!v.owned,rarity:v.rarity||"Mítico",awakening:String(v.awakening??0).replace(/^A/,""),updated_at:stamp()});
 });
 const clearAbilities=await client.from("ability_inventory").delete().eq("user_id",userId);if(clearAbilities.error)throw clearAbilities.error;if(abilityRows.length){const writeAbilities=await client.from("ability_inventory").insert(abilityRows);if(writeAbilities.error)throw writeAbilities.error;}
 const teams=parse(KEYS.raidTeams,[]);
 if(Array.isArray(teams)){const removed=await client.from("raid_teams").delete().eq("user_id",userId);if(removed.error)throw removed.error;if(teams.length){const inserted=await client.from("raid_teams").insert(teams.map(t=>({user_id:userId,name:t.name,abilities:t.abilities,created_at:t.createdAt||stamp(),updated_at:stamp()})));if(inserted.error)throw inserted.error;}}
}
function schedule(){if(!ready)return;clearTimeout(timer);timer=setTimeout(()=>syncAll().catch(e=>console.error("DEX sync:",e)),900);}
async function hydrate(user){
 userId=user.id;
 const [f,a,t]=await Promise.all([
  client.from("card_favorites").select("luvi_id").eq("user_id",userId),
  client.from("ability_inventory").select("*").eq("user_id",userId),
  client.from("raid_teams").select("*").eq("user_id",userId)
 ]);
 for(const r of [f,a,t])if(r.error)throw r.error;
 const localFav=parse(KEYS.favorites,[]);
 const cloudFav=(f.data||[]).map(x=>x.luvi_id);
 localStorage.setItem(KEYS.favorites,JSON.stringify([...new Set([...localFav,...cloudFav])]));
 const localAbilities=parse(KEYS.abilities,{});
 const localRaid=parse(KEYS.raidAbilities,{});
 (a.data||[]).forEach(row=>{
  if(row.ability_key.includes("::")){
   const current=localAbilities[row.ability_key]||{};
   const localTime=Date.parse(current.updatedAt||0)||0,cloudTime=Date.parse(row.updated_at||0)||0;
   if(!current.updatedAt||cloudTime>localTime)localAbilities[row.ability_key]={...current,owned:row.owned,rarity:row.rarity||current.rarity||"Mítico",awakening:"A"+(row.awakening||0),updatedAt:row.updated_at};
  }else if(!Object.prototype.hasOwnProperty.call(localRaid,row.ability_key)){
   localRaid[row.ability_key]={owned:row.owned,rarity:row.rarity||"Mítico",awakening:Number(row.awakening||0)};
  }
 });
 localStorage.setItem(KEYS.abilities,JSON.stringify(localAbilities));
 localStorage.setItem(KEYS.raidAbilities,JSON.stringify(localRaid));
 const localTeams=parse(KEYS.raidTeams,[]);
 const teamMap=new Map(localTeams.map(x=>[x.id||x.name,x]));
 (t.data||[]).forEach(row=>teamMap.set(row.name,{id:row.name,name:row.name,abilities:row.abilities,createdAt:row.created_at}));
 localStorage.setItem(KEYS.raidTeams,JSON.stringify([...teamMap.values()]));
 ready=true;
 await syncAll();
}
client.auth.getSession().then(({data,error})=>{
 if(error)throw error;
 if(data.session)hydrate(data.session.user).catch(e=>console.error("DEX: no se pudo sincronizar:",e));
}).catch(e=>console.error("DEX sync:",e));
client.auth.onAuthStateChange((event,session)=>{
 if(event==="SIGNED_IN"&&session)hydrate(session.user).catch(e=>console.error("DEX: no se pudo sincronizar:",e));
 if(event==="SIGNED_OUT"){ready=false;userId=null;}
});
const originalSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(key,value){originalSet.call(this,key,value);if(Object.values(KEYS).includes(String(key)))schedule();};
const originalRemove=Storage.prototype.removeItem;
Storage.prototype.removeItem=function(key){originalRemove.call(this,key);if(Object.values(KEYS).includes(String(key)))schedule();};
window.dexDataSync={syncNow:()=>syncAll()};
})();