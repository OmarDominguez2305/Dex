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
const specialAbilities=["Aftershock","Divine Sanctuary"];
const abilityInfo={
 "Opening Guard":"Defensa inicial","Last Stand":"Supervivencia","Provoke":"Control de enemigos","Guardian Angel":"Protección de aliados",
 "Mending Light":"Curación periódica","War Chant":"Mejora de ATQ","Remembrance":"Curación al caer un aliado",
 "Checkmate":"Daño de ejecución","Mind Games":"Control y reducción de daño","Blackmail":"Silencio","Pieces in Play":"Mejora pasiva de daño",
 "Riposte":"Contraataque","Bloodlust":"Curación al golpear","Mortal Wound":"Anti-curación","True Strike":"Precisión",
 "Shadowstep":"Evasión","Phantom Rebound":"Supervivencia y mejora de ATQ","From the Shadows":"Emboscada","Lingering Venom":"Veneno progresivo",
 "Aftershock":"Se activa en los turnos 3 y 6; no puede ser esquivada y aturde. Mythical A0: 1 turno; A5: 2 turnos.",
 "Divine Sanctuary":"Protege a los aliados contra efectos de stun y silence. Mythical A0: bloquea 1 efecto por aliado; A5: 3 efectos por aliado."
};
const parse=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"{}");return v&&typeof v==="object"?v:{}}catch(_){return {}}};
let collection=parse(),all=typeof cards!=="undefined"&&Array.isArray(cards)?cards:[],active=[],recommendationPage=1;
const RECOMMENDATIONS_PER_PAGE=24;
const id=c=>String(c.luviId||c.id||c.name||"");
const record=c=>collection[id(c)]||{owned:false,ability:""};
const elements=[...new Set(all.map(c=>c.element).filter(Boolean))].sort();
const roles=[...new Set(all.map(c=>c.role).filter(Boolean))].sort();
function fill(select,values){values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;select.append(o)})}
fill($("elementFilter"),elements);fill($("roleFilter"),roles);fill($("priorityElement"),elements);fill($("priorityRole"),roles);
function makeCard(c,owned){const a=document.createElement("article");a.className="inventory-card";const img=document.createElement("img");img.alt=c.name;img.loading="lazy";img.src=c.image||"";img.onerror=()=>{img.onerror=null;img.removeAttribute("src");img.classList.add("image-unavailable");img.alt="Imagen no disponible: "+c.name;};const copy=document.createElement("div");copy.className="card-copy";const name=document.createElement("strong");name.textContent=c.name;const meta=document.createElement("span");meta.className="card-meta";meta.textContent=[c.element,c.role,c.series].filter(Boolean).join(" · ")+(c.iconic?" · Iconic":"");copy.append(name,meta);const r=record(c);const chip=document.createElement("span");chip.className="ability-chip"+(!r.ability?" ability-missing":"");chip.textContent=r.ability?"✦ "+r.ability:"Habilidad aún no seleccionada";copy.append(chip);const stats=document.createElement("small");stats.className="inventory-stats";stats.textContent=[r.rarity||"Rareza sin registrar","A"+(Number(r.awakening)||0),"Nv. "+(Number(r.level)||1)].join(" · ");copy.append(stats);a.append(img,copy);a.addEventListener("click",()=>openDetails(c));return a}
function openDetails(c){const r=record(c),modal=document.createElement("div");modal.className="inventory-detail";const panel=document.createElement("section");panel.className="inventory-detail-panel";const close=document.createElement("button");close.type="button";close.className="detail-close";close.textContent="×";close.setAttribute("aria-label","Cerrar detalles");close.onclick=()=>modal.remove();const img=document.createElement("img");img.src=c.image||"";img.alt=c.name;const title=document.createElement("h2");title.textContent=c.name;const meta=document.createElement("p");meta.textContent=[c.element,c.role,c.series].filter(Boolean).join(" · ");const stats=document.createElement("div");stats.className="detail-stats";stats.textContent="Rareza: "+(r.rarity||"Sin registrar")+" · Awaken: A"+(Number(r.awakening)||0)+" · Nivel: "+(Number(r.level)||1);const ability=document.createElement("p");ability.className="detail-ability";ability.textContent="Habilidad obtenida: "+(r.ability||"Sin seleccionar");const edit=document.createElement("a");edit.href="cartas/cartas.html";edit.className="detail-edit";edit.textContent="Editar registro en Cards";panel.append(close,img,title,meta,stats,ability,edit);modal.append(panel);modal.addEventListener("click",e=>{if(e.target===modal)modal.remove()});document.body.append(modal)}
function renderOwned(){const q=$("searchCards").value.trim().toLocaleLowerCase("es"),el=$("elementFilter").value,role=$("roleFilter").value;active=all.filter(c=>record(c).owned&&(!q||c.name.toLocaleLowerCase("es").includes(q))&&(el==="all"||c.element===el)&&(role==="all"||c.role===role));$("ownedCount").textContent=active.length;$("inventorySummary").textContent=active.length+" cartas coinciden con los filtros.";const grid=$("ownedGrid");grid.replaceChildren();active.forEach(c=>grid.append(makeCard(c,true)));$("emptyState").hidden=active.length>0}
function renderRecommendations(){
 const element=$("priorityElement").value,role=$("priorityRole").value;
 const candidates=all.filter(c=>(element==="all"||c.element===element)&&(role==="all"||c.role===role));
 const owned=candidates.filter(c=>record(c).owned);
 const missingRoles=roles.filter(r=>!owned.some(c=>c.role===r));
 const ranked=candidates.filter(c=>!record(c).owned).sort((a,b)=>Number(missingRoles.includes(b.role))-Number(missingRoles.includes(a.role))||Number(!!b.iconic)-Number(!!a.iconic)||a.name.localeCompare(b.name));
 $("recommendationSummary").textContent=candidates.length+" cartas en el catálogo · "+ranked.length+" sin registrar · "+owned.length+" registradas. "+(role==="all"?"Todos los roles": "Rol: "+role)+". Se incluyen cartas Iconic y no Iconic.";
 const totalPages=Math.max(1,Math.ceil(ranked.length/RECOMMENDATIONS_PER_PAGE));recommendationPage=Math.min(recommendationPage,totalPages);
 const pageItems=ranked.slice((recommendationPage-1)*RECOMMENDATIONS_PER_PAGE,recommendationPage*RECOMMENDATIONS_PER_PAGE);
 const grid=$("recommendationGrid");grid.replaceChildren();
 pageItems.forEach(c=>{
  const card=document.createElement("article");card.className="recommendation-card";
  const imageBox=document.createElement("div");imageBox.className="recommendation-image";
  if(c.image){
   const img=document.createElement("img");img.alt=c.name||"Carta";img.loading="lazy";
   img.addEventListener("error",()=>{imageBox.replaceChildren();const fallback=document.createElement("span");fallback.className="image-placeholder";fallback.textContent="No se pudo cargar la imagen";imageBox.append(fallback)},{once:true});
   img.src=c.image;imageBox.append(img);
  }else{const fallback=document.createElement("span");fallback.className="image-placeholder";fallback.textContent="Imagen no disponible en el catálogo";imageBox.append(fallback)}
  const body=document.createElement("div");const title=document.createElement("strong");title.textContent=c.name;
  const p=document.createElement("p");p.textContent=c.element+" · "+c.role+" · "+(c.series||"");
  const skills=document.createElement("p");skills.className="recommended-skills";skills.textContent="Habilidades posibles: "+(roleAbilities[c.role]||[]).join(" · ");
  const tag=document.createElement("span");tag.className="priority-tag";tag.textContent=(c.iconic?"Iconic":"No Iconic")+" · "+(missingRoles.includes(c.role)?"Rol pendiente":"Alternativa para desarrollar");
  body.append(title,p,skills,tag);card.append(imageBox,body);grid.append(card);
 });
 if(!ranked.length){const p=document.createElement("p");p.className="empty-state";p.textContent="No hay cartas pendientes con estos filtros.";grid.append(p)}
 $("recommendationPageInfo").textContent="Página "+recommendationPage+" de "+totalPages+" · "+ranked.length+" cartas";$("recommendationPrev").disabled=recommendationPage<=1;$("recommendationNext").disabled=recommendationPage>=totalPages;
 const skillGrid=$("abilityRecommendationGrid");skillGrid.replaceChildren();
 const selectedRoles=role==="all"?roles:[role];
 selectedRoles.forEach(r=>{
  const section=document.createElement("div");section.className="ability-role-group";
  const heading=document.createElement("h4");heading.textContent=r;
  const list=document.createElement("ul");
  (roleAbilities[r]||[]).forEach(name=>{const item=document.createElement("li");const strong=document.createElement("strong");strong.textContent=name;const desc=document.createElement("span");desc.textContent=abilityInfo[name]||"Habilidad de "+r;item.append(strong,desc);list.append(item)});
  section.append(heading,list);skillGrid.append(section);
 });
 $("abilityRecommendationSummary").textContent=role==="all"?"Habilidades sugeridas para todos los roles. Elige un rol para centrar las recomendaciones.":"Habilidades sugeridas para "+role+".";
 const special=document.createElement("div");special.className="ability-role-group";const sh=document.createElement("h4");sh.textContent="Especiales de Raid";const sl=document.createElement("ul");specialAbilities.forEach(name=>{const item=document.createElement("li");const strong=document.createElement("strong");strong.textContent=name;const desc=document.createElement("span");desc.textContent=abilityInfo[name];item.append(strong,desc);sl.append(item)});special.append(sh,sl);skillGrid.append(special);
}
["searchCards","elementFilter","roleFilter"].forEach(k=>$(k).addEventListener(k==="searchCards"?"input":"change",renderOwned));$("priorityElement").addEventListener("change",()=>{recommendationPage=1;renderRecommendations()});$("priorityRole").addEventListener("change",()=>{recommendationPage=1;renderRecommendations()});$("recommendationPrev").addEventListener("click",()=>{recommendationPage=Math.max(1,recommendationPage-1);renderRecommendations()});$("recommendationNext").addEventListener("click",()=>{recommendationPage++;renderRecommendations()});
async function hydrate(){
 const client=window.dexSupabase;
 if(!client){$("inventorySummary").textContent="No se pudo conectar con Supabase.";return}
 try{
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError)throw sessionError;
  if(!sessionData.session){$("inventorySummary").textContent="Inicia sesión para cargar tu inventario.";renderOwned();return}
  // Re-read after auth/session initialization: dex-data-sync may switch the local account asynchronously.
  collection=parse();
  const {data:rows,error}=await client.from("card_collection").select("luvi_id,owned,level,rank,rarity,awakening,ability,notes,updated_at").eq("user_id",sessionData.session.user.id);
  if(error)throw error;
  (rows||[]).forEach(row=>{
   const key=String(row.luvi_id||"");
   if(!key)return;
   const local=collection[key];
   const cloudTime=Date.parse(row.updated_at||0)||0;
   const localTime=Date.parse(local?.updatedAt||0)||0;
   if(!local||cloudTime>=localTime){
    collection[key]={...(local||{}),owned:row.owned===true,level:Number(row.level)||1,rank:row.rank||"",rarity:row.rarity||"",awakening:Math.min(5,Math.max(0,Number(row.awakening)||0)),ability:row.ability||"",notes:row.notes||"",updatedAt:row.updated_at||local?.updatedAt||""};
   }
  });
  localStorage.setItem(KEY,JSON.stringify(collection));
  renderOwned();
  renderRecommendations();
  const total=Object.values(collection).filter(v=>v&&v.owned).length;
  $("inventorySummary").textContent=total+" carta(s) registradas en tu cuenta.";
 }catch(e){
  console.error("DEX inventory cloud read:",e);
  $("inventorySummary").textContent="No se pudo cargar desde la nube: "+(e.message||"error de conexión");
  renderOwned();
 }
}
renderOwned();renderRecommendations();hydrate();
})();