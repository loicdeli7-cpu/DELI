CREATE DATABASE IF NOT EXISTS dgsn_assistant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dgsn_assistant;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS cni_produites;
DROP TABLE IF EXISTS dossiers_cni_passport;
DROP TABLE IF EXISTS dossiers_courrier;
DROP TABLE IF EXISTS contacts;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS actualites;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('SUPER_ADMIN', 'ADMIN') NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE = InnoDB;
CREATE TABLE actualites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_actualites_published (published_at),
    INDEX idx_actualites_category (category),
    CONSTRAINT fk_actualites_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE
    SET NULL
) ENGINE = InnoDB;
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    bureau VARCHAR(150) NOT NULL,
    horaires VARCHAR(120) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_services_nom (nom)
) ENGINE = InnoDB;
CREATE TABLE contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NULL,
    service_nom VARCHAR(120) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL,
    adresse VARCHAR(255) NOT NULL,
    permanence VARCHAR(120) DEFAULT 'Jours ouvrables',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_contacts_service (service_nom),
    CONSTRAINT fk_contacts_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE
    SET NULL
) ENGINE = InnoDB;
CREATE TABLE dossiers_courrier (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_enregistrement VARCHAR(60) NOT NULL UNIQUE,
    demandeur_nom VARCHAR(120) NOT NULL,
    service_traitement VARCHAR(150) NOT NULL,
    date_depot DATE NOT NULL,
    statut ENUM(
        'En traitement',
        'En production',
        'Livré',
        'Rejeté'
    ) NOT NULL DEFAULT 'En traitement',
    observations TEXT,
    agent_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_courrier_numero (numero_enregistrement),
    INDEX idx_courrier_statut (statut),
    CONSTRAINT fk_courrier_user FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE
    SET NULL
) ENGINE = InnoDB;
CREATE TABLE dossiers_cni_passport (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_recepisse VARCHAR(60) NOT NULL UNIQUE,
    nom VARCHAR(120) NOT NULL,
    prenom VARCHAR(120) DEFAULT NULL,
    type_document ENUM('CNI', 'PASSEPORT') NOT NULL DEFAULT 'CNI',
    statut ENUM(
        'En traitement',
        'En production',
        'Livré',
        'Rejeté'
    ) NOT NULL DEFAULT 'En traitement',
    centre_enrolement VARCHAR(120) NOT NULL,
    date_enrolement DATE NOT NULL,
    date_estimee DATE DEFAULT NULL,
    poste_identification VARCHAR(150) DEFAULT NULL,
    observations TEXT,
    agent_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cni_recepisse (numero_recepisse),
    INDEX idx_cni_nom (nom),
    INDEX idx_cni_centre (centre_enrolement),
    CONSTRAINT fk_cni_user FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE
    SET NULL
) ENGINE = InnoDB;
CREATE TABLE cni_produites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dossier_id INT NULL,
    numero_cni VARCHAR(60) NOT NULL UNIQUE,
    nom_complet VARCHAR(150) NOT NULL,
    centre_enrolement VARCHAR(120) NOT NULL,
    poste_identification VARCHAR(150) NOT NULL,
    date_production DATE NOT NULL,
    statut_retrait ENUM('Disponible', 'Retirée') NOT NULL DEFAULT 'Disponible',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_produites_numero (numero_cni),
    INDEX idx_produites_centre (centre_enrolement),
    INDEX idx_produites_poste (poste_identification),
    CONSTRAINT fk_produites_dossier FOREIGN KEY (dossier_id) REFERENCES dossiers_cni_passport(id) ON DELETE
    SET NULL
) ENGINE = InnoDB;
-- Mot de passe du compte de test : admin123
-- Le serveur réécrit automatiquement le hash bcrypt au démarrage si besoin.
INSERT INTO users (id, full_name, email, password_hash, role)
VALUES (
        1,
        'Administrateur DGSN',
        'admin@dgsn.cm',
        '$2b$10$wJwA6x8y5g2Z8vV3gC1r4.VG7K5M9nQyR2B8d8Pj7qM2s2G1rM9F2',
        'SUPER_ADMIN'
    );
INSERT INTO services (
        id,
        nom,
        description,
        bureau,
        horaires,
        telephone
    )
VALUES (
        1,
        'Titres identitaires',
        'Enrôlement, suivi et remise des CNI biométriques.',
        'Direction des titres identitaires',
        '07h30 - 15h30',
        '+237 222 22 11 11'
    ),
    (
        2,
        'Passeports',
        'Suivi des demandes et retrait des passeports biométriques.',
        'Centre national de production',
        '07h30 - 15h30',
        '+237 222 22 22 22'
    ),
    (
        3,
        'Courrier administratif',
        'Enregistrement et orientation des courriers adressés à la DGSN.',
        'Secrétariat central',
        '08h00 - 16h00',
        '+237 222 22 33 33'
    ),
    (
        4,
        'Assistance citoyenne',
        'Accueil, information et orientation des usagers.',
        'Cellule accueil',
        '24h/24',
        '+237 222 22 44 44'
    );
INSERT INTO contacts (
        id,
        service_id,
        service_nom,
        telephone,
        email,
        adresse,
        permanence
    )
VALUES (
        1,
        1,
        'Standard DGSN',
        '+237 222 22 01 01',
        'contact@dgsn.cm',
        'Délégation Générale à la Sûreté Nationale, Yaoundé',
        '24h/24'
    ),
    (
        2,
        2,
        'Centre passeports',
        '+237 222 22 45 67',
        'passeport@dgsn.cm',
        'Centre national de production des passeports, Yaoundé',
        'Jours ouvrables'
    ),
    (
        3,
        1,
        'Cellule CNI',
        '+237 222 22 89 10',
        'cni@dgsn.cm',
        'Centre national d’enrôlement des titres identitaires, Yaoundé',
        'Jours ouvrables'
    ),
    (
        4,
        4,
        'Assistance citoyenne',
        '+237 222 22 77 00',
        'assistance@dgsn.cm',
        'Plateforme d’accueil et orientation des usagers',
        '24h/24'
    );
INSERT INTO actualites (
        id,
        title,
        summary,
        content,
        category,
        published_at,
        created_by
    )
VALUES (
        1,
        'Campagne spéciale de proximité à Yaoundé',
        'Renforcement de l’accueil citoyen et des opérations de sensibilisation dans les commissariats.',
        'Les unités territoriales renforcent la proximité avec les usagers et la sécurisation des procédures administratives.',
        'Sécurité',
        '2026-04-05 08:00:00',
        1
    ),
    (
        2,
        'Modernisation du centre de production des passeports',
        'Optimisation du flux de traitement et amélioration des délais de livraison.',
        'La DGSN poursuit la digitalisation des procédures et la fluidification des files de traitement des passeports.',
        'Passeport',
        '2026-04-03 10:30:00',
        1
    ),
    (
        3,
        'Note d’information sur le retrait des CNI produites',
        'Les usagers sont invités à consulter régulièrement la liste des cartes prêtes au retrait.',
        'Les listes des CNI produites sont classées par centre d’enrôlement et poste d’identification.',
        'CNI',
        '2026-04-01 14:15:00',
        1
    ),
    (
        4,
        'Communiqué sur les horaires des services centraux',
        'Les accueils administratifs restent ouverts du lundi au vendredi de 07h30 à 15h30.',
        'Les horaires institutionnels restent appliqués sur les plateformes de proximité et dans les centres spécialisés.',
        'Service public',
        '2026-03-28 09:20:00',
        1
    ),
    (
        5,
        'Rappel sur les pièces pour une demande de passeport',
        'Liste actualisée des justificatifs de base pour les démarches en centre d’enrôlement.',
        'Les usagers doivent présenter leur CNI, justificatifs et reçus conformément aux directives en vigueur.',
        'Passeport',
        '2026-03-25 11:00:00',
        1
    );
INSERT INTO dossiers_courrier (
        id,
        numero_enregistrement,
        demandeur_nom,
        service_traitement,
        date_depot,
        statut,
        observations,
        agent_id
    )
VALUES (
        1,
        'DGSN-CM-2026-001',
        'MEBE Jean',
        'Secrétariat central',
        '2026-04-02',
        'En traitement',
        'Transmission interne en cours.',
        1
    ),
    (
        2,
        'DGSN-CM-2026-008',
        'ABEGA Clarisse',
        'Direction des affaires générales',
        '2026-03-31',
        'En production',
        'Préparation de la réponse administrative.',
        1
    ),
    (
        3,
        'DGSN-CM-2026-014',
        'ESSOMBA Marie',
        'Division juridique',
        '2026-03-26',
        'Livré',
        'Courrier remis au service concerné.',
        1
    ),
    (
        4,
        'DGSN-CM-2026-019',
        'MOUSTAPHA Adama',
        'Service archives',
        '2026-03-22',
        'Rejeté',
        'Pièces complémentaires non fournies.',
        1
    );
INSERT INTO dossiers_cni_passport (
        id,
        numero_recepisse,
        nom,
        prenom,
        type_document,
        statut,
        centre_enrolement,
        date_enrolement,
        date_estimee,
        poste_identification,
        observations,
        agent_id
    )
VALUES (
        1,
        'REC-CNI-2026-004',
        'NGONO',
        'Mireille',
        'CNI',
        'En production',
        'Yaoundé',
        '2026-03-28',
        '2026-04-15',
        'Commissariat Central n°1',
        'Contrôle validé.',
        1
    ),
    (
        2,
        'REC-CNI-2026-010',
        'TCHOUA',
        'Paul',
        'CNI',
        'Livré',
        'Douala',
        '2026-03-20',
        '2026-04-05',
        'Commissariat Central n°2',
        'Carte disponible au retrait.',
        1
    ),
    (
        3,
        'REC-PASS-2026-009',
        'ABENA',
        'Sandrine',
        'PASSEPORT',
        'En traitement',
        'Douala',
        '2026-03-25',
        '2026-04-18',
        'Centre régional Douala',
        'Vérification documentaire en cours.',
        1
    ),
    (
        4,
        'REC-CNI-2026-021',
        'OUSMANOU',
        'Hawa',
        'CNI',
        'Rejeté',
        'Garoua',
        '2026-03-18',
        '2026-04-02',
        'Commissariat Garoua 1',
        'Photo non conforme.',
        1
    );
INSERT INTO cni_produites (
        id,
        dossier_id,
        numero_cni,
        nom_complet,
        centre_enrolement,
        poste_identification,
        date_production,
        statut_retrait
    )
VALUES (
        1,
        1,
        'CMR-2026-000145',
        'NGONO Mireille',
        'Yaoundé',
        'Commissariat Central n°1',
        '2026-04-04',
        'Disponible'
    ),
    (
        2,
        2,
        'CMR-2026-000233',
        'TCHOUA Paul',
        'Douala',
        'Commissariat Central n°2',
        '2026-04-02',
        'Disponible'
    ),
    (
        3,
        4,
        'CMR-2026-000301',
        'OUSMANOU Hawa',
        'Garoua',
        'Commissariat Garoua 1',
        '2026-03-30',
        'Retirée'
    ),
    (
        4,
        NULL,
        'CMR-2026-000357',
        'MENDOUGA Alain',
        'Bafoussam',
        'Commissariat Central Bafoussam',
        '2026-04-01',
        'Disponible'
    ),
    (
        5,
        NULL,
        'CMR-2026-000389',
        'FOTSO Brigitte',
        'Maroua',
        'Commissariat Maroua 2',
        '2026-04-03',
        'Disponible'
    );