(function(){
"use strict";
const $=id=>document.getElementById(id),KEY="dex.card.collection.v1";
const roleAbilities={
 Frontline:["Opening Guard","Last Stand","Provoke","Guardian Angel"],
 Support:["Mending Light","War Chant","Remembrance"],
 Mastermind:["Checkmate","Mind Games","Blackmail","Pieces in Play"],
 Duelist:["Riposte","Bloodlust","Mortal Wound","True Strike"],
 Phantom:["Shadowstep","Phantom Rebound","From the Shadows","Lingering Venom"]
};
const abilityInfo={
 "Opening Guard":"Defensa inicial","Last Stand":"Supervivencia","Provoke":"Control de enemigos","Guardian Angel":"Protección de aliados",
 "Mending Light":"Curación periódica","War Chant":"Mejora de ATQ","Remembrance":"Curación al caer un aliado",
 "Checkmate":"Daño de ejecución","Mind Games":"Control y reducción de daño","Blackmail":"Silencio","Pieces in Play":"Mejora pasiva de daño",
 "Riposte":"Contraataque","Bloodlust":"Curación al golpear","Mortal Wound":"Anti-curación","True Strike":"Precisión",
 "Shadowstep":"Evasión","Phantom Rebound":"Supervivencia y mejora de ATQ","From the Shadows":"Emboscada","Lingering Venom":"Veneno progresivo"
};
const parse=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"{}");return v&&typeof v==="object"?v:{}}catch(_){return {}}};
let collection=parse(),all=Array.isArray(window.cards)?window.cards:[],active=[];
const id=c=>String(c.luviId||c.id||c.name||"");
const record=c=>collection[id(c)]||{owned:false,ability:""};
const elements=[...new Set(all.map(c=>c.element).filter(Boolean))].sort();
const roles=[...new Set(all.map(c=>c.role).filter(Boolean))].sort();
function fill(select,values){values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;select.append(o)})}
fill($("elementFilter"),elements);fill($("roleFilter"),roles);fill($("priorityElement"),elements);
function makeCard(c,owned){const a=document.createElement("article");a.className="inventory-card";const img=document.createElement("img");img.src=c.image||"";img.alt=c.name;img.loading="lazy";const copy=document.createElement("div");copy.className="card-copy";const name=document.createElement("strong");name.textContent=c.name;const meta=document.createElement("span");meta.className="card-meta";meta.textContent=[c.element,c.role,c.series].filter(Boolean).join(" · ")+(c.iconic?" · Iconic":"");copy.append(name,meta);const chip=document.createElement("span");chip.className="ability-chip"+(!record(c).ability?" ability-missing":"");chip.textContent=record(c).ability?"✦ "+record(c).ability:"Habilidad aún no seleccionada";copy.append(chip);a.append(img,copy);a.addEventListener("click",()=>location.href="cartas/cartas.html?search="+encodeURIComponent(c.name));return a}
function renderOwned(){const q=$("searchCards").value.trim().toLocaleLowerCase("es"),el=$("elementFilter").value,role=$("roleFilter").value;active=all.filter(c=>record(c).owned&&(!q||c.name.toLocaleLowerCase("es").includes(q))&&(el==="all"||c.element===el)&&(role==="all"||c.role===role));$("ownedCount").textContent=active.length;$("inventorySummary").textContent=active.length+" cartas coinciden con los filtros.";const grid=$("ownedGrid");grid.replaceChildren();active.forEach(c=>grid.append(makeCard(c,true)));$("emptyState").hidden=active.length>0}
function renderRecommendations(){const element=$("priorityElement").value;const candidates=all.filter(c=>element==="all"||c.element===element);const owned=candidates.filter(c=>record(c).owned);const missingRoles=roles.filter(r=>!owned.some(c=>c.role===r));const ranked=candidates.filter(c=>!record(c).owned).sort((a,b)=>Number(!!b.iconic)-Number(!!a.iconic)||Number(missingRoles.includes(b.role))-Number(missingRoles.includes(a.role))||a.name.localeCompare(b.name));$("recommendationSummary").textContent=element==="all"?"Vista general: se destacan Iconic y roles que aún no aparecen en tus cartas registradas.":element+": tienes "+owned.length+" carta(s) registrada(s); roles pendientes: "+(missingRoles.length?missingRoles.join(", "):"ninguno")+".";
const grid=$("recommendationGrid");grid.replaceChildren();ranked.slice(0,12).forEach((c,i)=>{const card=document.createElement("article");card.className="recommendation-card";const img=document.createElement("img");img.src=c.image||"";img.alt=c.name;const body=document.createElement("div");const title=document.createElement("strong");title.textContent=c.name;const p=document.createElement("p");p.textContent=c.role+" · "+(roleAbilities[c.role]||[]).join(", ");const tag=document.createElement("span");tag.className="priority-tag";tag.textContent=c.iconic?"Iconic · prioridad sugerida":missingRoles.includes(c.role)?"Cubre rol pendiente":"Alternativa del elemento";body.append(title,p,tag);card.append(img,body);grid.append(card)});if(!ranked.length){const p=document.createElement("p");p.className="empty-state";p.textContent="No hay más cartas sin registrar para este elemento.";grid.append(p)}}
["searchCards","elementFilter","roleFilter"].forEach(k=>$(k).addEventListener(k==="searchCards"?"input":"change",renderOwned));$("priorityElement").addEventListener("change",renderRecommendations);
async function hydrate(){const client=window.dexSupabase;if(!client)return;try{const {data}=await client.auth.getSession();if(!data.session)return;const {data:rows,error}=await client.from("card_collection").select("luvi_id,owned,level,rank,notes,updated_at").eq("user_id",data.session.user.id);if(error)throw error;(rows||[]).forEach(row=>{const local=collection[row.luvi_id];if(!local||((Date.parse(row.updated_at||0)||0)>(Date.parse(local.updatedAt||0)||0)))collection[row.luvi_id]={...(local||{}),owned:!!row.owned,level:Number(row.level)||1,rank:row.rank||"",notes:row.notes||"",updatedAt:row.updated_at};});localStorage.setItem(KEY,JSON.stringify(collection));renderOwned()}catch(e){console.warn("DEX inventory cloud read:",e)}}
renderOwned();renderRecommendations();hydrate();
})();