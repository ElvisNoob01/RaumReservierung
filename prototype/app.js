const app = document.querySelector("#app");
const reservationCount = document.querySelector("#reservation-count");

const state = {
  reservations: [],
  filters: {
    campusId: "",
    date: new Date().toISOString().slice(0, 10),
    time: "",
    capacity: "",
    equipment: ""
  },
  selectedRoomId: null,
  selectedSlot: null
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function campusName(campusId) {
  return DATA.campuses.find((campus) => campus.id === campusId)?.name || "Alle Campusse";
}

function roomIsAvailable(roomId, date, slot) {
  return !state.reservations.some((reservation) =>
    reservation.status === "confirmed" &&
    reservation.roomId === roomId &&
    reservation.date === date &&
    reservation.slot === slot
  );
}

function updateReservationCount() {
  const count = state.reservations.filter((reservation) => reservation.status === "confirmed").length;
  reservationCount.textContent = String(count);
}

function header(title, subtitle) {
  return `
    <div class="page-header">
      <h1>${title}</h1>
      ${subtitle ? `<p>${subtitle}</p>` : ""}
    </div>
  `;
}

function renderSearch() {
  const campusOptions = DATA.campuses.map((campus) =>
    `<option value="${campus.id}" ${state.filters.campusId === campus.id ? "selected" : ""}>${campus.name}</option>`
  ).join("");
  const equipmentOptions = DATA.equipment.map((item) =>
    `<option value="${item}" ${state.filters.equipment === item ? "selected" : ""}>${item}</option>`
  ).join("");

  app.innerHTML = `
    ${header("Verfügbaren Raum finden", "Suche nach Campus, Datum, Uhrzeit, Kapazität und Ausstattung.")}
    <form id="search-form" class="filter-panel">
      <label>Campus
        <select name="campusId">
          <option value="">Alle Campusse</option>
          ${campusOptions}
        </select>
      </label>
      <label>Datum
        <input name="date" type="date" value="${escapeHtml(state.filters.date)}" required>
      </label>
      <label>Uhrzeit
        <select name="time">
          <option value="">Beliebige Zeit</option>
          ${DATA.timeSlots.map((slot) => `<option value="${slot}" ${state.filters.time === slot ? "selected" : ""}>${slot}</option>`).join("")}
        </select>
      </label>
      <label>Mindestens Plätze
        <input name="capacity" type="number" min="1" value="${escapeHtml(state.filters.capacity)}" placeholder="z. B. 6">
      </label>
      <label>Ausstattung
        <select name="equipment">
          <option value="">Beliebige Ausstattung</option>
          ${equipmentOptions}
        </select>
      </label>
      <button class="primary" type="submit">Räume suchen</button>
    </form>
    <div id="search-results"></div>
  `;

  const form = document.querySelector("#search-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    state.filters = {
      campusId: formData.get("campusId"),
      date: formData.get("date"),
      time: formData.get("time"),
      capacity: formData.get("capacity"),
      equipment: formData.get("equipment")
    };
    renderResults();
  });

  renderResults();
}

function renderResults() {
  const results = document.querySelector("#search-results");
  const rooms = DATA.rooms.filter((room) => {
    if (state.filters.campusId && room.campusId !== state.filters.campusId) return false;
    if (state.filters.capacity && room.capacity < Number(state.filters.capacity)) return false;
    if (state.filters.equipment && !room.equipment.includes(state.filters.equipment)) return false;

    if (state.filters.time) {
      return roomIsAvailable(room.id, state.filters.date, state.filters.time);
    }

    return DATA.timeSlots.some((slot) => roomIsAvailable(room.id, state.filters.date, slot));
  });

  if (!rooms.length) {
    results.innerHTML = `<div class="empty"><h2>Keine passenden Räume</h2><p>Ändere Datum, Uhrzeit oder Mindestkapazität und versuche es erneut.</p></div>`;
    return;
  }

  results.innerHTML = `
    <h2>${rooms.length} Raum${rooms.length === 1 ? "" : "e"} gefunden</h2>
    <div class="room-grid">
      ${rooms.map((room) => `
        <article class="card">
          <h3>${room.name}</h3>
          <div class="meta">
            <span>${campusName(room.campusId)}</span>
            <span>bis ${room.capacity} Personen</span>
          </div>
          <div class="actions">
            ${room.equipment.map((item) => `<span class="tag">${item}</span>`).join("")}
          </div>
          <div class="actions">
            <button type="button" class="primary" data-room="${room.id}">Verfügbarkeit ansehen</button>
          </div>
        </article>
      `).join("")}
    </div>
  `;

  results.querySelectorAll("[data-room]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedRoomId = button.dataset.room;
      state.selectedSlot = null;
      renderRoom();
    });
  });
}

function renderRoom() {
  const room = DATA.rooms.find((item) => item.id === state.selectedRoomId);
  if (!room) {
    renderSearch();
    return;
  }

  const slots = DATA.timeSlots.map((slot) => {
    const available = roomIsAvailable(room.id, state.filters.date, slot);
    if (!available) return "";
    return `<button type="button" data-slot="${slot}">${slot}</button>`;
  }).join("");

  app.innerHTML = `
    ${header(room.name, campusName(room.campusId))}
    <article class="card">
      <h2>Raumdetails</h2>
      <dl class="summary">
        <div><dt>Campus</dt><dd>${campusName(room.campusId)}</dd></div>
        <div><dt>Kapazität</dt><dd>${room.capacity} Personen</dd></div>
        <div><dt>Datum</dt><dd>${escapeHtml(state.filters.date)}</dd></div>
        <div><dt>Ausstattung</dt><dd>${room.equipment.join(", ")}</dd></div>
      </dl>
      <h3>Freie Zeitfenster</h3>
      ${slots ? `<div class="actions">${slots}</div>` : `<div class="notice error">Für dieses Datum sind keine Zeitfenster mehr frei.</div>`}
      <div class="actions">
        <button type="button" id="back">Zurück zur Suche</button>
      </div>
    </article>
  `;

  app.querySelectorAll("[data-slot]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSlot = button.dataset.slot;
      renderBooking();
    });
  });

  document.querySelector("#back").addEventListener("click", renderSearch);
}

function renderBooking() {
  const room = DATA.rooms.find((item) => item.id === state.selectedRoomId);
  app.innerHTML = `
    ${header("Reservierung bestätigen", "Prüfe die Angaben, bevor du den Raum reservierst.")}
    <article class="card">
      <dl class="summary">
        <div><dt>Raum</dt><dd>${room.name}</dd></div>
        <div><dt>Campus</dt><dd>${campusName(room.campusId)}</dd></div>
        <div><dt>Datum</dt><dd>${escapeHtml(state.filters.date)}</dd></div>
        <div><dt>Zeit</dt><dd>${escapeHtml(state.selectedSlot)}</dd></div>
        <div><dt>Kapazität</dt><dd>${room.capacity} Personen</dd></div>
        <div><dt>Ausstattung</dt><dd>${room.equipment.join(", ")}</dd></div>
      </dl>
      <div class="actions">
        <button type="button" id="confirm" class="primary">Reservierung bestätigen</button>
        <button type="button" id="cancel">Zurück</button>
      </div>
    </article>
  `;

  document.querySelector("#confirm").addEventListener("click", () => {
    if (!roomIsAvailable(room.id, state.filters.date, state.selectedSlot)) {
      app.insertAdjacentHTML("afterbegin", `<div class="notice error" role="alert">Das Zeitfenster ist inzwischen nicht mehr verfügbar.</div>`);
      return;
    }

    state.reservations.push({
      id: `r-${Date.now()}`,
      roomId: room.id,
      date: state.filters.date,
      slot: state.selectedSlot,
      status: "confirmed"
    });
    updateReservationCount();
    renderReservations(true);
  });

  document.querySelector("#cancel").addEventListener("click", renderRoom);
}

function renderReservations(showSuccess = false) {
  const confirmed = state.reservations.filter((reservation) => reservation.status === "confirmed");
  app.innerHTML = `
    ${header("Meine Reservierungen", "Hier siehst du deine bestätigten und stornierten Reservierungen.")}
    ${showSuccess ? `<div class="notice" role="status">Die Reservierung wurde bestätigt.</div>` : ""}
    ${confirmed.length ? `
      <div class="reservation-list">
        ${confirmed.map((reservation) => {
          const room = DATA.rooms.find((item) => item.id === reservation.roomId);
          return `
            <article class="card">
              <h2>${room.name}</h2>
              <div class="meta">
                <span>${campusName(room.campusId)}</span>
                <span>${reservation.date}</span>
                <span>${reservation.slot}</span>
              </div>
              <p><span class="status">Bestätigt</span></p>
              <div class="actions">
                <button type="button" class="cancel-reservation" data-id="${reservation.id}">Reservierung stornieren</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    ` : `<div class="empty"><h2>Noch keine Reservierungen</h2><p>Starte eine Raumsuche und reserviere einen freien Raum.</p></div>`}
  `;

  app.querySelectorAll(".cancel-reservation").forEach((button) => {
    button.addEventListener("click", () => {
      const reservation = state.reservations.find((item) => item.id === button.dataset.id);
      reservation.status = "cancelled";
      updateReservationCount();
      renderReservations();
    });
  });
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.view === "reservations") renderReservations();
    else renderSearch();
  });
});

updateReservationCount();
renderSearch();
