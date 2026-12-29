const $ = id => document.getElementById(id);


/* =====================================
   ELEMENTOS
===================================== */

const back = $("backButton");
const search = $("searchInput");
const element = $("elementFilter");
const role = $("roleFilter");
const series = $("seriesFilter");
const iconic = $("iconicFilter");
const favoriteFilter = $("favoriteFilter");

const grid = $("cardsGrid");
const count = $("cardCount");
const status = $("statusMessage");

const prev = $("previousPage");
const next = $("nextPage");
const page = $("pageNumber");


/* =====================================
   CONFIGURACIÓN
===================================== */

const perPage = 20;
let currentPage = 1;

const FAVORITES_KEY = "dex-favorite-cards";
const COLLECTION_KEY = "dex.card.collection.v1";
let collection = {};
try { collection = JSON.parse(localStorage.getItem(COLLECTION_KEY) || "{}") || {}; } catch (_) { collection = {}; }
let activeCollectionCard = null;
const collectionId = card => String(card.luviId || card.id || card.name || "");
function saveCollectionLocal(){ localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection)); }
function collectionRecord(card){ return collection[collectionId(card)] || {owned:false,level:1,rank:"",notes:"",ability:"",team_ids:[]}; }
async function saveCardCollection(card){
 const id=collectionId(card), previous=collectionRecord(card), record={...previous};
 record.owned=$("collectionOwned").checked;
 record.level=Math.max(1,Number($("collectionLevel").value)||1);
 record.rank=$("collectionRank").value.trim();
 record.rarity=$("collectionRarity").value;
 record.awakening=Number($("collectionAwakening").value)||0;
 record.notes=$("collectionNotes").value.trim();
 record.ability=$("collectionAbility").value;
 record.updatedAt=new Date().toISOString();
 collection[id]=record; saveCollectionLocal();
 const message=$("collectionStatus"); message.textContent="Guardado en este dispositivo.";
 try {
  const client=window.dexSupabase;
  const {data,error}=await client.auth.getSession(); if(error)throw error;
  if(!data.session)throw new Error("Inicia sesión para sincronizar.");
  const {error:writeError}=await client.from("card_collection").upsert({user_id:data.session.user.id,luvi_id:id,owned:record.owned,level:record.level,rank:record.rank||null,rarity:record.rarity||null,awakening:Number(record.awakening)||0,ability:record.ability||null,team_ids:Array.isArray(record.team_ids)?record.team_ids:[],notes:record.notes||null,updated_at:record.updatedAt},{onConflict:"user_id,luvi_id"});
  if(writeError)throw writeError;
  if(previous.updatedAt&&(Number(previous.level)!==record.level||String(previous.rank||"")!==record.rank)){
   const {error:historyError}=await client.from("collection_history").insert({user_id:data.session.user.id,luvi_id:id,old_level:Number(previous.level)||1,new_level:record.level,old_rank:previous.rank||null,new_rank:record.rank||null});
   if(historyError)console.warn("DEX history:",historyError);
  }
  message.textContent="Guardado y sincronizado con tu cuenta.";
 } catch(error){ console.error("DEX collection:",error); message.textContent="Guardado localmente; no se pudo sincronizar: "+(error.message||"error"); }
}
async function loadCollectionHistory(card){
 const target=$("collectionHistory");
 if(!target)return;
 target.replaceChildren();
 const client=window.dexSupabase;
 if(!client){target.textContent="Inicia sesión para consultar el historial.";return;}
 try{
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError)throw sessionError;
  if(!sessionData.session){target.textContent="Inicia sesión para consultar el historial.";return;}
  const {data:rows,error}=await client.from("collection_history").select("old_level,new_level,old_rank,new_rank,changed_at").eq("user_id",sessionData.session.user.id).eq("luvi_id",collectionId(card)).order("changed_at",{ascending:false}).limit(8);
  if(error)throw error;
  if(!rows||!rows.length){target.textContent="Todavía no hay cambios registrados.";return;}
  rows.forEach(row=>{
   const item=document.createElement("div");
   item.style.cssText="padding:8px 0;border-top:1px solid #333;font-size:13px;color:#ddd";
   const date=document.createElement("small");
   date.style.cssText="display:block;color:#999;margin-bottom:3px";
   date.textContent=row.changed_at?new Date(row.changed_at).toLocaleString("es-MX"):"Fecha no disponible";
   const detail=document.createElement("span");
   detail.textContent="Nivel "+(row.old_level??"—")+" -> "+(row.new_level??"—")+" · Rango "+(row.old_rank||"—")+" -> "+(row.new_rank||"—");
   item.append(date,detail);
   target.appendChild(item);
  });
 }catch(error){console.error("DEX history:",error);target.textContent="No se pudo cargar el historial: "+(error.message||"error");}
}
async function loadCloudCollection(){
 try{
  const client=window.dexSupabase; const {data,error}=await client.auth.getSession(); if(error||!data.session)return;
  const {data:rows,error:readError}=await client.from("card_collection").select("*").eq("user_id",data.session.user.id); if(readError)throw readError;
  (rows||[]).forEach(row=>{const local=collection[row.luvi_id];const cloudTime=Date.parse(row.updated_at||0)||0;const localTime=Date.parse(local?.updatedAt||0)||0;if(!local||cloudTime>localTime)collection[row.luvi_id]={owned:!!row.owned,level:Number(row.level)||1,rank:row.rank||"",rarity:row.rarity||"",awakening:Number(row.awakening)||0,ability:row.ability||"",notes:row.notes||"",team_ids:row.team_ids||[],updatedAt:row.updated_at};});
  saveCollectionLocal();
  const localRows=Object.entries(collection).map(([id,v])=>({user_id:data.session.user.id,luvi_id:id,owned:!!v.owned,level:Number(v.level)||1,rank:v.rank||null,rarity:v.rarity||null,awakening:Number(v.awakening)||0,ability:v.ability||null,team_ids:v.team_ids||[],notes:v.notes||null,updated_at:v.updatedAt||new Date().toISOString()}));
  if(localRows.length){const {error:writeError}=await client.from("card_collection").upsert(localRows,{onConflict:"user_id,luvi_id"});if(writeError)throw writeError;}
 }catch(error){console.error("DEX collection sync:",error);}
}
loadCloudCollection();

let favorites = new Set(
    JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]")
);

let allCards =
    typeof cards !== "undefined" && Array.isArray(cards)
        ? cards
        : [];


/* =====================================
   HABILIDADES
===================================== */

const abilities = {

    Frontline: [
        ["🛡️","Opening Guard","Reduce el daño recibido durante los primeros turnos."],
        ["❤️","Last Stand","Al llegar a 0 PS, recupera vida y reduce el siguiente daño."],
        ["⚔️","Provoke","Provoca a todos los enemigos durante 2 turnos."],
        ["🪽","Guardian Angel","Recibe un golpe letal destinado a un aliado."],
        ["💥","Aftershock","En los turnos 3 y 6, ataca al enemigo con mayor ATQ; no puede esquivarse y lo aturde. En A0 lo aturde 1 turno y en A5, 2 turnos. Al morir, aturde a todos los enemigos 1 turno."]
    ],

    Support: [
        ["💚","Mending Light","Restaura los PS del equipo periódicamente."],
        ["📯","War Chant","Aumenta el ATQ de todos los aliados."],
        ["✨","Remembrance","Cuando muere un aliado, cura a los demás."],
        ["🛡️","Divine Sanctuary","Al iniciar la batalla, protege a todos los aliados contra stun y silence. Común/Exótico: 1 efecto; Legendario y Mítico A0: 2; Mítico A5: 3. Cada carga bloquea el efecto para todo el equipo."]
    ],

    Mastermind: [
        ["♟️","Checkmate","Inflige más daño contra enemigos con poca vida."],
        ["🧠","Mind Games","Puede confundir al enemigo y reducir su daño."],
        ["🔇","Blackmail","Puede silenciar al enemigo cuando intenta usar una habilidad."],
        ["♟️","Pieces in Play","Mientras estés vivo, aumenta el daño de los aliados."],
        ["🐐","Scapegoat","En el turno 8 marca al aliado con más PS máximos; en el turno 9 lo sacrifica para infligir daño verdadero imbloqueable a todos los enemigos. El daño escala de 15% a 35% según rareza y despertar."]
    ],

    Duelist: [
        ["⚔️","Riposte","Puede contraatacar inmediatamente al recibir un ataque."],
        ["🩸","Bloodlust","Cada tercer golpe recupera PS según el daño causado."],
        ["☠️","Mortal Wound","Reduce la curación recibida por el objetivo."],
        ["🎯","True Strike","Los ataques no pueden ser esquivados."]
    ],

    Phantom: [
        ["🌑","Shadowstep","Probabilidad de esquivar completamente los ataques."],
        ["💥","Phantom Rebound","Con poca vida puede anular daño y aumentar el ATQ."],
        ["🥷","From the Shadows","Permite realizar una emboscada con daño aumentado."],
        ["☠️","Lingering Venom","Aplica veneno y aumenta progresivamente el ATQ."]
    ]

};


/* =====================================
   VOLVER
===================================== */

back.onclick = function(){

    if(typeof dexNavigate === "function"){
        dexNavigate("../inicio.html");
    }else{
        window.location.href = "../inicio.html";
    }

};


/* =====================================
   DATOS
===================================== */

const nameOf = card =>
    String(card.name || "");

const elementOf = card =>
    String(card.element || "");

const roleOf = card =>
    String(card.role || "");

const seriesOf = card =>
    String(card.series || "");

const isIconic = card =>
    card.iconic === true ||
    card.is_iconic === true;


/* =====================================
   FAVORITOS
===================================== */

function cardId(card){

    return String(
        card.luviId ||
        card.id ||
        card.name ||
        ""
    );

}


function isFavorite(card){
    return favorites.has(cardId(card));
}


function saveFavorites(){

    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify([...favorites])
    );

}


function toggleFavorite(card){

    const id = cardId(card);

    if(favorites.has(id)){
        favorites.delete(id);
    }else{
        favorites.add(id);
    }

    saveFavorites();
    render();

}


/* =====================================
   FILTROS
===================================== */

function loadFilters(){

    const elements = new Set();
    const roles = new Set();
    const seriesList = new Set();

    allCards.forEach(function(card){

        if(elementOf(card)){
            elements.add(elementOf(card));
        }

        if(roleOf(card)){
            roles.add(roleOf(card));
        }

        if(seriesOf(card)){
            seriesList.add(seriesOf(card));
        }

    });


    [...elements]
        .sort()
        .forEach(function(value){
            element.add(new Option(value,value));
        });


    [...roles]
        .sort()
        .forEach(function(value){
            role.add(new Option(value,value));
        });


    [...seriesList]
        .sort()
        .forEach(function(value){
            series.add(new Option(value,value));
        });

}


function filtered(){

    const text =
        search.value
            .trim()
            .toLowerCase();

    return allCards.filter(function(card){

        if(
            text &&
            !nameOf(card)
                .toLowerCase()
                .includes(text)
        ){
            return false;
        }


        if(
            element.value !== "all" &&
            elementOf(card) !== element.value
        ){
            return false;
        }


        if(
            role.value !== "all" &&
            roleOf(card) !== role.value
        ){
            return false;
        }


        if(
            series.value !== "all" &&
            seriesOf(card) !== series.value
        ){
            return false;
        }


        if(
            iconic.value !== "all" &&
            String(isIconic(card)) !== iconic.value
        ){
            return false;
        }


        if(
            favoriteFilter.value === "favorites" &&
            !isFavorite(card)
        ){
            return false;
        }


        return true;

    });

}


/* =====================================
   IMAGEN
===================================== */

function imageBox(card,preview=false){

    const box = document.createElement("div");

    box.className =
        preview
            ? "preview-image"
            : "card-image";

    if(!card.image){

        box.innerHTML =
            '<span class="image-placeholder">Imagen no disponible</span>';

        return box;

    }


    const img = document.createElement("img");

    img.src = card.image;
    img.alt = nameOf(card) || "Carta";
    img.loading = "lazy";

    img.onerror = function(){

        box.innerHTML =
            '<span class="image-placeholder">Imagen no disponible</span>';

    };

    box.appendChild(img);

    return box;

}


/* =====================================
   CREAR CARTA
===================================== */

function createCard(card){

    const article = document.createElement("article");

    article.className =
        "card" +
        (isIconic(card) ? " iconic" : "");


    /* IMAGEN */

    article.appendChild(imageBox(card));


    /* CONTENIDO */

    const content = document.createElement("div");
    content.className = "card-content";


    const name = document.createElement("div");
    name.className = "card-name";
    name.textContent = nameOf(card);


    const tags = document.createElement("div");
    tags.className = "card-tags";


    [
        elementOf(card),
        roleOf(card),
        seriesOf(card)
    ].forEach(function(value){

        const tag = document.createElement("span");

        tag.className = "card-tag";
        tag.textContent = value || "—";

        tags.appendChild(tag);

    });


    if(isIconic(card)){

        const tag = document.createElement("span");

        tag.className = "card-tag iconic-tag";
        tag.textContent = "Iconic";

        tags.appendChild(tag);

    }


    content.appendChild(name);
    content.appendChild(tags);
    article.appendChild(content);


    /* =================================
       BOTÓN FAVORITO
    ================================= */

    const favoriteButton = document.createElement("button");

    favoriteButton.className = "favorite-button";
    favoriteButton.type = "button";

    favoriteButton.textContent =
        isFavorite(card)
            ? "★"
            : "☆";

    favoriteButton.setAttribute(
        "aria-label",
        isFavorite(card)
            ? "Quitar de favoritos"
            : "Agregar a favoritos"
    );

    favoriteButton.classList.toggle(
        "active",
        isFavorite(card)
    );


    favoriteButton.onclick = function(event){

        event.stopPropagation();
        toggleFavorite(card);

    };


    article.appendChild(favoriteButton);


    /* =================================
       ABRIR PREVIEW
    ================================= */

    article.onclick = function(){
        openPreview(card);
    };


    return article;

}


/* =====================================
   CREAR PREVIEW
===================================== */

function createPreview(){

    if($("cardPreview")){
        return;
    }


    const modal = document.createElement("div");

    modal.id = "cardPreview";
    modal.className = "card-preview";


    modal.innerHTML = `

        <div class="preview-overlay"></div>

        <div class="preview-window">

            <button class="preview-close" id="previewClose" type="button" aria-label="Cerrar">
                ×
            </button>

            <div id="previewImage"></div>

            <div class="preview-content">

                <span id="previewIconic" class="preview-badge">
                    Iconic
                </span>

                <h2 id="previewName"></h2>

                <div class="preview-info">

                    <div>
                        <small>Elemento</small>
                        <strong id="previewElement"></strong>
                    </div>

                    <div>
                        <small>Rol</small>
                        <strong id="previewRole"></strong>
                    </div>

                    <div>
                        <small>Serie</small>
                        <strong id="previewSeries"></strong>
                    </div>

                </div>

                <h3>✨ Habilidades</h3>

                <p class="abilities-subtitle">
                    Habilidades que puede conseguir por su Role.
                </p>

                <div id="abilitiesList"></div>
                <section class="collection-editor" style="margin-top:22px;padding:16px;border:1px solid #393939;border-radius:12px;background:#101010;color:#eee">
                  <h3 style="margin:0 0 12px">Mi colección</h3>
                  <label style="display:flex;gap:10px;align-items:center;margin:10px 0"><input id="collectionOwned" type="checkbox"> Tengo esta carta</label>
                  <label style="display:block;margin:12px 0">Habilidad obtenida<select id="collectionAbility" disabled style="display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:10px;background:#09090b;color:#fff;border:1px solid #393338;border-radius:8px"><option value="">Primero marca que tienes la carta</option></select></label>
                  <div class="collection-fields">
                    <label>Rareza<select id="collectionRarity"><option value="">Selecciona rareza</option><option value="EX">EX</option><option value="S">S</option><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select></label>
                    <label>Awaken<select id="collectionAwakening"><option value="0">A0 · Sin despertar</option><option value="1">A1</option><option value="2">A2</option><option value="3">A3</option><option value="4">A4</option><option value="5">A5</option></select></label>
                    <label>Nivel<input id="collectionLevel" type="number" min="1" max="999" value="1"></label>
                    <label>Rango / clasificación<input id="collectionRank" type="text" maxlength="30" placeholder="Opcional"></label>
                  </div>
                  <label style="display:block;margin:10px 0">Notas<textarea id="collectionNotes" maxlength="500" rows="2" placeholder="Notas personales..." style="display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:9px"></textarea></label>
                  <button id="saveCollection" type="button" style="padding:12px 16px;border:0;border-radius:8px;background:#a52a35;color:white;font-weight:700;width:100%">Agregar al inventario</button>
                  <small id="collectionStatus" style="display:block;margin-top:9px;color:#aaa" aria-live="polite"></small>
                  <div style="margin-top:18px">
                    <h4 style="margin:0 0 8px;color:#eee">Historial de progreso</h4>
                    <div id="collectionHistory" style="max-height:180px;overflow:auto;color:#aaa">Cargando historial…</div>
                  </div>
                </section>

            </div>

        </div>

    `;


    document.body.appendChild(modal);

    $("previewClose").onclick = closePreview;

    modal
        .querySelector(".preview-overlay")
        .onclick = closePreview;

}


/* =====================================
   ABRIR PREVIEW
===================================== */

function openPreview(card){

    document.body.classList.remove(
        "page-enter",
        "page-exit"
    );

    document.documentElement.classList.remove(
        "page-enter",
        "page-exit"
    );


    createPreview();


    const modal = $("cardPreview");
    const oldImage = $("previewImage");

    const newImage = imageBox(card,true);

    newImage.id = "previewImage";

    oldImage.replaceWith(newImage);


    $("previewName").textContent =
        nameOf(card);

    $("previewElement").textContent =
        elementOf(card) || "—";

    $("previewRole").textContent =
        roleOf(card) || "—";

    $("previewSeries").textContent =
        seriesOf(card) || "—";


    $("previewIconic").style.display =
        isIconic(card)
            ? "inline-flex"
            : "none";


    modal.classList.toggle(
        "preview-iconic",
        isIconic(card)
    );


    activeCollectionCard=card;
    const saved=collectionRecord(card);
    $("collectionOwned").checked=!!saved.owned;
    const abilitySelect=$("collectionAbility");
    abilitySelect.replaceChildren();
    const abilityOptions=abilities[roleOf(card)]||[];
    const emptyAbility=document.createElement("option");
    emptyAbility.value="";
    emptyAbility.textContent=abilityOptions.length?"Selecciona la habilidad que obtuviste":"No hay habilidades registradas para este rol";
    abilitySelect.appendChild(emptyAbility);
    abilityOptions.forEach(option=>{
      const node=document.createElement("option");
      node.value=option[1];
      node.textContent=option[0]+" "+option[1];
      abilitySelect.appendChild(node);
    });
    abilitySelect.value=saved.ability||"";
    abilitySelect.disabled=!saved.owned;
    $("collectionOwned").onchange=()=>{abilitySelect.disabled=!$("collectionOwned").checked;if(!$("collectionOwned").checked)abilitySelect.value="";};
    $("collectionLevel").value=String(saved.level||1);
    $("collectionRank").value=saved.rank||"";
    $("collectionRarity").value=saved.rarity||"";
    $("collectionAwakening").value=String(saved.awakening||0);
    $("collectionNotes").value=saved.notes||"";
    $("collectionAbility").value=saved.ability||"";
    $("collectionStatus").textContent=saved.updatedAt?"Registro cargado.":"Aún no has registrado esta carta.";
    $("saveCollection").textContent=saved.owned?"Actualizar inventario":"Agregar al inventario";
    loadCollectionHistory(card);
    $("saveCollection").onclick=async()=>{
      await saveCardCollection(activeCollectionCard);
      await loadCollectionHistory(activeCollectionCard);
    };

    const list = $("abilitiesList");

    list.innerHTML = "";


    (
        abilities[roleOf(card)] ||
        []
    ).forEach(function(ability){

        const item = document.createElement("div");
        item.className = "preview-ability";


        const icon = document.createElement("span");

        icon.className = "preview-ability-icon";
        icon.textContent = ability[0];


        const content = document.createElement("div");


        const title = document.createElement("strong");

        title.textContent = ability[1];


        const description = document.createElement("p");

        description.textContent = ability[2];


        content.appendChild(title);
        content.appendChild(description);

        item.appendChild(icon);
        item.appendChild(content);

        list.appendChild(item);

    });


    modal.classList.add("active");
    document.body.classList.add("preview-open");

}


/* =====================================
   CERRAR PREVIEW
===================================== */

function closePreview(){

    const modal = $("cardPreview");

    if(!modal){
        return;
    }

    modal.classList.remove("active");
    document.body.classList.remove("preview-open");

}


document.addEventListener("keydown",function(event){

    if(event.key === "Escape"){
        closePreview();
    }

});


/* =====================================
   MOSTRAR
===================================== */

function render(){

    const list = filtered();


    const totalPages =
        Math.max(
            1,
            Math.ceil(list.length / perPage)
        );


    if(currentPage > totalPages){
        currentPage = totalPages;
    }


    const start =
        (currentPage - 1) * perPage;


    const pageCards =
        list.slice(
            start,
            start + perPage
        );


    grid.innerHTML = "";


    pageCards.forEach(function(card){
        grid.appendChild(createCard(card));
    });


    count.textContent =
        `${list.length} ${
            list.length === 1
                ? "carta"
                : "cartas"
        }`;


    page.textContent =
        `Página ${currentPage} / ${totalPages}`;


    prev.disabled = currentPage <= 1;
    next.disabled = currentPage >= totalPages;


    status.textContent =
        `Mostrando ${pageCards.length} de ${list.length} cartas.`;


    if(!list.length){

        grid.innerHTML =
            '<div class="image-placeholder" style="grid-column:1/-1;padding:30px;">' +
            'No se encontraron cartas.' +
            '</div>';

    }

}


/* =====================================
   EVENTOS DE FILTROS
===================================== */

[
    search,
    element,
    role,
    series,
    iconic,
    favoriteFilter
]
.forEach(function(input){

    input.addEventListener("input",function(){

        currentPage = 1;
        render();

    });


    input.addEventListener("change",function(){

        currentPage = 1;
        render();

    });

});


/* =====================================
   PAGINACIÓN
===================================== */

prev.onclick = function(){

    if(currentPage <= 1){
        return;
    }

    currentPage--;
    render();

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });

};


next.onclick = function(){

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filtered().length /
                perPage
            )
        );


    if(currentPage >= totalPages){
        return;
    }

    currentPage++;
    render();

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });

};


/* =====================================
   INICIAR
===================================== */

if(!allCards.length){

    status.textContent =
        "No se encontró el catálogo de cartas.";

    status.classList.add("error");

}else{

    loadFilters();
    render();

}
