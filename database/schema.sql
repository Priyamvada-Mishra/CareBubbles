-- ============================================================
-- HOSPITAL INFORMATION AND EMERGENCY MANAGEMENT SYSTEM
-- Database Schema — Set 13
-- Course: BCSC1003 Database Management System
-- ============================================================

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
    department_id   INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    location        VARCHAR(150),
    contact_number  VARCHAR(20),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- DOCTORS
-- ============================================================
CREATE TABLE IF NOT EXISTS doctors (
    doctor_id      INT AUTO_INCREMENT PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    specialization VARCHAR(100),
    qualification  VARCHAR(150),
    email          VARCHAR(100) UNIQUE,
    phone_number   VARCHAR(20),
    joining_date   DATE,
    department_id  INT NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_dept FOREIGN KEY (department_id)
        REFERENCES departments(department_id) ON DELETE RESTRICT
);

-- ============================================================
-- PATIENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS patients (
    patient_id  INT AUTO_INCREMENT PRIMARY KEY,
    first_name  VARCHAR(60) NOT NULL,
    last_name   VARCHAR(60) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender      ENUM('Male','Female','Other') NOT NULL,
    address     TEXT,
    email       VARCHAR(100) UNIQUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PATIENT PHONE NUMBERS  (multi-valued attribute)
-- ============================================================
CREATE TABLE IF NOT EXISTS patient_phones (
    phone_id   INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    phone      VARCHAR(20) NOT NULL,
    CONSTRAINT fk_phone_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE CASCADE
);

-- ============================================================
-- APPOINTMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id   INT AUTO_INCREMENT PRIMARY KEY,
    patient_id       INT NOT NULL,
    doctor_id        INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    consultation_type VARCHAR(60) DEFAULT 'General',
    appointment_status ENUM('Scheduled','Completed','Cancelled','No-Show') NOT NULL DEFAULT 'Scheduled',
    consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)
        REFERENCES doctors(doctor_id)  ON DELETE RESTRICT
);

-- ============================================================
-- ADMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS admissions (
    admission_id            INT AUTO_INCREMENT PRIMARY KEY,
    patient_id              INT NOT NULL,
    admission_date          DATE NOT NULL,
    expected_discharge_date DATE,
    actual_discharge_date   DATE,
    reason_for_admission    TEXT,
    admission_status        ENUM('Active','Discharged','Transferred') NOT NULL DEFAULT 'Active',
    created_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_adm_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE RESTRICT
);

-- ============================================================
-- ROOMS
-- ============================================================
CREATE TABLE IF NOT EXISTS rooms (
    room_id           INT AUTO_INCREMENT PRIMARY KEY,
    room_number       VARCHAR(20) NOT NULL UNIQUE,
    department_id     INT,
    room_type         ENUM('General','Semi-Private','Private','ICU') NOT NULL DEFAULT 'General',
    daily_charge      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    availability_status ENUM('Available','Occupied','Under Maintenance') NOT NULL DEFAULT 'Available',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_room_dept FOREIGN KEY (department_id)
        REFERENCES departments(department_id) ON DELETE SET NULL
);

-- ============================================================
-- ROOM ALLOCATIONS  (complete history)
-- ============================================================
CREATE TABLE IF NOT EXISTS room_allocations (
    allocation_id         INT AUTO_INCREMENT PRIMARY KEY,
    admission_id          INT NOT NULL,
    room_id               INT NOT NULL,
    allocation_start_date DATE NOT NULL,
    allocation_end_date   DATE,
    transfer_reason       TEXT,
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_alloc_admission FOREIGN KEY (admission_id)
        REFERENCES admissions(admission_id) ON DELETE RESTRICT,
    CONSTRAINT fk_alloc_room      FOREIGN KEY (room_id)
        REFERENCES rooms(room_id) ON DELETE RESTRICT
);

-- ============================================================
-- DIAGNOSES
-- ============================================================
CREATE TABLE IF NOT EXISTS diagnoses (
    diagnosis_id          INT AUTO_INCREMENT PRIMARY KEY,
    patient_id            INT NOT NULL,
    doctor_id             INT NOT NULL,
    diagnosis_date        DATE NOT NULL,
    diagnosis_description TEXT NOT NULL,
    severity              ENUM('Mild','Moderate','Severe','Critical') NOT NULL DEFAULT 'Mild',
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_diag_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_diag_doctor  FOREIGN KEY (doctor_id)
        REFERENCES doctors(doctor_id)  ON DELETE RESTRICT
);

-- ============================================================
-- MEDICINES
-- ============================================================
CREATE TABLE IF NOT EXISTS medicines (
    medicine_id   INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(150) NOT NULL,
    manufacturer  VARCHAR(150),
    category      VARCHAR(100),
    unit_price    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PRESCRIPTIONS  (header)
-- ============================================================
CREATE TABLE IF NOT EXISTS prescriptions (
    prescription_id   INT AUTO_INCREMENT PRIMARY KEY,
    patient_id        INT NOT NULL,
    doctor_id         INT NOT NULL,
    prescription_date DATE NOT NULL,
    notes             TEXT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_presc_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_presc_doctor  FOREIGN KEY (doctor_id)
        REFERENCES doctors(doctor_id)  ON DELETE RESTRICT
);

-- ============================================================
-- PRESCRIPTION ITEMS  (line items for each medicine)
-- ============================================================
CREATE TABLE IF NOT EXISTS prescription_items (
    item_id         INT AUTO_INCREMENT PRIMARY KEY,
    prescription_id INT NOT NULL,
    medicine_id     INT NOT NULL,
    dosage          VARCHAR(100),
    frequency       VARCHAR(100),
    duration        VARCHAR(100),
    CONSTRAINT fk_pi_presc    FOREIGN KEY (prescription_id)
        REFERENCES prescriptions(prescription_id) ON DELETE CASCADE,
    CONSTRAINT fk_pi_medicine FOREIGN KEY (medicine_id)
        REFERENCES medicines(medicine_id) ON DELETE RESTRICT
);

-- ============================================================
-- LABORATORY TEST CATALOGUE
-- ============================================================
CREATE TABLE IF NOT EXISTS lab_tests (
    test_id        INT AUTO_INCREMENT PRIMARY KEY,
    test_name      VARCHAR(150) NOT NULL,
    category       VARCHAR(100),
    standard_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PATIENT LABORATORY RECORDS
-- ============================================================
CREATE TABLE IF NOT EXISTS lab_records (
    lab_record_id          INT AUTO_INCREMENT PRIMARY KEY,
    patient_id             INT NOT NULL,
    test_id                INT NOT NULL,
    requested_by_doctor_id INT NOT NULL,
    test_date              DATE NOT NULL,
    test_result            TEXT,
    result_status          ENUM('Requested','In Progress','Completed','Cancelled') NOT NULL DEFAULT 'Requested',
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lr_patient FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_lr_test    FOREIGN KEY (test_id)
        REFERENCES lab_tests(test_id)   ON DELETE RESTRICT,
    CONSTRAINT fk_lr_doctor  FOREIGN KEY (requested_by_doctor_id)
        REFERENCES doctors(doctor_id)   ON DELETE RESTRICT
);

-- ============================================================
-- PAYMENTS
-- A payment can reference ONE service type via the
-- nullable foreign keys below (exactly one should be set).
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
    payment_id     INT AUTO_INCREMENT PRIMARY KEY,
    patient_id     INT NOT NULL,
    payment_date   DATE NOT NULL,
    amount         DECIMAL(12,2) NOT NULL,
    payment_mode   ENUM('Cash','UPI','Card','Net Banking') NOT NULL,
    payment_status ENUM('Paid','Pending','Failed','Refunded') NOT NULL DEFAULT 'Pending',
    service_type   ENUM('Appointment','Admission','Medicine','Room','Laboratory') NOT NULL,
    -- optional links to specific service records
    appointment_id INT DEFAULT NULL,
    admission_id   INT DEFAULT NULL,
    lab_record_id  INT DEFAULT NULL,
    description    TEXT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_patient  FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id)   ON DELETE RESTRICT,
    CONSTRAINT fk_pay_appt     FOREIGN KEY (appointment_id)
        REFERENCES appointments(appointment_id) ON DELETE SET NULL,
    CONSTRAINT fk_pay_adm      FOREIGN KEY (admission_id)
        REFERENCES admissions(admission_id)     ON DELETE SET NULL,
    CONSTRAINT fk_pay_lab      FOREIGN KEY (lab_record_id)
        REFERENCES lab_records(lab_record_id)   ON DELETE SET NULL
);

-- ============================================================
-- INDEXES for common query patterns
-- ============================================================
CREATE INDEX idx_appt_patient  ON appointments(patient_id);
CREATE INDEX idx_appt_doctor   ON appointments(doctor_id);
CREATE INDEX idx_appt_date     ON appointments(appointment_date);
CREATE INDEX idx_adm_patient   ON admissions(patient_id);
CREATE INDEX idx_diag_patient  ON diagnoses(patient_id);
CREATE INDEX idx_presc_patient ON prescriptions(patient_id);
CREATE INDEX idx_lr_patient    ON lab_records(patient_id);
CREATE INDEX idx_pay_patient   ON payments(patient_id);
CREATE INDEX idx_pay_date      ON payments(payment_date);

SET FOREIGN_KEY_CHECKS = 1;
