(function () {
    "use strict";

    // Datos de referencia de las mecánicas registradas en DEX.
    // "mitigation" indica reducción de impacto; no significa que anule la mecánica.
    const abilities = [
        {
            name: "Retaliating Armor",
            icon: "🛡️",
            type: "Defensa",
            description: "El jefe devuelve parte del daño que recibe a los atacantes.",
            effect: "Refleja el 25% del daño recibido a los atacantes.",
            responses: [],
            note: "No hay un counter directo confirmado en el registro. Prioriza supervivencia y evita asumir que una habilidad de defensa elimina el reflejo."
        },
        {
            name: "Necrotic Touch",
            icon: "💀",
            type: "Control",
            description: "Bloquea la curación que recibe tu equipo.",
            effect: "Anula el 100% de la curación recibida.",
            responses: ["Remembrance"],
            note: "Remembrance puede activar su curación al morir un aliado e ignora anti-heal, según los datos de habilidades registrados."
        },
        {
            name: "Smoke Screen",
            icon: "🌫️",
            type: "Defensa",
            description: "El jefe tiene la posibilidad de esquivar por completo los ataques recibidos.",
            effect: "30% de probabilidad de evadir un ataque.",
            responses: ["True Strike"],
            note: "Respuesta directa registrada: True Strike está indicada para ataques que no pueden ser esquivados."
        },
        {
            name: "Blood Harvest",
            icon: "🩸",
            type: "Supervivencia",
            description: "El jefe recupera vida en función del daño que consigue infligir.",
            effect: "El jefe recupera el 65% del daño infligido.",
            responses: ["Opening Guard"],
            note: "Mitigación indirecta: reducir el daño que recibe tu equipo también reduce la cantidad de vida que el jefe recupera."
        },
        {
            name: "Overcharged Strike",
            icon: "⚡",
            type: "Ataque",
            description: "El jefe ejecuta un golpe potenciado de forma periódica.",
            effect: "Cada 4.º turno inflige el doble de daño.",
            responses: ["Opening Guard", "Phantom Rebound"],
            note: "Son opciones defensivas registradas para sobrevivir al golpe; no cancelan ni eliminan el ataque potenciado."
        },
        {
            name: "Weakness Exploit",
            icon: "🎯",
            type: "Ataque",
            description: "El jefe concentra su ataque en la carta que tiene menos PS.",
            effect: "Inflige un 50% más de daño al objetivo con menos PS.",
            responses: ["Guardian Angel"],
            note: "Guardian Angel puede proteger a un aliado de un golpe letal una vez por batalla; no evita que el jefe seleccione al objetivo."
        },
        {
            name: "Disruption",
            icon: "💫",
            type: "Control",
            description: "Una carta aleatoria queda incapacitada durante varios turnos.",
            effect: "Aturde una carta aleatoria durante 5 turnos, cada 4 turnos.",
            responses: [],
            note: "No hay una respuesta directa confirmada en el registro actual. Divine Sanctuary requiere revisar cargas y duración antes de considerarla counter fiable."
        }
    ];

    const listView = document.getElementById("raidListView");
    const detailView = document.getElementById("raidDetailView");
    const grid = document.getElementById("raidAbilities");
    const count = document.getElementById("abilityCount");
    const detailBack = document.getElementById("detailBack");
    const detailIcon = document.getElementById("detailIcon");
    const detailName = document.getElementById("detailName");
    const detailDescription = document.getElementById("detailDescription");
    const detailEffect = document.getElementById("detailEffect");
    const detailCounters = document.getElementById("detailCounters");
    const detailCounterNote = document.getElementById("detailCounterNote");
    const search = document.getElementById("raidSearch");
    const filterButtons = Array.from(document.querySelectorAll(".raid-filter"));

    if (!grid) return;

    let activeFilter = "all";

    function showList() {
        if (listView) listView.style.display = "block";
        if (detailView) detailView.style.display = "none";
        window.scrollTo({ top: 0, behavior: "auto" });
    }

    function showDetail(ability) {
        if (!ability) return;
        if (listView) listView.style.display = "none";
        if (detailView) detailView.style.display = "block";

        detailIcon.textContent = ability.icon;
        detailName.textContent = ability.name;
        detailDescription.textContent = ability.description;
        detailEffect.textContent = ability.effect;
        detailCounterNote.textContent = ability.note;
        detailCounters.replaceChildren();

        if (ability.responses.length) {
            ability.responses.forEach(function (name) {
                const item = document.createElement("span");
                item.className = "counter-item";
                item.textContent = name;
                detailCounters.appendChild(item);
            });
        } else {
            const empty = document.createElement("span");
            empty.className = "counter-empty";
            empty.textContent = "Sin counter directo confirmado";
            detailCounters.appendChild(empty);
        }

        window.scrollTo({ top: 0, behavior: "auto" });
    }

    function renderAbilities() {
        const query = (search ? search.value : "").trim().toLocaleLowerCase("es");
        const filtered = abilities.filter(function (ability) {
            const matchesType = activeFilter === "all" || ability.type === activeFilter;
            const searchable = [
                ability.name, ability.type, ability.description,
                ability.effect, ability.note
            ].concat(ability.responses).join(" ").toLocaleLowerCase("es");
            return matchesType && (!query || searchable.includes(query));
        });

        grid.replaceChildren();
        if (count) count.textContent = filtered.length + " de " + abilities.length + " habilidades";

        if (!filtered.length) {
            const empty = document.createElement("p");
            empty.className = "raid-empty";
            empty.textContent = "No se encontraron mecánicas con esa búsqueda.";
            grid.appendChild(empty);
            return;
        }

        filtered.forEach(function (ability) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "raid-list-card";

            const icon = document.createElement("span");
            icon.className = "raid-list-icon";
            icon.textContent = ability.icon;

            const info = document.createElement("span");
            info.className = "raid-list-info";

            const title = document.createElement("strong");
            title.textContent = ability.name;
            const type = document.createElement("small");
            type.textContent = ability.type;
            info.append(title, type);

            const arrow = document.createElement("span");
            arrow.className = "raid-list-arrow";
            arrow.textContent = "›";

            card.append(icon, info, arrow);
            card.addEventListener("click", function () { showDetail(ability); });
            grid.appendChild(card);
        });
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeFilter = button.dataset.filter || "all";
            filterButtons.forEach(function (item) {
                const active = item === button;
                item.classList.toggle("active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            renderAbilities();
        });
    });

    if (search) search.addEventListener("input", renderAbilities);
    if (detailBack) detailBack.addEventListener("click", showList);

    const backButton = document.getElementById("backButton");
    if (backButton) {
        backButton.addEventListener("click", function () {
            if (typeof dexNavigate === "function") dexNavigate("../inicio.html");
            else window.location.href = "../inicio.html";
        });
    }

    renderAbilities();
    showList();
})();
