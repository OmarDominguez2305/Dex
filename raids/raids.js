(function () {
  "use strict";

  const STORAGE_KEY = "dex.raidMaster.cardAbilities.v1";
  const abilities = [
    {name:"Opening Guard",role:"Frontline",type:"Defensa",icon:"🛡️",description:"Reduce el daño recibido un 60% durante los primeros 3 turnos de batalla.",awakeningInfo:"Mítico A0: 60% durante 3 turnos. Mítico A5: 75% durante 4 turnos."},
    {name:"Last Stand",role:"Frontline",type:"Supervivencia",icon:"❤️",description:"Una vez por batalla, al llegar a 0 PS, recupera 32% de PS y reduce el siguiente daño recibido un 65%.",awakeningInfo:"Mítico A0: recupera 32% y reduce el siguiente daño 65%. Mítico A5: recupera 45% y reduce el siguiente daño 90%."},
    {name:"Provoke",role:"Frontline",type:"Control",icon:"📢",description:"Desde el turno 3, obliga a todos los enemigos a atacarte durante 2 turnos. En Mítico A0 tiene 5 turnos de reutilización y recibes 50% más daño mientras está activa.",awakeningInfo:"Mítico A0: reutilización de 5 turnos. Mítico A5: reutilización de 4 turnos. El resto del efecto permanece igual."},
    {name:"Guardian Angel",role:"Frontline",type:"Protección",icon:"😇",description:"Una vez por batalla, te sacrificas para recibir un golpe letal dirigido a un aliado; el aliado sobrevive con 45% de PS.",awakeningInfo:"Mítico A0: el aliado queda con 45% de PS. Mítico A5: queda con 50%."},
    {name:"Aftershock",role:"Frontline",type:"Control",icon:"💥",description:"En los turnos 3 y 6, ataca al enemigo con mayor ATQ. El ataque no puede esquivarse y lo aturde. Al morir, aturde a todos los enemigos durante 1 turno.",awakeningInfo:"Mítico A0: aturde al objetivo 1 turno. Mítico A5: lo aturde 2 turnos. El aturdimiento al morir dura 1 turno."},
    {name:"Mending Light",role:"Support",type:"Curación",icon:"✨",description:"Cura 18% de los PS de cada aliado en el turno 3 y después cada 3 turnos.",awakeningInfo:"Mítico A0: cura 18%. Mítico A5: cura 23%."},
    {name:"War Chant",role:"Support",type:"Mejora",icon:"📯",description:"Aumenta el ATQ de todos los aliados un 40% durante 2 turnos al inicio de la batalla y después cada 4 turnos.",awakeningInfo:"Mítico A0: aumenta ATQ 40%. Mítico A5: aumenta ATQ 60%."},
    {name:"Remembrance",role:"Support",type:"Curación",icon:"🕊️",description:"Cuando un aliado muere, cura a los demás aliados un 50% de sus PS máximos. Ignora los efectos que impiden la curación.",awakeningInfo:"Mítico A0: cura 50%. Mítico A5: cura 75%."},
    {name:"Divine Sanctuary",role:"Support",type:"Protección",icon:"🛡️",description:"Al comenzar la batalla, concede una protección divina que bloquea efectos de stun o silence. Los efectos individuales y de equipo se bloquean para todos los aliados y consumen una sola carga.",awakeningInfo:"Común–Exótico: bloquea 1 efecto. Legendario: 2 efectos. Mítico A0: 2 efectos. Mítico A5: 3 efectos."},
    {name:"Checkmate",role:"Mastermind",type:"Ejecución",icon:"♟️",description:"Una vez por objetivo, si sus PS están por debajo del 25%, inflige 2.6x de daño.",awakeningInfo:"Mítico A0: umbral 25%, daño 2.6x. Mítico A5: umbral 30%, daño 3.0x."},
    {name:"Mind Games",role:"Mastermind",type:"Control",icon:"🧠",description:"Al atacar, tiene 30% de probabilidad de confundir al enemigo y reducir el daño que inflige un 25% durante 2 turnos.",awakeningInfo:"Mítico A0: probabilidad 30%, reducción 25%. Mítico A5: probabilidad 40%, reducción 35%."},
    {name:"Blackmail",role:"Mastermind",type:"Silencio",icon:"🤐",description:"Tiene 17% de probabilidad de silenciar a un enemigo cuando intenta usar una habilidad, evitando que se active.",awakeningInfo:"Mítico A0: probabilidad 17%. Mítico A5: probabilidad 20%."},
    {name:"Pieces in Play",role:"Mastermind",type:"Pasiva",icon:"♟️",description:"Todos los aliados infligen 5% más daño mientras esta habilidad siga con vida.",awakeningInfo:"Mítico A0: daño adicional 5%. Mítico A5: 8%."},
    {name:"Scapegoat",role:"Mastermind",type:"Sacrificio",icon:"🐐",description:"En el turno 8, marca a otro aliado con los PS máximos más altos. En el turno 9, lo sacrifica e inflige daño verdadero imbloqueable a cada enemigo. Si el aliado marcado muere antes, la marca desaparece.",awakeningInfo:"Común–Exótico: 15% de los PS máximos del aliado a cada enemigo. Legendario: 20%. Mítico A0: 25%. Mítico A5: 35%."},
    {name:"Riposte",role:"Duelist",type:"Contraataque",icon:"⚔️",description:"Al ser atacado, tiene 35% de probabilidad de contraatacar inmediatamente e infligir 65% de su ATQ.",awakeningInfo:"Mítico A0: probabilidad 35%, daño 65% ATQ. Mítico A5: probabilidad 40%, daño 75% ATQ."},
    {name:"Bloodlust",role:"Duelist",type:"Curación",icon:"🩸",description:"Cada tercer golpe, se cura por un 100% del daño infligido a los enemigos.",awakeningInfo:"Mítico A0: cura 100% del daño. Mítico A5: 120%."},
    {name:"Mortal Wound",role:"Duelist",type:"Anti-curación",icon:"☠️",description:"Cada golpe acertado aplica una acumulación que reduce la curación recibida por el objetivo un 9%, hasta un máximo de 90%. Las acumulaciones persisten 3 turnos después de tu muerte.",awakeningInfo:"Mítico A0: 9% por acumulación, hasta 90%; persiste 3 turnos tras morir. Mítico A5: 12% por acumulación; persiste 4 turnos."},
    {name:"True Strike",role:"Duelist",type:"Precisión",icon:"🎯",description:"Tus ataques no pueden ser esquivados. Si el oponente intenta esquivar, infliges 2.5x de daño en su lugar.",awakeningInfo:"Mítico A0: 2.5x al intento de evasión. Mítico A5: 3.5x."},
    {name:"Shadowstep",role:"Phantom",type:"Evasión",icon:"🌫️",description:"Tiene 30% de probabilidad de esquivar completamente cualquier ataque recibido.",awakeningInfo:"Mítico A0: 30% de evasión. Mítico A5: 40%."},
    {name:"Phantom Rebound",role:"Phantom",type:"Supervivencia",icon:"🔮",description:"Una vez por batalla, al caer por debajo del 25% de PS, recibe 0 de daño durante 3 turnos protegidos y aumenta su ATQ un 32% durante 2 turnos.",awakeningInfo:"Mítico A0: 3 turnos protegidos, +32% ATQ. Mítico A5: 3 turnos protegidos, +37% ATQ."},
    {name:"From the Shadows",role:"Phantom",type:"Emboscada",icon:"👤",description:"Comienza invisible: no puede ser seleccionado ni atacar durante 3 turnos. Después embosca al enemigo con menos PS, inflige 2.6x de daño y lo aturde 1 turno. Si lo elimina, obtiene 100% de evasión durante el siguiente turno.",awakeningInfo:"Mítico A0: emboscada 2.6x. Mítico A5: 3.0x."},
    {name:"Lingering Venom",role:"Phantom",type:"Veneno",icon:"🐍",description:"Al comenzar la batalla lanza una daga envenenada. El daño aumenta un 3% del ATQ por cada turno que sigas con vida, hasta 60% del ATQ por turno. Te cura un 15% de cada tic de veneno.",awakeningInfo:"Mítico A0: aumento 3% por turno, cura 15% del tic. Mítico A5: aumento 4.5% por turno, cura 25% del tic."}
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
      const scaling = document.createElement("p");
      scaling.className = "inventory-scaling";
      scaling.textContent = item.awakeningInfo;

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
      card.append(top, description, scaling, controls);
      inventory.appendChild(card);
    });
  }


  // Constructor PvE: las etiquetas describen mecánicas, no asignan una puntuación.
  const TEAM_STORAGE_KEY = "dex.raidMaster.teams.v1";
  const teamPicker = document.getElementById("teamAbilityPicker");
  const selectedAbilities = document.getElementById("selectedAbilities");
  const teamSelectionCount = document.getElementById("teamSelectionCount");
  const teamNameInput = document.getElementById("teamName");
  const teamOwnedOnly = document.getElementById("teamOwnedOnly");
  const saveTeamButton = document.getElementById("saveTeam");
  const teamBuilderStatus = document.getElementById("teamBuilderStatus");
  const savedTeamsContainer = document.getElementById("savedTeams");
  const savedTeamCount = document.getElementById("savedTeamCount");
  const teamFunctionSummary = document.getElementById("teamFunctionSummary");
  const selectedTeam = [];
  const functionLabels = [
    ["Daño y mejora de daño", ["War Chant","Pieces in Play","Checkmate","Riposte","True Strike","From the Shadows","Phantom Rebound","Lingering Venom"]],
    ["Supervivencia y defensa", ["Opening Guard","Last Stand","Guardian Angel","Shadowstep","Phantom Rebound","Provoke"]],
    ["Curación", ["Mending Light","Remembrance","Bloodlust","Lingering Venom","Last Stand"]],
    ["Control", ["Provoke","Mind Games","Blackmail","From the Shadows"]],
    ["Anti-curación", ["Mortal Wound"]],
    ["Precisión y evasión", ["True Strike","Shadowstep","From the Shadows"]]
  ];

  function loadTeams() {
    try {
      const value = JSON.parse(localStorage.getItem(TEAM_STORAGE_KEY) || "[]");
      if (!Array.isArray(value)) return [];
      return value.filter(team => team && typeof team.id === "string" && typeof team.name === "string" &&
        Array.isArray(team.abilities) && team.abilities.length === 5 &&
        team.abilities.every(name => abilities.some(item => item.name === name)));
    } catch (error) { return []; }
  }
  let savedTeams = loadTeams();

  function saveTeams() {
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(savedTeams));
      return true;
    } catch (error) {
      teamBuilderStatus.textContent = "No se pudieron guardar las composiciones. Revisa el almacenamiento del navegador.";
      return false;
    }
  }

  function abilityByName(name) { return abilities.find(item => item.name === name); }

  function renderSelected() {
    selectedAbilities.replaceChildren();
    teamSelectionCount.textContent = selectedTeam.length + " / 5";
    saveTeamButton.disabled = selectedTeam.length !== 5;
    saveTeamButton.textContent = "Guardar composición (" + selectedTeam.length + "/5)";
    if (!selectedTeam.length) {
      const empty = document.createElement("p");
      empty.className = "team-placeholder";
      empty.textContent = "Aún no has seleccionado habilidades.";
      selectedAbilities.appendChild(empty);
      return;
    }
    selectedTeam.forEach((name, index) => {
      const item = abilityByName(name);
      const chip = document.createElement("div");
      chip.className = "selected-ability";
      const label = document.createElement("span");
      label.textContent = (index + 1) + ". " + item.icon + " " + item.name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-selected";
      remove.dataset.removeAbility = name;
      remove.setAttribute("aria-label", "Quitar " + name);
      remove.textContent = "×";
      chip.append(label, remove);
      selectedAbilities.appendChild(chip);
    });
  }

  function renderTeamPicker() {
    teamPicker.replaceChildren();
    const list = abilities.filter(item => !teamOwnedOnly.checked || getRecord(item.name).owned);
    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "team-placeholder";
      empty.textContent = "No tienes habilidades registradas como obtenidas.";
      teamPicker.appendChild(empty);
      return;
    }
    list.forEach(item => {
      const chosen = selectedTeam.includes(item.name);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "team-ability-option" + (chosen ? " selected" : "");
      card.disabled = !chosen && selectedTeam.length >= 5;
      card.setAttribute("aria-pressed", String(chosen));
      card.dataset.selectAbility = item.name;
      const title = document.createElement("strong");
      title.textContent = item.icon + " " + item.name;
      const meta = document.createElement("span");
      meta.textContent = item.role + " · " + item.type + (getRecord(item.name).owned ? " · La tienes" : "");
      card.append(title, meta);
      teamPicker.appendChild(card);
    });
  }

  function renderFunctionSummary(names, target) {
    target.replaceChildren();
    if (!names || !names.length) {
      const empty = document.createElement("p");
      empty.className = "team-placeholder";
      empty.textContent = "Selecciona o carga una composición para ver qué funciones cubre.";
      target.appendChild(empty);
      return;
    }
    functionLabels.forEach(([label, contributors]) => {
      const matches = names.filter(name => contributors.includes(name));
      const row = document.createElement("div");
      row.className = "function-row";
      const heading = document.createElement("strong");
      heading.textContent = label;
      const detail = document.createElement("span");
      detail.textContent = matches.length ? matches.join(" · ") : "Sin cobertura directa";
      if (!matches.length) detail.className = "function-empty";
      row.append(heading, detail);
      target.appendChild(row);
    });
  }

  function renderSavedTeams() {
    savedTeamsContainer.replaceChildren();
    savedTeamCount.textContent = savedTeams.length + (savedTeams.length === 1 ? " guardada" : " guardadas");
    if (!savedTeams.length) {
      const empty = document.createElement("p");
      empty.className = "team-placeholder";
      empty.textContent = "Todavía no has guardado equipos.";
      savedTeamsContainer.appendChild(empty);
      return;
    }
    savedTeams.forEach(team => {
      const card = document.createElement("article");
      card.className = "saved-team-card";
      const heading = document.createElement("div");
      heading.className = "saved-team-heading";
      const title = document.createElement("strong");
      title.textContent = team.name;
      const count = document.createElement("span");
      count.textContent = "5 habilidades";
      heading.append(title, count);
      const names = document.createElement("p");
      names.textContent = team.abilities.join(" · ");
      const actions = document.createElement("div");
      actions.className = "saved-team-actions";
      [["Cargar","load"],["Comparar","compare"],["Eliminar","delete"]].forEach(([label, action]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "team-small-button" + (action === "delete" ? " danger" : "");
        button.textContent = label;
        button.dataset.teamAction = action;
        button.dataset.teamId = team.id;
        actions.appendChild(button);
      });
      card.append(heading, names, actions);
      savedTeamsContainer.appendChild(card);
    });
  }

  function renderTeamBuilder() {
    renderSelected();
    renderTeamPicker();
    renderFunctionSummary(selectedTeam, teamFunctionSummary);
    renderSavedTeams();
  }

  teamPicker.addEventListener("click", event => {
    const button = event.target.closest("[data-select-ability]");
    if (!button || button.disabled) return;
    const name = button.dataset.selectAbility;
    const index = selectedTeam.indexOf(name);
    if (index >= 0) selectedTeam.splice(index, 1);
    else if (selectedTeam.length < 5) selectedTeam.push(name);
    renderTeamBuilder();
  });

  selectedAbilities.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-ability]");
    if (!button) return;
    const index = selectedTeam.indexOf(button.dataset.removeAbility);
    if (index >= 0) selectedTeam.splice(index, 1);
    renderTeamBuilder();
  });

  teamOwnedOnly.addEventListener("change", renderTeamPicker);
  document.getElementById("clearTeam").addEventListener("click", () => {
    selectedTeam.length = 0;
    teamBuilderStatus.textContent = "Selección vaciada.";
    renderTeamBuilder();
  });

  saveTeamButton.addEventListener("click", () => {
    if (selectedTeam.length !== 5) return;
    const name = teamNameInput.value.trim() || "Composición " + (savedTeams.length + 1);
    savedTeams.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: name.slice(0, 32),
      abilities: selectedTeam.slice()
    });
    if (!saveTeams()) { savedTeams.pop(); return; }
    teamBuilderStatus.textContent = "Composición guardada.";
    teamNameInput.value = "";
    renderSavedTeams();
  });

  savedTeamsContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-team-action]");
    if (!button) return;
    const team = savedTeams.find(item => item.id === button.dataset.teamId);
    if (!team) return;
    if (button.dataset.teamAction === "load") {
      selectedTeam.splice(0, selectedTeam.length, ...team.abilities);
      teamNameInput.value = team.name;
      teamBuilderStatus.textContent = "Composición cargada. Puedes modificarla y guardarla como otra.";
      renderTeamBuilder();
    } else if (button.dataset.teamAction === "compare") {
      renderFunctionSummary(team.abilities, teamFunctionSummary);
      teamBuilderStatus.textContent = "Mostrando las funciones de " + team.name + ".";
    } else if (button.dataset.teamAction === "delete") {
      savedTeams = savedTeams.filter(item => item.id !== team.id);
      if (saveTeams()) {
        teamBuilderStatus.textContent = "Composición eliminada.";
        renderSavedTeams();
      }
    }
  });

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
  renderTeamBuilder();
})();