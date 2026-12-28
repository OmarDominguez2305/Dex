(function(){

    const roles = document.querySelectorAll(".role-card");
    const roleViews = document.querySelectorAll(".role-view");
    const abilityDetails = document.querySelectorAll(".ability-detail");
    const rolesSection = document.querySelector(".roles-container");
    const pageHeader = document.querySelector(".page-header");

    function hideAll(){

        roleViews.forEach(function(view){
            view.style.display = "none";
        });

        abilityDetails.forEach(function(detail){
            detail.style.display = "none";
        });

        if(rolesSection){
            rolesSection.style.display = "none";
        }

        if(pageHeader){
            pageHeader.style.display = "none";
        }
    }

    function showRoles(){

        hideAll();

        if(rolesSection){
            rolesSection.style.display = "flex";
        }

        if(pageHeader){
            pageHeader.style.display = "block";
        }

        window.scrollTo(0,0);
    }

    function showRole(roleId){

        hideAll();

        const role = document.getElementById(roleId);

        if(!role) return;

        role.style.display = "block";

        window.scrollTo(0,0);
    }

    function showAbility(abilityId){

        hideAll();

        const detail = document.getElementById(abilityId);

        if(!detail) return;

        const roleView = detail.closest(".role-view");

        if(roleView){
            roleView.style.display = "block";
        }

        detail.style.display = "block";

        window.scrollTo(0,0);
    }

    function navigate(){

        const hash = window.location.hash.replace("#","");

        if(!hash){
            showRoles();
            return;
        }

        if(hash.startsWith("role-")){
            showRole(hash);
            return;
        }

        if(hash.startsWith("ability-")){
            showAbility(hash);
            return;
        }

        showRoles();
    }

    roles.forEach(function(card){

        card.addEventListener("click",function(event){

            event.preventDefault();

            const target = card.getAttribute("href");

            if(!target) return;

            window.location.hash = target.replace("#","");

        });

    });

    document.querySelectorAll(".ability-list-card").forEach(function(card){

        card.addEventListener("click",function(event){

            event.preventDefault();

            const target = card.getAttribute("href");

            if(!target) return;

            window.location.hash = target.replace("#","");

        });

    });

    document.querySelectorAll(".inner-back").forEach(function(button){

        button.addEventListener("click",function(event){

            event.preventDefault();

            const target = button.getAttribute("href");

            if(!target) return;

            window.location.hash = target.replace("#","");

        });

    });

    window.addEventListener("hashchange",navigate);

    navigate();

})();

/* Registro personal por habilidad y elemento */
(function(){
 const KEY="dex.abilities.owned.v1";
 let records={};
 try{records=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){records={};}
 const elements=[...new Set((typeof cards!=="undefined"&&Array.isArray(cards)?cards:[]).map(c=>String(c.element||"").trim()).filter(Boolean))].sort();
 if(!elements.length) elements.push("Normal","Ground","Grass","Water","Ice","Air","Fire","Electric","Dark","Light");
 document.querySelectorAll(".ability-detail").forEach(detail=>{
  const name=detail.querySelector("h2")?.textContent.trim();
  if(!name)return;
  const panel=document.createElement("section");panel.className="owned-ability-panel";
  panel.innerHTML='<h3>Mi habilidad</h3><p>Registra cada variante elemental por separado.</p><div class="owned-ability-fields"><label>Elemento<select class="owned-element"></select></label><label>La tengo<input class="owned-check" type="checkbox"></label><label>Rareza<select class="owned-rarity"><option>Común</option><option>Raro</option><option>Épico</option><option>Legendario</option><option>Mítico</option></select></label><label>Despertar<select class="owned-awakening"><option>A0</option><option>A1</option><option>A2</option><option>A3</option><option>A4</option><option>A5</option></select></label></div><small class="owned-status" aria-live="polite"></small>';
  const el=panel.querySelector(".owned-element");
  elements.forEach(value=>{const o=document.createElement("option");o.value=value;o.textContent=value;el.append(o);});
  const check=panel.querySelector(".owned-check"),rarity=panel.querySelector(".owned-rarity"),awakening=panel.querySelector(".owned-awakening"),status=panel.querySelector(".owned-status");
  function key(){return name+"::"+el.value;}
  function load(){const r=records[key()]||{};check.checked=!!r.owned;rarity.value=r.rarity||"Mítico";awakening.value=r.awakening||"A0";}
  function save(){records[key()]={owned:check.checked,rarity:rarity.value,awakening:awakening.value,updatedAt:new Date().toISOString()};localStorage.setItem(KEY,JSON.stringify(records));status.textContent="Guardado: "+name+" · "+el.value;}
  el.addEventListener("change",load);[check,rarity,awakening].forEach(x=>x.addEventListener("change",save));load();detail.append(panel);
 });
})();
