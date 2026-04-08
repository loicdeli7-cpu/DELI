const API_BASE =
  window.location.protocol === "file:"
    ? "http://localhost:3000/api"
    : `${window.location.origin}/api`;

const state = {
  newsPage: 1,
  newsTotalPages: 1,
  producedPage: 1,
  producedTotalPages: 1,
  token: localStorage.getItem("dgsnToken") || "",
  loaderCount: 0,
  demoNoticeShown: false,
  adminActualites: [],
  adminServices: [],
  adminContacts: [],
  adminProduced: [],
};

const demoData = {
  actualites: [
    {
      id: 1,
      title: "Campagne spéciale de proximité à Yaoundé",
      category: "Sécurité",
      summary:
        "Renforcement de l’accueil citoyen et des opérations de sensibilisation dans les commissariats.",
      content:
        "Les services de police renforcent la proximité, la prévention et l’assistance administrative dans la ville de Yaoundé.",
      published_at: "2026-04-05",
    },
    {
      id: 2,
      title: "Modernisation du centre de production des passeports",
      category: "Passeport",
      summary:
        "Optimisation du flux de traitement et amélioration des délais de livraison.",
      content:
        "La DGSN poursuit la digitalisation des procédures liées aux passeports biométriques.",
      published_at: "2026-04-03",
    },
    {
      id: 3,
      title: "Note d’information sur le retrait des CNI produites",
      category: "CNI",
      summary:
        "Les usagers sont invités à consulter régulièrement la liste des cartes prêtes au retrait.",
      content:
        "La consultation publique des CNI produites est disponible par centre et poste d’identification.",
      published_at: "2026-04-01",
    },
    {
      id: 4,
      title: "Communiqué sur les horaires des services centraux",
      category: "Service public",
      summary:
        "Les accueils administratifs restent ouverts du lundi au vendredi de 07h30 à 15h30.",
      content:
        "Les guichets DGSN accueillent les usagers selon les plages officielles publiées.",
      published_at: "2026-03-28",
    },
    {
      id: 5,
      title: "Rappel sur les pièces pour une demande de passeport",
      category: "Passeport",
      summary:
        "Liste actualisée des justificatifs de base pour les démarches en centre d’enrôlement.",
      content:
        "Préparez votre CNI, justificatifs, timbres et récépissés avant le rendez-vous d’enrôlement.",
      published_at: "2026-03-25",
    },
  ],
  services: [
    {
      id: 1,
      nom: "Titres identitaires",
      bureau: "Direction de la Police des Frontières",
      telephone: "+237 222 22 11 11",
      horaires: "07h30 - 15h30",
      description: "Enrôlement, suivi et remise des CNI biométriques.",
    },
    {
      id: 2,
      nom: "Passeports",
      bureau: "Centre national de production",
      telephone: "+237 222 22 22 22",
      horaires: "07h30 - 15h30",
      description: "Suivi et orientation sur les procédures de passeport.",
    },
    {
      id: 3,
      nom: "Courrier administratif",
      bureau: "Secrétariat central",
      telephone: "+237 222 22 33 33",
      horaires: "08h00 - 16h00",
      description: "Enregistrement et orientation des courriers.",
    },
    {
      id: 4,
      nom: "Assistance citoyenne",
      bureau: "Cellule accueil",
      telephone: "+237 222 22 44 44",
      horaires: "24h/24",
      description: "Réponse, orientation et accompagnement des usagers.",
    },
  ],
  contacts: [
    {
      id: 1,
      service_nom: "Standard DGSN",
      telephone: "+237 222 22 01 01",
      email: "contact@dgsn.cm",
      adresse: "Délégation Générale à la Sûreté Nationale, Yaoundé",
    },
    {
      id: 2,
      service_nom: "Centre passeports",
      telephone: "+237 222 22 45 67",
      email: "passeport@dgsn.cm",
      adresse: "Yaoundé Centre national de production",
    },
    {
      id: 3,
      service_nom: "Cellule CNI",
      telephone: "+237 222 22 89 10",
      email: "cni@dgsn.cm",
      adresse: "Centre national d’enrôlement des titres identitaires",
    },
  ],
  dossiersCourrier: [
    {
      numero_enregistrement: "DGSN-CM-2026-001",
      demandeur_nom: "MEBE Jean",
      service_traitement: "Secrétariat central",
      date_depot: "2026-04-02",
      statut: "En traitement",
      observations: "Transmission interne en cours.",
    },
    {
      numero_enregistrement: "DGSN-CM-2026-014",
      demandeur_nom: "ESSOMBA Marie",
      service_traitement: "Division juridique",
      date_depot: "2026-03-26",
      statut: "Livré",
      observations: "Courrier remis au service concerné.",
    },
  ],
  dossiersCni: [
    {
      numero_recepisse: "REC-CNI-2026-004",
      nom: "NGONO",
      type_document: "CNI",
      statut: "En production",
      centre_enrolement: "Yaoundé",
      date_estimee: "2026-04-15",
      poste_identification: "Commissariat Central n°1",
    },
    {
      numero_recepisse: "REC-PASS-2026-009",
      nom: "ABENA",
      type_document: "PASSEPORT",
      statut: "Livré",
      centre_enrolement: "Douala",
      date_estimee: "2026-04-08",
      poste_identification: "Centre régional Douala",
    },
  ],
  cniProduites: [
    {
      id: 1,
      numero_cni: "CMR-2026-000145",
      nom_complet: "NGONO Mireille",
      centre_enrolement: "Yaoundé",
      poste_identification: "Commissariat Central n°1",
      date_production: "2026-04-04",
      statut_retrait: "Disponible",
    },
    {
      id: 2,
      numero_cni: "CMR-2026-000233",
      nom_complet: "TCHOUA Paul",
      centre_enrolement: "Douala",
      poste_identification: "Commissariat Central n°2",
      date_production: "2026-04-02",
      statut_retrait: "Disponible",
    },
    {
      id: 3,
      numero_cni: "CMR-2026-000301",
      nom_complet: "OUSMANOU Hawa",
      centre_enrolement: "Garoua",
      poste_identification: "Commissariat Garoua 1",
      date_production: "2026-03-30",
      statut_retrait: "Retirée",
    },
  ],
};

document.addEventListener("DOMContentLoaded", () => {
  bindUI();
  initHeroSlider();
  loadPublicData();
  if (state.token) {
    toggleAdmin(true);
    loadDashboard();
  }
});

function bindUI() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.getElementById("navLinks").classList.remove("open");
    });
  });

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });

  window.addEventListener("scroll", setActiveNav);
  setActiveNav();

  document.getElementById("newsPrevBtn")?.addEventListener("click", () => {
    if (state.newsPage > 1) loadActualites(state.newsPage - 1);
  });

  document.getElementById("newsNextBtn")?.addEventListener("click", () => {
    if (state.newsPage < state.newsTotalPages)
      loadActualites(state.newsPage + 1);
  });

  document.getElementById("cniPrevBtn")?.addEventListener("click", () => {
    if (state.producedPage > 1) loadProduced(state.producedPage - 1);
  });

  document.getElementById("cniNextBtn")?.addEventListener("click", () => {
    if (state.producedPage < state.producedTotalPages)
      loadProduced(state.producedPage + 1);
  });

  document
    .getElementById("courrierForm")
    ?.addEventListener("submit", handleCourrierSearch);
  document
    .getElementById("cniForm")
    ?.addEventListener("submit", handleCniSearch);
  document
    .getElementById("cniFilterForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      loadProduced(1);
    });
  document
    .getElementById("chatForm")
    ?.addEventListener("submit", handleChatSubmit);
  document.getElementById("loginForm")?.addEventListener("submit", handleLogin);
  document.getElementById("logoutBtn")?.addEventListener("click", logout);
  document.getElementById("newsForm")?.addEventListener("submit", saveNews);
  document
    .getElementById("serviceForm")
    ?.addEventListener("submit", saveService);
  document
    .getElementById("contactForm")
    ?.addEventListener("submit", saveContact);
  document
    .getElementById("dossierAdminForm")
    ?.addEventListener("submit", saveDossier);
  document
    .getElementById("producedForm")
    ?.addEventListener("submit", saveProduced);
  document.getElementById("speakQuestionBtn")?.addEventListener("click", () => {
    const value = document.getElementById("chatInput").value.trim();
    if (value) speak(value);
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("chatInput").value = chip.textContent.trim();
      document.getElementById("chatInput").focus();
    });
  });

  document
    .getElementById("chatMessages")
    ?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-speak]");
      if (btn) speak(btn.dataset.speak || "");
    });

  document.querySelector(".dashboard")?.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;

    const { action, type, id } = actionButton.dataset;
    const itemId = Number(id);

    if (action === "edit") fillAdminForm(type, itemId);
    if (action === "delete") deleteAdminItem(type, itemId);
  });
}

function setActiveNav() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-link");
  const current = [...sections].find((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= 140 && rect.bottom >= 140;
  });

  links.forEach((link) => link.classList.remove("active"));
  if (current) {
    const active = document.querySelector(`.nav-link[href="#${current.id}"]`);
    active?.classList.add("active");
  }
}

function initHeroSlider() {
  const slides = document.querySelectorAll(".hero-slide");
  if (!slides.length) return;
  let index = 0;

  setInterval(() => {
    slides[index].classList.remove("active");
    index = (index + 1) % slides.length;
    slides[index].classList.add("active");
  }, 5000);
}

async function loadPublicData() {
  await Promise.all([
    loadActualites(1),
    loadServices(),
    loadContacts(),
    loadProduced(1),
  ]);
}

async function loadActualites(page = 1) {
  state.newsPage = page;
  try {
    const data = await api(`/actualites?page=${page}&limit=4`, {
      silent: true,
    });
    state.newsTotalPages = data.totalPages || 1;
    renderActualites(data.items || []);
  } catch (error) {
    notifyDemoMode();
    const items = paginate(demoData.actualites, page, 4);
    state.newsTotalPages = Math.max(
      1,
      Math.ceil(demoData.actualites.length / 4),
    );
    renderActualites(items);
  }
  updateNewsPagination();
}

async function loadServices() {
  try {
    const items = await api("/services", { silent: true });
    renderServices(items || []);
  } catch (error) {
    notifyDemoMode();
    renderServices(demoData.services);
  }
}

async function loadContacts() {
  try {
    const items = await api("/contacts", { silent: true });
    renderContacts(items || []);
  } catch (error) {
    notifyDemoMode();
    renderContacts(demoData.contacts);
  }
}

async function loadProduced(page = 1) {
  state.producedPage = page;
  const centre = document.getElementById("centreFilter")?.value.trim() || "";
  const poste = document.getElementById("posteFilter")?.value.trim() || "";

  try {
    const data = await api(
      `/cni-produites?page=${page}&limit=6&centre=${encodeURIComponent(centre)}&poste=${encodeURIComponent(poste)}`,
      { silent: true },
    );
    state.producedTotalPages = data.totalPages || 1;
    renderProduced(data.items || []);
  } catch (error) {
    notifyDemoMode();
    let filtered = [...demoData.cniProduites];
    if (centre)
      filtered = filtered.filter((item) =>
        item.centre_enrolement.toLowerCase().includes(centre.toLowerCase()),
      );
    if (poste)
      filtered = filtered.filter((item) =>
        item.poste_identification.toLowerCase().includes(poste.toLowerCase()),
      );
    state.producedTotalPages = Math.max(1, Math.ceil(filtered.length / 6));
    renderProduced(paginate(filtered, page, 6));
  }
  updateProducedPagination();
}

function renderActualites(items) {
  const container = document.getElementById("actualitesList");
  container.innerHTML = items.length
    ? items
        .map(
          (item) => `
      <article class="news-card">
        <span class="badge ${statusClass("info")}">${escapeHtml(item.category || "Actualité")}</span>
        <h4>${escapeHtml(item.title || "")}</h4>
        <p>${escapeHtml(item.summary || "")}</p>
        <p class="small-text">📅 ${formatDate(item.published_at)}</p>
      </article>
    `,
        )
        .join("")
    : '<div class="panel-card">Aucune actualité disponible.</div>';
}

function renderServices(items) {
  const container = document.getElementById("servicesList");
  container.innerHTML = items.length
    ? items
        .map(
          (service) => `
      <article class="service-card">
        <h4>${escapeHtml(service.nom || service.name || "")}</h4>
        <p>${escapeHtml(service.description || "")}</p>
        <p class="meta">🏢 ${escapeHtml(service.bureau || "Direction concernée")}</p>
        <p class="meta">⏰ ${escapeHtml(service.horaires || "07h30 - 15h30")}</p>
        <p class="meta">☎️ ${escapeHtml(service.telephone || "")}</p>
      </article>
    `,
        )
        .join("")
    : '<div class="panel-card">Aucun service disponible.</div>';
}

function renderContacts(items) {
  const container = document.getElementById("contactsList");
  container.innerHTML = items.length
    ? items
        .map(
          (contact) => `
      <article class="contact-item">
        <strong>${escapeHtml(contact.service_nom || "")}</strong>
        <p>☎️ ${escapeHtml(contact.telephone || "")}</p>
        <p>✉️ ${escapeHtml(contact.email || "")}</p>
        <small>📍 ${escapeHtml(contact.adresse || "")}</small>
      </article>
    `,
        )
        .join("")
    : '<div class="panel-card">Aucun contact disponible.</div>';
}

function renderProduced(items) {
  const container = document.getElementById("producedList");
  container.innerHTML = items.length
    ? items
        .map(
          (item) => `
      <article class="produced-card">
        <h4>${escapeHtml(item.nom_complet || "")}</h4>
        <p><strong>CNI :</strong> ${escapeHtml(item.numero_cni || "")}</p>
        <p><strong>Centre :</strong> ${escapeHtml(item.centre_enrolement || "")}</p>
        <p><strong>Poste :</strong> ${escapeHtml(item.poste_identification || "")}</p>
        <p><strong>Date :</strong> ${formatDate(item.date_production)}</p>
        <span class="badge ${statusClass(item.statut_retrait)}">${escapeHtml(item.statut_retrait || "Disponible")}</span>
      </article>
    `,
        )
        .join("")
    : '<div class="panel-card">Aucune CNI produite ne correspond à ce filtre.</div>';
}

async function handleCourrierSearch(event) {
  event.preventDefault();
  const ref = document.getElementById("courrierRef").value.trim();
  const container = document.getElementById("courrierResult");

  try {
    const data = await api("/dossier-courrier", {
      method: "POST",
      body: JSON.stringify({ numero_enregistrement: ref }),
    });
    renderCourrierResult(container, data);
  } catch (error) {
    const fallback = demoData.dossiersCourrier.find(
      (item) => item.numero_enregistrement.toLowerCase() === ref.toLowerCase(),
    );
    if (fallback) {
      notifyDemoMode();
      renderCourrierResult(container, fallback);
    } else {
      container.innerHTML = `<p>Dossier introuvable pour la référence <strong>${escapeHtml(ref)}</strong>.</p>`;
    }
  }
}

async function handleCniSearch(event) {
  event.preventDefault();
  const ref = document.getElementById("cniRecepisse").value.trim();
  const nom = document.getElementById("cniNom").value.trim();
  const container = document.getElementById("cniResult");

  try {
    const data = await api("/dossier-cni", {
      method: "POST",
      body: JSON.stringify({ numero_recepisse: ref, nom }),
    });
    renderCniResult(container, data);
  } catch (error) {
    const fallback = demoData.dossiersCni.find(
      (item) =>
        item.numero_recepisse.toLowerCase() === ref.toLowerCase() &&
        item.nom.toLowerCase() === nom.toLowerCase(),
    );
    if (fallback) {
      notifyDemoMode();
      renderCniResult(container, fallback);
    } else {
      container.innerHTML = `<p>Aucun dossier CNI / passeport trouvé pour <strong>${escapeHtml(ref)}</strong>.</p>`;
    }
  }
}

function renderCourrierResult(container, data) {
  container.innerHTML = `
    <p><strong>Référence :</strong> ${escapeHtml(data.numero_enregistrement || "")}</p>
    <p><strong>Demandeur :</strong> ${escapeHtml(data.demandeur_nom || "Non renseigné")}</p>
    <p><strong>Service de traitement :</strong> ${escapeHtml(data.service_traitement || "")}</p>
    <p><strong>Date de dépôt :</strong> ${formatDate(data.date_depot)}</p>
    <p><span class="badge ${statusClass(data.statut)}">${escapeHtml(data.statut || "")}</span></p>
    <p><strong>Observation :</strong> ${escapeHtml(data.observations || "Aucune observation")}</p>
  `;
}

function renderCniResult(container, data) {
  container.innerHTML = `
    <p><strong>Document :</strong> ${escapeHtml(data.type_document || "CNI")}</p>
    <p><strong>Nom :</strong> ${escapeHtml(data.nom || "")}</p>
    <p><span class="badge ${statusClass(data.statut)}">${escapeHtml(data.statut || "")}</span></p>
    <p><strong>Centre d’enrôlement :</strong> ${escapeHtml(data.centre_enrolement || "")}</p>
    <p><strong>Poste d’identification :</strong> ${escapeHtml(data.poste_identification || "N/A")}</p>
    <p><strong>Date estimée :</strong> ${formatDate(data.date_estimee)}</p>
  `;
}

async function handleChatSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  if (!message) return;

  appendChatMessage("user", message);
  input.value = "";

  try {
    const data = await api("/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    appendChatMessage(
      "assistant",
      data.reply || "Je reste à votre disposition.",
    );
  } catch (error) {
    notifyDemoMode();
    appendChatMessage("assistant", localAssistantReply(message));
  }
}

function appendChatMessage(role, text) {
  const container = document.getElementById("chatMessages");
  const row = document.createElement("div");
  row.className = `chat-row ${role}`;
  row.innerHTML = `
    <div class="chat-bubble ${role === "user" ? "user-bubble" : "assistant-bubble"}">
      <p>${escapeHtml(text)}</p>
      <button class="icon-btn speak-bubble" type="button" data-speak="${escapeAttribute(text)}">🔊</button>
    </div>
  `;
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

function localAssistantReply(message) {
  const question = message.toLowerCase();

  if (
    question.includes("passeport") &&
    (question.includes("délai") || question.includes("delai"))
  ) {
    return "Le délai indicatif d’un passeport dépend du flux de production. En général, le dossier passe par les étapes : enrôlement, validation, production puis mise à disposition.";
  }
  if (question.includes("cni")) {
    return "Pour suivre une CNI, utilisez votre numéro de récépissé et votre nom dans la section Suivi CNI & Passeport. Les statuts possibles sont : En traitement, En production, Livré ou Rejeté.";
  }
  if (question.includes("service") || question.includes("contact")) {
    return "Les services DGSN et les contacts utiles sont listés dans la section Espace citoyen. Les informations peuvent être mises à jour en temps réel par un administrateur.";
  }
  if (question.includes("courrier")) {
    return "Pour le suivi d’un courrier administratif, saisissez le numéro d’enregistrement. Vous obtiendrez le service de traitement, la date de dépôt et le statut.";
  }
  return "Je peux vous renseigner sur les procédures CNI, passeport, délais officiels, services DGSN et le suivi des dossiers.";
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  try {
    const data = await api("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    state.token = data.token;
    localStorage.setItem("dgsnToken", state.token);
    toggleAdmin(true);
    showToast("Connexion administrateur réussie.", "success");
    loadDashboard();
  } catch (error) {
    if (email === "admin@dgsn.cm" && password === "admin123") {
      state.token = "demo-token";
      localStorage.setItem("dgsnToken", state.token);
      toggleAdmin(true);
      notifyDemoMode();
      showToast("Connexion en mode démonstration activée.", "warning");
      loadDashboard();
      return;
    }
    showToast(error.message || "Connexion refusée.", "error");
  }
}

function logout() {
  state.token = "";
  localStorage.removeItem("dgsnToken");
  toggleAdmin(false);
  showToast("Session administrateur fermée.", "success");
}

function toggleAdmin(isLoggedIn) {
  document
    .getElementById("adminLoginCard")
    .classList.toggle("hidden", isLoggedIn);
  document.getElementById("dashboard").classList.toggle("hidden", !isLoggedIn);
}

async function loadDashboard() {
  await Promise.all([
    loadStats(),
    loadAdminActualites(),
    loadAdminServices(),
    loadAdminContacts(),
    loadAdminProduced(),
  ]);
}

async function loadStats() {
  try {
    const stats = await api("/dashboard/stats", {
      headers: authHeaders(),
      silent: true,
    });
    document.getElementById("statActualites").textContent =
      stats.actualites || 0;
    document.getElementById("statServices").textContent = stats.services || 0;
    document.getElementById("statContacts").textContent = stats.contacts || 0;
    document.getElementById("statDossiers").textContent =
      (stats.dossiers_courrier || 0) + (stats.dossiers_cni || 0);
  } catch (error) {
    notifyDemoMode();
    document.getElementById("statActualites").textContent =
      demoData.actualites.length;
    document.getElementById("statServices").textContent =
      demoData.services.length;
    document.getElementById("statContacts").textContent =
      demoData.contacts.length;
    document.getElementById("statDossiers").textContent =
      demoData.dossiersCourrier.length + demoData.dossiersCni.length;
  }
}

async function loadAdminActualites() {
  try {
    const data = await api("/actualites?page=1&limit=20", {
      headers: authHeaders(),
      silent: true,
    });
    state.adminActualites = data.items || [];
  } catch (error) {
    notifyDemoMode();
    state.adminActualites = [...demoData.actualites];
  }
  renderAdminList(
    "adminActualitesList",
    state.adminActualites,
    "news",
    (item) =>
      `${escapeHtml(item.title)} <span class="small-text">• ${formatDate(item.published_at)}</span>`,
  );
}

async function loadAdminServices() {
  try {
    state.adminServices =
      (await api("/services", { headers: authHeaders(), silent: true })) || [];
  } catch (error) {
    notifyDemoMode();
    state.adminServices = [...demoData.services];
  }
  renderAdminList(
    "adminServicesList",
    state.adminServices,
    "service",
    (item) =>
      `${escapeHtml(item.nom)} <span class="small-text">• ${escapeHtml(item.bureau || "")}</span>`,
  );
}

async function loadAdminContacts() {
  try {
    state.adminContacts =
      (await api("/contacts", { headers: authHeaders(), silent: true })) || [];
  } catch (error) {
    notifyDemoMode();
    state.adminContacts = [...demoData.contacts];
  }
  renderAdminList(
    "adminContactsList",
    state.adminContacts,
    "contact",
    (item) =>
      `${escapeHtml(item.service_nom)} <span class="small-text">• ${escapeHtml(item.telephone || "")}</span>`,
  );
}

async function loadAdminProduced() {
  try {
    const data = await api("/cni-produites?page=1&limit=20", {
      headers: authHeaders(),
      silent: true,
    });
    state.adminProduced = data.items || [];
  } catch (error) {
    notifyDemoMode();
    state.adminProduced = [...demoData.cniProduites];
  }
  renderAdminList(
    "adminProducedList",
    state.adminProduced,
    "produced",
    (item) =>
      `${escapeHtml(item.nom_complet)} <span class="small-text">• ${escapeHtml(item.numero_cni || "")}</span>`,
  );
}

function renderAdminList(containerId, items, type, formatter) {
  const container = document.getElementById(containerId);
  container.innerHTML = items.length
    ? items
        .map(
          (item) => `
    <div class="admin-item">
      <h4>${formatter(item)}</h4>
      <div class="list-actions">
        <button class="edit-btn" type="button" data-action="edit" data-type="${type}" data-id="${item.id}">Modifier</button>
        <button class="delete-btn" type="button" data-action="delete" data-type="${type}" data-id="${item.id}">Supprimer</button>
      </div>
    </div>
  `,
        )
        .join("")
    : '<div class="admin-item">Aucune donnée à afficher.</div>';
}

function fillAdminForm(type, id) {
  if (type === "news") {
    const item = state.adminActualites.find((entry) => Number(entry.id) === id);
    if (!item) return;
    document.getElementById("newsId").value = item.id;
    document.getElementById("newsTitle").value = item.title || "";
    document.getElementById("newsCategory").value = item.category || "";
    document.getElementById("newsSummary").value = item.summary || "";
    document.getElementById("newsContent").value = item.content || "";
  }

  if (type === "service") {
    const item = state.adminServices.find((entry) => Number(entry.id) === id);
    if (!item) return;
    document.getElementById("serviceId").value = item.id;
    document.getElementById("serviceName").value = item.nom || "";
    document.getElementById("serviceBureau").value = item.bureau || "";
    document.getElementById("servicePhone").value = item.telephone || "";
    document.getElementById("serviceHours").value = item.horaires || "";
    document.getElementById("serviceDescription").value =
      item.description || "";
  }

  if (type === "contact") {
    const item = state.adminContacts.find((entry) => Number(entry.id) === id);
    if (!item) return;
    document.getElementById("contactId").value = item.id;
    document.getElementById("contactServiceName").value =
      item.service_nom || "";
    document.getElementById("contactPhone").value = item.telephone || "";
    document.getElementById("contactEmail").value = item.email || "";
    document.getElementById("contactAddress").value = item.adresse || "";
  }

  if (type === "produced") {
    const item = state.adminProduced.find((entry) => Number(entry.id) === id);
    if (!item) return;
    document.getElementById("producedId").value = item.id;
    document.getElementById("cniNumber").value = item.numero_cni || "";
    document.getElementById("fullName").value = item.nom_complet || "";
    document.getElementById("producedCentre").value =
      item.centre_enrolement || "";
    document.getElementById("producedPoste").value =
      item.poste_identification || "";
    document.getElementById("productionDate").value =
      item.date_production || "";
    document.getElementById("retrievalStatus").value =
      item.statut_retrait || "Disponible";
  }

  showToast("Formulaire prérempli pour modification.", "success");
}

async function deleteAdminItem(type, id) {
  if (!confirm("Confirmer la suppression de cet élément ?")) return;

  const routeMap = {
    news: `/actualites/${id}`,
    service: `/services/${id}`,
    contact: `/contacts/${id}`,
    produced: `/admin/cni-produites/${id}`,
  };

  try {
    await api(routeMap[type], {
      method: "DELETE",
      headers: authHeaders(),
    });
    showToast("Élément supprimé.", "success");
    await loadDashboard();
    await loadPublicData();
  } catch (error) {
    showToast(error.message || "Suppression impossible.", "error");
  }
}

async function saveNews(event) {
  event.preventDefault();
  const id = document.getElementById("newsId").value;
  const payload = {
    title: document.getElementById("newsTitle").value.trim(),
    category: document.getElementById("newsCategory").value.trim(),
    summary: document.getElementById("newsSummary").value.trim(),
    content: document.getElementById("newsContent").value.trim(),
  };

  await saveEntity({
    id,
    path: "/actualites",
    payload,
    formId: "newsForm",
    idField: "newsId",
    successMessage: "Actualité enregistrée.",
  });
}

async function saveService(event) {
  event.preventDefault();
  const id = document.getElementById("serviceId").value;
  const payload = {
    nom: document.getElementById("serviceName").value.trim(),
    bureau: document.getElementById("serviceBureau").value.trim(),
    telephone: document.getElementById("servicePhone").value.trim(),
    horaires: document.getElementById("serviceHours").value.trim(),
    description: document.getElementById("serviceDescription").value.trim(),
  };

  await saveEntity({
    id,
    path: "/services",
    payload,
    formId: "serviceForm",
    idField: "serviceId",
    successMessage: "Service enregistré.",
  });
}

async function saveContact(event) {
  event.preventDefault();
  const id = document.getElementById("contactId").value;
  const payload = {
    service_nom: document.getElementById("contactServiceName").value.trim(),
    telephone: document.getElementById("contactPhone").value.trim(),
    email: document.getElementById("contactEmail").value.trim(),
    adresse: document.getElementById("contactAddress").value.trim(),
  };

  await saveEntity({
    id,
    path: "/contacts",
    payload,
    formId: "contactForm",
    idField: "contactId",
    successMessage: "Contact enregistré.",
  });
}

async function saveDossier(event) {
  event.preventDefault();
  const kind = document.getElementById("dossierKind").value;
  const basePayload = {
    statut: document.getElementById("statusValue").value,
    observations: document.getElementById("notesValue").value.trim(),
  };

  const payload =
    kind === "courrier"
      ? {
          ...basePayload,
          numero_enregistrement: document
            .getElementById("referenceNumber")
            .value.trim(),
          demandeur_nom: document.getElementById("citizenName").value.trim(),
          service_traitement: document
            .getElementById("serviceProcessing")
            .value.trim(),
          date_depot:
            document.getElementById("dateValue").value ||
            new Date().toISOString().slice(0, 10),
        }
      : {
          ...basePayload,
          numero_recepisse: document
            .getElementById("referenceNumber")
            .value.trim(),
          nom: document.getElementById("citizenName").value.trim(),
          centre_enrolement: document
            .getElementById("enrolmentCentre")
            .value.trim(),
          poste_identification: document
            .getElementById("identificationPost")
            .value.trim(),
          date_enrolement:
            document.getElementById("dateValue").value ||
            new Date().toISOString().slice(0, 10),
          date_estimee:
            document.getElementById("estimatedDate").value ||
            new Date().toISOString().slice(0, 10),
          type_document: "CNI",
        };

  try {
    await api(
      kind === "courrier" ? "/admin/dossiers/courrier" : "/admin/dossiers/cni",
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      },
    );
    document.getElementById("dossierAdminForm").reset();
    showToast("Dossier ajouté / mis à jour.", "success");
    await loadStats();
  } catch (error) {
    showToast(error.message || "Impossible d’enregistrer le dossier.", "error");
  }
}

async function saveProduced(event) {
  event.preventDefault();
  const id = document.getElementById("producedId").value;
  const payload = {
    id: id || undefined,
    numero_cni: document.getElementById("cniNumber").value.trim(),
    nom_complet: document.getElementById("fullName").value.trim(),
    centre_enrolement: document.getElementById("producedCentre").value.trim(),
    poste_identification: document.getElementById("producedPoste").value.trim(),
    date_production: document.getElementById("productionDate").value,
    statut_retrait: document.getElementById("retrievalStatus").value,
  };

  try {
    await api("/admin/cni-produites", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    document.getElementById("producedForm").reset();
    document.getElementById("producedId").value = "";
    showToast("CNI produite enregistrée.", "success");
    await loadProduced(1);
    await loadAdminProduced();
  } catch (error) {
    showToast(error.message || "Enregistrement impossible.", "error");
  }
}

async function saveEntity({
  id,
  path,
  payload,
  formId,
  idField,
  successMessage,
}) {
  try {
    await api(id ? `${path}/${id}` : path, {
      method: id ? "PUT" : "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    document.getElementById(formId).reset();
    document.getElementById(idField).value = "";
    showToast(successMessage, "success");
    await loadDashboard();
    await loadPublicData();
  } catch (error) {
    showToast(error.message || "Opération impossible.", "error");
  }
}

function authHeaders() {
  return state.token ? { Authorization: `Bearer ${state.token}` } : {};
}

async function api(path, options = {}) {
  const { silent = false, headers = {}, ...rest } = options;
  showLoader(true);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      ...rest,
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : {};

    if (!response.ok) {
      throw new Error(
        data.error || "Erreur lors de la communication avec le serveur.",
      );
    }

    return data;
  } catch (error) {
    if (!silent) console.warn(error.message);
    throw error;
  } finally {
    showLoader(false);
  }
}

function showLoader(show) {
  const loader = document.getElementById("appLoader");
  state.loaderCount += show ? 1 : -1;
  state.loaderCount = Math.max(0, state.loaderCount);
  loader.classList.toggle("hidden", state.loaderCount === 0);
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function notifyDemoMode() {
  if (state.demoNoticeShown) return;
  state.demoNoticeShown = true;
  showToast(
    "Backend indisponible : affichage temporaire des données de démonstration.",
    "warning",
  );
}

function paginate(items, page, limit) {
  const start = (page - 1) * limit;
  return items.slice(start, start + limit);
}

function updateNewsPagination() {
  document.getElementById("newsPageInfo").textContent =
    `Page ${state.newsPage} / ${state.newsTotalPages}`;
}

function updateProducedPagination() {
  document.getElementById("cniPageInfo").textContent =
    `Page ${state.producedPage} / ${state.producedTotalPages}`;
}

function formatDate(value) {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR");
}

function statusClass(status) {
  const value = (status || "").toString().toLowerCase();
  if (value.includes("liv") || value.includes("retir")) return "done";
  if (value.includes("prod")) return "production";
  if (value.includes("rejet")) return "rejected";
  if (value === "info") return "processing";
  return "processing";
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value = "") {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    showToast(
      "La synthèse vocale n’est pas supportée par ce navigateur.",
      "warning",
    );
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  utterance.rate = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
