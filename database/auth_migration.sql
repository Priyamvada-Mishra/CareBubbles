-- ============================================================
-- AUTH MIGRATION — CareBubbles Role-Based Authentication
-- Run ONCE against hospital_db.
-- Safe: does not drop or modify existing tables.
-- ============================================================
USE hospital_db;

-- ============================================================
-- USERS  (authentication accounts)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    user_id        INT AUTO_INCREMENT PRIMARY KEY,
    email          VARCHAR(150) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role           ENUM('patient','doctor','admin') NOT NULL DEFAULT 'patient',
    -- optional links to domain records
    patient_id     INT DEFAULT NULL,
    doctor_id      INT DEFAULT NULL,
    -- account lifecycle
    full_name      VARCHAR(150) NOT NULL,
    account_status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE SET NULL,
    CONSTRAINT fk_user_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(doctor_id)   ON DELETE SET NULL
);

-- ============================================================
-- PASSWORD RESET TOKENS
-- ============================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    token_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    token_hash  VARCHAR(255) NOT NULL,
    expires_at  DATETIME NOT NULL,
    used        TINYINT(1) NOT NULL DEFAULT 0,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ============================================================
-- DEFAULT ADMIN ACCOUNT
-- Password: Admin@12345  (bcrypt hash below)
-- Change this after first login!
-- ============================================================
INSERT IGNORE INTO users (email, password_hash, role, full_name, account_status)
VALUES (
    'admin@carebubbles.com',
    '$2b$12$EOHVnQaYPhkxNOMkqF65CuEssN.4KRjhe.apsDwuVSv4xH94I3Wsy',
    'admin',
    'Hospital Administrator',
    'active'
);
