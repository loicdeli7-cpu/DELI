/*
  Dépendances à installer :
  npm install express cors mysql2 jsonwebtoken bcryptjs
  Lancement : node server.js
*/

const path = require("path");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "dgsn-cm-secret-key-change-me";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "dgsn_assistant",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool = null;
let dbAvailable = false;

const demoStore = {
  actualites: [
    {
      id: 1,
      title: "Campagne spéciale de proximité à Yaoundé",
      category: "Sécurité",
      summary:
        "Renforcement de l’accueil citoyen et des opérations de sensibilisation.",
      content:
        "La DGSN poursuit les actions de proximité et de sécurité administrative.",
      published_at: "2026-04-05",
      created_by: 1,
    },
    {
      id: 2,
      title: "Modernisation du centre de production des passeports",
      category: "Passeport",
      summary: "Amélioration des délais de traitement.",
      content:
        "Une nouvelle organisation des flux de production a été mise en place.",
      published_at: "2026-04-03",
      created_by: 1,
    },
    {
      id: 3,
      title: "Note d’information sur les CNI produites",
      category: "CNI",
      summary: "Les usagers sont invités à consulter la liste mise à jour.",
      content:
        "La consultation publique des cartes produites est disponible en ligne.",
      published_at: "2026-04-01",
      created_by: 1,
    },
  ],
  services: [
    {
      id: 1,
      nom: "Titres identitaires",
      description: "Enrôlement, suivi et remise des CNI biométriques.",
      bureau: "Direction des titres identitaires",
      horaires: "07h30 - 15h30",
      telephone: "+237 222 22 11 11",
    },
    {
      id: 2,
      nom: "Passeports",
      description: "Orientation, suivi et retrait des passeports.",
      bureau: "Centre national de production",
      horaires: "07h30 - 15h30",
      telephone: "+237 222 22 22 22",
    },
    {
      id: 3,
      nom: "Courrier administratif",
      description: "Enregistrement et orientation des courriers.",
      bureau: "Secrétariat central",
      horaires: "08h00 - 16h00",
      telephone: "+237 222 22 33 33",
    },
  ],
  contacts: [
    {
      id: 1,
      service_nom: "Standard DGSN",
      telephone: "+237 222 22 01 01",
      email: "contact@dgsn.cm",
      adresse: "Yaoundé - siège DGSN",
      permanence: "24h/24",
    },
    {
      id: 2,
      service_nom: "Centre passeports",
      telephone: "+237 222 22 45 67",
      email: "passeport@dgsn.cm",
      adresse: "Yaoundé - centre national",
      permanence: "Jours ouvrables",
    },
  ],
  dossiers_courrier: [
    {
      id: 1,
      numero_enregistrement: "DGSN-CM-2026-001",
      demandeur_nom: "MEBE Jean",
      service_traitement: "Secrétariat central",
      date_depot: "2026-04-02",
      statut: "En traitement",
      observations: "Transmission en cours.",
    },
    {
      id: 2,
      numero_enregistrement: "DGSN-CM-2026-014",
      demandeur_nom: "ESSOMBA Marie",
      service_traitement: "Division juridique",
      date_depot: "2026-03-26",
      statut: "Livré",
      observations: "Dossier clôturé.",
    },
  ],
  dossiers_cni_passport: [
    {
      id: 1,
      numero_recepisse: "REC-CNI-2026-004",
      nom: "NGONO",
      prenom: "Mireille",
      type_document: "CNI",
      statut: "En production",
      centre_enrolement: "Yaoundé",
      date_enrolement: "2026-03-28",
      date_estimee: "2026-04-15",
      poste_identification: "Commissariat Central n°1",
      observations: "Contrôle validé.",
    },
    {
      id: 2,
      numero_recepisse: "REC-PASS-2026-009",
      nom: "ABENA",
      prenom: "Paul",
      type_document: "PASSEPORT",
      statut: "Livré",
      centre_enrolement: "Douala",
      date_enrolement: "2026-03-20",
      date_estimee: "2026-04-08",
      poste_identification: "Centre régional Douala",
      observations: "Document prêt.",
    },
  ],
  cni_produites: [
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
  ],
};

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function sanitize(value) {
  return String(value ?? "").trim();
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => !sanitize(body[field]));
  if (missing.length) {
    const error = new Error(`Champs requis manquants : ${missing.join(", ")}`);
    error.status = 400;
    throw error;
  }
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Authentification requise." });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalide ou expiré." });
  }
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role || "ADMIN" },
    JWT_SECRET,
    { expiresIn: "8h" },
  );
}

async function connectDatabase() {
  try {
    pool = await mysql.createPool(dbConfig);
    await pool.query("SELECT 1");
    dbAvailable = true;
    console.log("✅ Connexion MySQL établie.");
    await ensureAdminUser();
  } catch (error) {
    dbAvailable = false;
    console.warn("⚠️ MySQL indisponible, passage en mode démonstration.");
    console.warn(error.message);
  }
}

async function query(sql, params = []) {
  if (!dbAvailable || !pool) {
    throw new Error("Base de données indisponible.");
  }
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function ensureAdminUser() {
  if (!dbAvailable) return;

  try {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), password_hash = VALUES(password_hash), role = VALUES(role)`,
      ["Administrateur DGSN", "admin@dgsn.cm", passwordHash, "SUPER_ADMIN"],
    );
  } catch (error) {
    console.warn(
      "⚠️ Importez d’abord database.sql pour créer les tables MySQL.",
    );
  }
}

function assistantReply(message) {
  const text = sanitize(message).toLowerCase();

  if (
    text.includes("passeport") &&
    (text.includes("délai") || text.includes("delai"))
  ) {
    return "Les délais de passeport varient selon la charge du centre, mais le suivi passe généralement par les étapes : enrôlement, validation, production et mise à disposition.";
  }
  if (text.includes("cni")) {
    return "Pour le suivi CNI, munissez-vous du numéro de récépissé et du nom déclaré à l’enrôlement. Les statuts possibles sont : En traitement, En production, Livré ou Rejeté.";
  }
  if (text.includes("courrier")) {
    return "Le suivi de courrier administratif se fait avec le numéro d’enregistrement. Le système affiche le service de traitement, la date de dépôt et le statut du dossier.";
  }
  if (text.includes("service") || text.includes("contact")) {
    return "Les services DGSN accessibles publiquement incluent les titres identitaires, les passeports, le suivi du courrier et l’assistance citoyenne. Les contacts sont mis à jour par l’administrateur.";
  }
  return "Je peux vous renseigner sur les procédures CNI, les passeports, les délais officiels, les services DGSN et le suivi des dossiers.";
}

function paginateArray(items, page, limit) {
  const offset = (page - 1) * limit;
  return items.slice(offset, offset + limit);
}

app.post(
  "/api/login",
  asyncHandler(async (req, res) => {
    const email = sanitize(req.body.email).toLowerCase();
    const password = sanitize(req.body.password);
    requireFields({ email, password }, ["email", "password"]);

    if (dbAvailable) {
      const users = await query(
        "SELECT id, full_name, email, password_hash, role FROM users WHERE email = ? LIMIT 1",
        [email],
      );
      const user = users[0];

      if (!user) {
        return res.status(401).json({ error: "Utilisateur introuvable." });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: "Mot de passe incorrect." });
      }

      return res.json({
        token: createToken(user),
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
        },
      });
    }

    if (email === "admin@dgsn.cm" && password === "admin123") {
      return res.json({
        token: createToken({ id: 1, email, role: "SUPER_ADMIN" }),
        user: {
          id: 1,
          full_name: "Administrateur DGSN",
          email,
          role: "SUPER_ADMIN",
        },
      });
    }

    return res.status(401).json({ error: "Identifiants invalides." });
  }),
);

app.get(
  "/api/actualites",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(20, Math.max(1, Number(req.query.limit || 4)));

    if (dbAvailable) {
      const offset = (page - 1) * limit;
      const items = await query(
        `SELECT id, title, summary, content, category, published_at, created_by
       FROM actualites
       ORDER BY published_at DESC, id DESC
       LIMIT ? OFFSET ?`,
        [limit, offset],
      );
      const countRows = await query("SELECT COUNT(*) AS total FROM actualites");
      const total = countRows[0]?.total || 0;
      return res.json({
        items,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        total,
      });
    }

    const items = paginateArray(
      [...demoStore.actualites].sort(
        (a, b) => new Date(b.published_at) - new Date(a.published_at),
      ),
      page,
      limit,
    );
    const total = demoStore.actualites.length;
    return res.json({
      items,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      total,
    });
  }),
);

app.post(
  "/api/actualites",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["title", "summary", "content", "category"]);
    const payload = {
      title: sanitize(req.body.title),
      summary: sanitize(req.body.summary),
      content: sanitize(req.body.content),
      category: sanitize(req.body.category),
    };

    if (dbAvailable) {
      const result = await query(
        `INSERT INTO actualites (title, summary, content, category, published_at, created_by)
       VALUES (?, ?, ?, ?, NOW(), ?)`,
        [
          payload.title,
          payload.summary,
          payload.content,
          payload.category,
          req.user.id,
        ],
      );
      return res.status(201).json({ id: result.insertId, ...payload });
    }

    const item = {
      id: Date.now(),
      ...payload,
      published_at: new Date().toISOString().slice(0, 10),
      created_by: 1,
    };
    demoStore.actualites.unshift(item);
    return res.status(201).json(item);
  }),
);

app.put(
  "/api/actualites/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["title", "summary", "content", "category"]);
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query(
        "UPDATE actualites SET title = ?, summary = ?, content = ?, category = ? WHERE id = ?",
        [
          sanitize(req.body.title),
          sanitize(req.body.summary),
          sanitize(req.body.content),
          sanitize(req.body.category),
          id,
        ],
      );
      return res.json({ message: "Actualité mise à jour." });
    }

    const index = demoStore.actualites.findIndex((item) => item.id === id);
    if (index >= 0)
      demoStore.actualites[index] = {
        ...demoStore.actualites[index],
        ...req.body,
      };
    res.json({ message: "Actualité mise à jour." });
  }),
);

app.delete(
  "/api/actualites/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query("DELETE FROM actualites WHERE id = ?", [id]);
    } else {
      demoStore.actualites = demoStore.actualites.filter(
        (item) => item.id !== id,
      );
    }

    res.json({ message: "Actualité supprimée." });
  }),
);

app.get(
  "/api/services",
  asyncHandler(async (_req, res) => {
    if (dbAvailable) {
      const items = await query(
        "SELECT id, nom, description, bureau, horaires, telephone FROM services ORDER BY id DESC",
      );
      return res.json(items);
    }
    return res.json(demoStore.services);
  }),
);

app.post(
  "/api/services",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, [
      "nom",
      "description",
      "bureau",
      "horaires",
      "telephone",
    ]);

    if (dbAvailable) {
      const result = await query(
        `INSERT INTO services (nom, description, bureau, horaires, telephone)
       VALUES (?, ?, ?, ?, ?)`,
        [
          sanitize(req.body.nom),
          sanitize(req.body.description),
          sanitize(req.body.bureau),
          sanitize(req.body.horaires),
          sanitize(req.body.telephone),
        ],
      );
      return res.status(201).json({ id: result.insertId });
    }

    demoStore.services.unshift({ id: Date.now(), ...req.body });
    res.status(201).json({ message: "Service ajouté." });
  }),
);

app.put(
  "/api/services/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, [
      "nom",
      "description",
      "bureau",
      "horaires",
      "telephone",
    ]);
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query(
        "UPDATE services SET nom = ?, description = ?, bureau = ?, horaires = ?, telephone = ? WHERE id = ?",
        [
          sanitize(req.body.nom),
          sanitize(req.body.description),
          sanitize(req.body.bureau),
          sanitize(req.body.horaires),
          sanitize(req.body.telephone),
          id,
        ],
      );
    } else {
      const index = demoStore.services.findIndex((item) => item.id === id);
      if (index >= 0)
        demoStore.services[index] = {
          ...demoStore.services[index],
          ...req.body,
        };
    }

    res.json({ message: "Service mis à jour." });
  }),
);

app.delete(
  "/api/services/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query("DELETE FROM services WHERE id = ?", [id]);
    } else {
      demoStore.services = demoStore.services.filter((item) => item.id !== id);
    }

    res.json({ message: "Service supprimé." });
  }),
);

app.get(
  "/api/contacts",
  asyncHandler(async (_req, res) => {
    if (dbAvailable) {
      const items = await query(
        "SELECT id, service_nom, telephone, email, adresse, permanence FROM contacts ORDER BY id DESC",
      );
      return res.json(items);
    }
    return res.json(demoStore.contacts);
  }),
);

app.post(
  "/api/contacts",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["service_nom", "telephone", "email", "adresse"]);

    if (dbAvailable) {
      const result = await query(
        `INSERT INTO contacts (service_nom, telephone, email, adresse, permanence)
       VALUES (?, ?, ?, ?, ?)`,
        [
          sanitize(req.body.service_nom),
          sanitize(req.body.telephone),
          sanitize(req.body.email),
          sanitize(req.body.adresse),
          sanitize(req.body.permanence || "Jours ouvrables"),
        ],
      );
      return res.status(201).json({ id: result.insertId });
    }

    demoStore.contacts.unshift({
      id: Date.now(),
      ...req.body,
      permanence: req.body.permanence || "Jours ouvrables",
    });
    res.status(201).json({ message: "Contact ajouté." });
  }),
);

app.put(
  "/api/contacts/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["service_nom", "telephone", "email", "adresse"]);
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query(
        "UPDATE contacts SET service_nom = ?, telephone = ?, email = ?, adresse = ?, permanence = ? WHERE id = ?",
        [
          sanitize(req.body.service_nom),
          sanitize(req.body.telephone),
          sanitize(req.body.email),
          sanitize(req.body.adresse),
          sanitize(req.body.permanence || "Jours ouvrables"),
          id,
        ],
      );
    } else {
      const index = demoStore.contacts.findIndex((item) => item.id === id);
      if (index >= 0)
        demoStore.contacts[index] = {
          ...demoStore.contacts[index],
          ...req.body,
        };
    }

    res.json({ message: "Contact mis à jour." });
  }),
);

app.delete(
  "/api/contacts/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query("DELETE FROM contacts WHERE id = ?", [id]);
    } else {
      demoStore.contacts = demoStore.contacts.filter((item) => item.id !== id);
    }

    res.json({ message: "Contact supprimé." });
  }),
);

app.post(
  "/api/dossier-courrier",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["numero_enregistrement"]);
    const numero = sanitize(req.body.numero_enregistrement);

    if (dbAvailable) {
      const rows = await query(
        `SELECT numero_enregistrement, demandeur_nom, service_traitement, date_depot, statut, observations
       FROM dossiers_courrier
       WHERE numero_enregistrement = ?
       LIMIT 1`,
        [numero],
      );
      if (!rows.length)
        return res.status(404).json({ error: "Dossier courrier introuvable." });
      return res.json(rows[0]);
    }

    const found = demoStore.dossiers_courrier.find(
      (item) => item.numero_enregistrement === numero,
    );
    if (!found)
      return res.status(404).json({ error: "Dossier courrier introuvable." });
    return res.json(found);
  }),
);

app.post(
  "/api/dossier-cni",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["numero_recepisse", "nom"]);
    const numero = sanitize(req.body.numero_recepisse);
    const nom = sanitize(req.body.nom).toLowerCase();

    if (dbAvailable) {
      const rows = await query(
        `SELECT numero_recepisse, nom, prenom, type_document, statut, centre_enrolement, date_estimee, poste_identification, observations
       FROM dossiers_cni_passport
       WHERE numero_recepisse = ? AND LOWER(nom) = ?
       LIMIT 1`,
        [numero, nom],
      );
      if (!rows.length)
        return res
          .status(404)
          .json({ error: "Dossier CNI / passeport introuvable." });
      return res.json(rows[0]);
    }

    const found = demoStore.dossiers_cni_passport.find(
      (item) =>
        item.numero_recepisse === numero && item.nom.toLowerCase() === nom,
    );
    if (!found)
      return res
        .status(404)
        .json({ error: "Dossier CNI / passeport introuvable." });
    return res.json(found);
  }),
);

app.get(
  "/api/cni-produites",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(20, Math.max(1, Number(req.query.limit || 6)));
    const centre = sanitize(req.query.centre).toLowerCase();
    const poste = sanitize(req.query.poste).toLowerCase();

    if (dbAvailable) {
      let sql = `SELECT id, numero_cni, nom_complet, centre_enrolement, poste_identification, date_production, statut_retrait
               FROM cni_produites WHERE 1 = 1`;
      let countSql = "SELECT COUNT(*) AS total FROM cni_produites WHERE 1 = 1";
      const params = [];
      const countParams = [];

      if (centre) {
        sql += " AND LOWER(centre_enrolement) LIKE ?";
        countSql += " AND LOWER(centre_enrolement) LIKE ?";
        params.push(`%${centre}%`);
        countParams.push(`%${centre}%`);
      }
      if (poste) {
        sql += " AND LOWER(poste_identification) LIKE ?";
        countSql += " AND LOWER(poste_identification) LIKE ?";
        params.push(`%${poste}%`);
        countParams.push(`%${poste}%`);
      }

      sql += " ORDER BY date_production DESC, id DESC LIMIT ? OFFSET ?";
      params.push(limit, (page - 1) * limit);

      const items = await query(sql, params);
      const countRows = await query(countSql, countParams);
      const total = countRows[0]?.total || 0;
      return res.json({
        items,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        total,
      });
    }

    let items = [...demoStore.cni_produites];
    if (centre)
      items = items.filter((item) =>
        item.centre_enrolement.toLowerCase().includes(centre),
      );
    if (poste)
      items = items.filter((item) =>
        item.poste_identification.toLowerCase().includes(poste),
      );
    const total = items.length;
    return res.json({
      items: paginateArray(items, page, limit),
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      total,
    });
  }),
);

app.post(
  "/api/admin/dossiers/courrier",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, [
      "numero_enregistrement",
      "demandeur_nom",
      "service_traitement",
      "date_depot",
      "statut",
    ]);
    const payload = {
      numero_enregistrement: sanitize(req.body.numero_enregistrement),
      demandeur_nom: sanitize(req.body.demandeur_nom),
      service_traitement: sanitize(req.body.service_traitement),
      date_depot: sanitize(req.body.date_depot),
      statut: sanitize(req.body.statut),
      observations: sanitize(req.body.observations),
    };

    if (dbAvailable) {
      const exists = await query(
        "SELECT id FROM dossiers_courrier WHERE numero_enregistrement = ? LIMIT 1",
        [payload.numero_enregistrement],
      );
      if (exists.length) {
        await query(
          `UPDATE dossiers_courrier
         SET demandeur_nom = ?, service_traitement = ?, date_depot = ?, statut = ?, observations = ?, agent_id = ?
         WHERE numero_enregistrement = ?`,
          [
            payload.demandeur_nom,
            payload.service_traitement,
            payload.date_depot,
            payload.statut,
            payload.observations,
            req.user.id,
            payload.numero_enregistrement,
          ],
        );
      } else {
        await query(
          `INSERT INTO dossiers_courrier (numero_enregistrement, demandeur_nom, service_traitement, date_depot, statut, observations, agent_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            payload.numero_enregistrement,
            payload.demandeur_nom,
            payload.service_traitement,
            payload.date_depot,
            payload.statut,
            payload.observations,
            req.user.id,
          ],
        );
      }
      return res.json({ message: "Dossier courrier enregistré." });
    }

    const index = demoStore.dossiers_courrier.findIndex(
      (item) => item.numero_enregistrement === payload.numero_enregistrement,
    );
    if (index >= 0)
      demoStore.dossiers_courrier[index] = {
        ...demoStore.dossiers_courrier[index],
        ...payload,
      };
    else demoStore.dossiers_courrier.unshift({ id: Date.now(), ...payload });
    return res.json({ message: "Dossier courrier enregistré." });
  }),
);

app.post(
  "/api/admin/dossiers/cni",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, [
      "numero_recepisse",
      "nom",
      "centre_enrolement",
      "date_enrolement",
      "date_estimee",
      "statut",
    ]);
    const payload = {
      numero_recepisse: sanitize(req.body.numero_recepisse),
      nom: sanitize(req.body.nom),
      prenom: sanitize(req.body.prenom),
      type_document: sanitize(req.body.type_document || "CNI"),
      statut: sanitize(req.body.statut),
      centre_enrolement: sanitize(req.body.centre_enrolement),
      date_enrolement: sanitize(req.body.date_enrolement),
      date_estimee: sanitize(req.body.date_estimee),
      poste_identification: sanitize(req.body.poste_identification),
      observations: sanitize(req.body.observations),
    };

    if (dbAvailable) {
      const exists = await query(
        "SELECT id FROM dossiers_cni_passport WHERE numero_recepisse = ? LIMIT 1",
        [payload.numero_recepisse],
      );
      if (exists.length) {
        await query(
          `UPDATE dossiers_cni_passport
         SET nom = ?, prenom = ?, type_document = ?, statut = ?, centre_enrolement = ?, date_enrolement = ?, date_estimee = ?, poste_identification = ?, observations = ?, agent_id = ?
         WHERE numero_recepisse = ?`,
          [
            payload.nom,
            payload.prenom,
            payload.type_document,
            payload.statut,
            payload.centre_enrolement,
            payload.date_enrolement,
            payload.date_estimee,
            payload.poste_identification,
            payload.observations,
            req.user.id,
            payload.numero_recepisse,
          ],
        );
      } else {
        await query(
          `INSERT INTO dossiers_cni_passport (numero_recepisse, nom, prenom, type_document, statut, centre_enrolement, date_enrolement, date_estimee, poste_identification, observations, agent_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            payload.numero_recepisse,
            payload.nom,
            payload.prenom,
            payload.type_document,
            payload.statut,
            payload.centre_enrolement,
            payload.date_enrolement,
            payload.date_estimee,
            payload.poste_identification,
            payload.observations,
            req.user.id,
          ],
        );
      }
      return res.json({ message: "Dossier CNI / passeport enregistré." });
    }

    const index = demoStore.dossiers_cni_passport.findIndex(
      (item) => item.numero_recepisse === payload.numero_recepisse,
    );
    if (index >= 0)
      demoStore.dossiers_cni_passport[index] = {
        ...demoStore.dossiers_cni_passport[index],
        ...payload,
      };
    else
      demoStore.dossiers_cni_passport.unshift({ id: Date.now(), ...payload });
    return res.json({ message: "Dossier CNI / passeport enregistré." });
  }),
);

app.post(
  "/api/admin/cni-produites",
  authMiddleware,
  asyncHandler(async (req, res) => {
    requireFields(req.body, [
      "numero_cni",
      "nom_complet",
      "centre_enrolement",
      "poste_identification",
      "date_production",
      "statut_retrait",
    ]);
    const payload = {
      numero_cni: sanitize(req.body.numero_cni),
      nom_complet: sanitize(req.body.nom_complet),
      centre_enrolement: sanitize(req.body.centre_enrolement),
      poste_identification: sanitize(req.body.poste_identification),
      date_production: sanitize(req.body.date_production),
      statut_retrait: sanitize(req.body.statut_retrait),
    };
    const id = Number(req.body.id || 0);

    if (dbAvailable) {
      if (id) {
        await query(
          `UPDATE cni_produites
         SET numero_cni = ?, nom_complet = ?, centre_enrolement = ?, poste_identification = ?, date_production = ?, statut_retrait = ?
         WHERE id = ?`,
          [
            payload.numero_cni,
            payload.nom_complet,
            payload.centre_enrolement,
            payload.poste_identification,
            payload.date_production,
            payload.statut_retrait,
            id,
          ],
        );
      } else {
        await query(
          `INSERT INTO cni_produites (numero_cni, nom_complet, centre_enrolement, poste_identification, date_production, statut_retrait)
         VALUES (?, ?, ?, ?, ?, ?)`,
          [
            payload.numero_cni,
            payload.nom_complet,
            payload.centre_enrolement,
            payload.poste_identification,
            payload.date_production,
            payload.statut_retrait,
          ],
        );
      }
      return res.json({ message: "CNI produite enregistrée." });
    }

    if (id) {
      const index = demoStore.cni_produites.findIndex((item) => item.id === id);
      if (index >= 0)
        demoStore.cni_produites[index] = {
          ...demoStore.cni_produites[index],
          ...payload,
        };
    } else {
      demoStore.cni_produites.unshift({ id: Date.now(), ...payload });
    }
    return res.json({ message: "CNI produite enregistrée." });
  }),
);

app.delete(
  "/api/admin/cni-produites/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    if (dbAvailable) {
      await query("DELETE FROM cni_produites WHERE id = ?", [id]);
    } else {
      demoStore.cni_produites = demoStore.cni_produites.filter(
        (item) => item.id !== id,
      );
    }

    res.json({ message: "CNI produite supprimée." });
  }),
);

app.get(
  "/api/dashboard/stats",
  authMiddleware,
  asyncHandler(async (_req, res) => {
    if (dbAvailable) {
      const [actualites] = await Promise.all([
        query("SELECT COUNT(*) AS total FROM actualites"),
        query("SELECT COUNT(*) AS total FROM services"),
        query("SELECT COUNT(*) AS total FROM contacts"),
        query("SELECT COUNT(*) AS total FROM dossiers_courrier"),
        query("SELECT COUNT(*) AS total FROM dossiers_cni_passport"),
      ]);

      const services = await query("SELECT COUNT(*) AS total FROM services");
      const contacts = await query("SELECT COUNT(*) AS total FROM contacts");
      const dossiersCourrier = await query(
        "SELECT COUNT(*) AS total FROM dossiers_courrier",
      );
      const dossiersCni = await query(
        "SELECT COUNT(*) AS total FROM dossiers_cni_passport",
      );

      return res.json({
        actualites: actualites[0]?.total || 0,
        services: services[0]?.total || 0,
        contacts: contacts[0]?.total || 0,
        dossiers_courrier: dossiersCourrier[0]?.total || 0,
        dossiers_cni: dossiersCni[0]?.total || 0,
      });
    }

    return res.json({
      actualites: demoStore.actualites.length,
      services: demoStore.services.length,
      contacts: demoStore.contacts.length,
      dossiers_courrier: demoStore.dossiers_courrier.length,
      dossiers_cni: demoStore.dossiers_cni_passport.length,
    });
  }),
);

app.post(
  "/api/chat",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["message"]);
    res.json({ reply: assistantReply(req.body.message) });
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: dbAvailable ? "connected" : "demo-mode" });
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res
    .status(error.status || 500)
    .json({ error: error.message || "Erreur interne du serveur." });
});

connectDatabase().finally(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur DGSN lancé sur http://localhost:${PORT}`);
  });
});
