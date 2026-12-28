(function () {
  "use strict";

  const STORAGE_KEY = "dex.raidMaster.cardAbilities.v1";
  const abilities = [
    {name:"Opening Guard",role:"Frontline",type:"Defensa",icon:"🛡️",description:"Reduce el daño recibido durante los primeros turnos de batalla."},
    {name:"Last Stand",role:"Frontline",type:"Supervivencia",icon:"❤️",description:"Una vez por batalla, al llegar a 0 PS, recupera vida y reduce el siguiente daño recibido."},
    {name:"Provoke",role:"Frontline",type:"Control",icon:"📢",description:"Obliga a los enemigos a atacarte durante 2 turnos; mientras está activa recibes más daño."},
    {name:"Guardian Angel",role:"Frontline",type:"Protección",icon:"😇",description:"Una vez por batalla, recibes un golpe letal dirigido a un aliado para salvarlo."},
    {name:"Mending Light",role:"Support",type:"Curación",icon:"✨",description:"Restaura PS a todos los miembros del equipo periódicamente."},
    {name:"War Chant",role:"Support",type:"Mejora",icon:"📯",description:"Aumenta el ATQ de todos los miembros del equipo al inicio y periódicamente."},
    {name:"Remembrance",role:"Support",type:"Curación",icon:"🕊️",description:"Cuando un aliado muere, cura a los demás. Esta curación ignora efectos anti-curación."},
    {name:"Checkmate",role:"Mastermind",type:"Ejecución",icon:"♟️",description:"Inflige daño aumentado a un objetivo cuando sus PS están por debajo del umbral."},
    {name:"Mind Games",role:"Mastermind",type:"Control",icon:"🧠",description:"Tus ataques pueden confundir al enemigo y reducir el daño que inflige."},
    {name:"Blackmail",role:"Mastermind",type:"Silencio",icon:"🤐",description:"Puede silenciar a un enemigo cuando intenta activar una habilidad."},
    {name:"Pieces in Play",role:"Mastermind",type:"Pasiva",icon:"♟️",description:"Aumenta el daño de todos los aliados mientras sigas con vida."},
    {name:"Riposte",role:"Duelist",type:"Contraataque",icon:"⚔️",description:"Al recibir un ataque, tienes probabilidad de contraatacar inmediatamente."},
    {name:"Bloodlust",role:"Duelist",type:"Curación",icon:"🩸",description:"Cada tercer golpe te cura según el daño infligido."},
    {name:"Mortal Wound",role:"Duelist",type:"Anti-curación",icon:"☠️",description:"Cada golpe reduce la curación recibida por el objetivo; las acumulaciones pueden persistir tras tu muerte."},
    {name:"True Strike",role:"Duelist",type:"Precisión",icon:"🎯",description:"Tus ataques no pueden ser esquivados y castigan los intentos de evasión."},
    {name:"Shadowstep",role:"Phantom",type:"Evasión",icon:"🌫️",description:"Tienes probabilidad de esquivar completamente cualquier ataque recibido."},
    {name:"Phantom Rebound",role:"Phantom",type:"Supervivencia",icon:"🔮",description:"Una vez por batalla, al bajar de cierto porcentaje de PS, obtiene turnos protegidos y aumenta el ATQ."},
    {name:"From the Shadows",role:"Phantom",type:"Emboscada",icon:"👤",description:"Comienza invisible y después embosca al enemigo con menos PS, infligiendo daño y aturdiéndolo."},
    {name:"Lingering Venom",role:"Phantom",type:"Veneno",icon:"🐍",description:"Aplica veneno que aumenta con cada turno que sobrevives y te cura según el daño del veneno."}
  ];

  const inventory = document.getElementById("abilityInventory");
  const search = document.getElementById("abilitySearch");
  const ownedOnly = document.getElementById("ownedOnly");
  const roleButtons = Array.from(document.querySelectorAll("[data-role]"));
  const ownedCount = document.getElementById("ownedCount");
  const progressPercent = document.getElementById("progressPercent");
  const progressBar = document.getElementById("progressBar");
  const visibleCount = document.getElementById("visibleCount");
  const status = document.getElementById("trackerStatus");
  let activeRole = "all";
  let records = loadRecords();

  function loadRecords() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch (error) {
      return {};
    }
  }

  function getRecord(name) {
    const value = records[name];
    return {
      owned: Boolean(value && value.owned),
      rarity: value && ["Común","Raro","Épico","Legendario","Mítico"].includes(value.rarity) ? value.rarity : "Mítico",
      awakening: value && Number.isInteger(Number(value.awakening)) ? Math.min(5, Math.max(0, Number(value.awakening))) : 0
    };
  }

  function saveRecords(message) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      updateProgress();
      if (message) status.textContent = message;
    } catch (error) {
      status.textContent = "No se pudo guardar. Revisa el almacenamiento disponible del navegador.";
    }
  }

  function updateProgress() {
    const total = abilities.filter(item => getRecord(item.name).owned).length;
    const percent = Math.round(total / abilities.length * 100);
    ownedCount.textContent = total + " / " + abilities.length;
    progressPercent.textContent = percent + "%";
    progressBar.style.width = percent + "%";
  }

  function makeSelect(label, value, options, onChange) {
    const wrapper = document.createElement("label");
    wrapper.className = "tracker-field";
    const caption = document.createElement("span");
    caption.textContent = label;
    const select = document.createElement("select");
    select.setAttribute("aria-label", label);
    options.forEach(optionValue => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionValue;
      select.appendChild(option);
    });
    select.value = value;
    select.addEventListener("change", () => onChange(select.value));
    wrapper.append(caption, select);
    return wrapper;
  }

  function render() {
    const query = (search.value || "").trim().toLocaleLowerCase("es");
    const filtered = abilities.filter(item => {
      const record = getRecord(item.name);
      const roleMatch = activeRole === "all" || item.role === activeRole;
      const ownedMatch = !ownedOnly.checked || record.owned;
      const queryMatch = !query || [item.name,item.role,item.type,item.description].join(" ").toLocaleLowerCase("es").includes(query);
      return roleMatch && ownedMatch && queryMatch;
    });
    inventory.replaceChildren();
    visibleCount.textContent = filtered.length + " de " + abilities.length + " habilidades";
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "raid-empty";
      empty.textContent = "No hay habilidades que coincidan con esos filtros.";
      inventory.appendChild(empty);
      return;
    }

    filtered.forEach(item => {
      const record = getRecord(item.name);
      const card = document.createElement("article");
      card.className = "inventory-card" + (record.owned ? " is-owned" : "");

      const top = document.createElement("div");
      top.className = "inventory-card-top";
      const identity = document.createElement("div");
      identity.className = "inventory-identity";
      const icon = document.createElement("span");
      icon.className = "inventory-icon";
      icon.textContent = item.icon;
      const heading = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = item.name;
      const meta = document.createElement("span");
      meta.className = "inventory-meta";
      meta.textContent = item.role + " · " + item.type;
      heading.append(name, meta);
      identity.append(icon, heading);

      const ownedLabel = document.createElement("label");
      ownedLabel.className = "owned-toggle";
      const ownedInput = document.createElement("input");
      ownedInput.type = "checkbox";
      ownedInput.checked = record.owned;
      ownedInput.setAttribute("aria-label", "Tengo " + item.name);
      ownedInput.addEventListener("change", () => {
        records[item.name] = {...getRecord(item.name), owned: ownedInput.checked};
        saveRecords("Registro guardado.");
        card.classList.toggle("is-owned", ownedInput.checked);
      });
      const ownedText = document.createElement("span");
      ownedText.textContent = record.owned ? "La tengo" : "No la tengo";
      ownedInput.addEventListener("change", () => { ownedText.textContent = ownedInput.checked ? "La tengo" : "No la tengo"; });
      ownedLabel.append(ownedInput, ownedText);
      top.append(identity, ownedLabel);

      const description = document.createElement("p");
      description.className = "inventory-description";
      description.textContent = item.description;

      const controls = document.createElement("div");
      controls.className = "inventory-controls";
      const rarity = makeSelect("Rareza", record.rarity, ["Común","Raro","Épico","Legendario","Mítico"], value => {
        records[item.name] = {...getRecord(item.name), rarity:value};
        saveRecords("Rareza actualizada.");
      });
      const awakening = makeSelect("Awakening", "A" + record.awakening, ["A0","A1","A2","A3","A4","A5"], value => {
        records[item.name] = {...getRecord(item.name), awakening:Number(value.slice(1))};
        saveRecords("Awakening actualizado.");
      });
      controls.append(rarity, awakening);
      card.append(top, description, controls);
      inventory.appendChild(card);
    });
  }

  roleButtons.forEach(button => button.addEventListener("click", () => {
    activeRole = button.dataset.role || "all";
    roleButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    render();
  }));
  search.addEventListener("input", render);
  ownedOnly.addEventListener("change", render);

  document.getElementById("exportTracker").addEventListener("click", () => {
    const lines = ["DEX · RAID MASTER","Registro personal de Card Abilities",""];
    abilities.forEach(item => {
      const r = getRecord(item.name);
      lines.push((r.owned ? "[x] " : "[ ] ") + item.name + " | " + r.rarity + " | A" + r.awakening);
    });
    const blob = new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dex-raid-master.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    status.textContent = "Registro exportado.";
  });

  document.getElementById("resetTracker").addEventListener("click", () => {
    if (!window.confirm("¿Quieres borrar el registro de las 19 habilidades guardado en este navegador?")) return;
    records = {};
    localStorage.removeItem(STORAGE_KEY);
    updateProgress();
    render();
    status.textContent = "Registro limpiado.";
  });

  const backButton = document.getElementById("backButton");
  if (backButton) backButton.addEventListener("click", () => {
    if (typeof dexNavigate === "function") dexNavigate("../inicio.html");
    else window.location.href = "../inicio.html";
  });

  updateProgress();
  render();
})();