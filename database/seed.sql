-- ============================================================
-- SEED DATA — Hospital Information and Emergency Management System
-- All data is fictional and created for academic demonstration.
-- ============================================================
USE hospital_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- DEPARTMENTS
-- ============================================================
INSERT INTO departments (department_name, location, contact_number) VALUES
('Cardiology',       'Block A, Floor 2', '011-4001-1001'),
('Neurology',        'Block B, Floor 3', '011-4001-1002'),
('Orthopedics',      'Block A, Floor 1', '011-4001-1003'),
('General Medicine', 'Block C, Floor 1', '011-4001-1004'),
('Pediatrics',       'Block D, Floor 1', '011-4001-1005'),
('Dermatology',      'Block C, Floor 2', '011-4001-1006'),
('Emergency',        'Block E, Ground',  '011-4001-1007');

-- ============================================================
-- DOCTORS  (dept ids: Cardiology=1, Neuro=2, Ortho=3, GenMed=4, Peds=5, Derm=6, Emergency=7)
-- ============================================================
INSERT INTO doctors (full_name, specialization, qualification, email, phone_number, joining_date, department_id) VALUES
('Dr. Arvind Kapoor',   'Cardiologist',           'MD, DM Cardiology',    'arvind.kapoor@hospital.com',   '9810001001', '2018-03-15', 1),
('Dr. Sunita Mehta',    'Cardiologist',           'MBBS, MD Cardiology',  'sunita.mehta@hospital.com',    '9810001002', '2019-07-01', 1),
('Dr. Rajan Verma',     'Neurologist',            'MD, DM Neurology',     'rajan.verma@hospital.com',     '9810001003', '2017-01-20', 2),
('Dr. Priya Nair',      'Neurologist',            'MBBS, MD Neurology',   'priya.nair@hospital.com',      '9810001004', '2020-04-10', 2),
('Dr. Suresh Joshi',    'Orthopedic Surgeon',     'MS Orthopedics',       'suresh.joshi@hospital.com',    '9810001005', '2016-08-01', 3),
('Dr. Kavitha Reddy',   'Orthopedic Specialist',  'MBBS, MS Orthopedics', 'kavitha.reddy@hospital.com',   '9810001006', '2021-02-15', 3),
('Dr. Mohan Sharma',    'General Physician',      'MBBS, MD',             'mohan.sharma@hospital.com',    '9810001007', '2015-06-01', 4),
('Dr. Anita Singh',     'General Physician',      'MBBS',                 'anita.singh@hospital.com',     '9810001008', '2022-01-10', 4),
('Dr. Deepak Pillai',   'Pediatrician',           'MBBS, MD Pediatrics',  'deepak.pillai@hospital.com',   '9810001009', '2018-11-20', 5),
('Dr. Meena Iyer',      'Pediatrician',           'MBBS, DNB Pediatrics', 'meena.iyer@hospital.com',      '9810001010', '2019-09-05', 5),
('Dr. Vikas Gupta',     'Dermatologist',          'MBBS, MD Dermatology', 'vikas.gupta@hospital.com',     '9810001011', '2020-03-01', 6),
('Dr. Rohini Das',      'Dermatologist',          'MD Dermatology',       'rohini.das@hospital.com',      '9810001012', '2021-07-15', 6),
('Dr. Ashok Kumar',     'Emergency Medicine',     'MBBS, MD Emergency',   'ashok.kumar@hospital.com',     '9810001013', '2016-01-05', 7),
('Dr. Fatima Sheikh',   'Emergency Specialist',   'MBBS, MS Emergency',   'fatima.sheikh@hospital.com',   '9810001014', '2020-10-20', 7);

-- ============================================================
-- PATIENTS  (100 patients to support DBMS Query 1 & 3)
-- ============================================================
INSERT INTO patients (first_name, last_name, date_of_birth, gender, address, email) VALUES
('Rahul',     'Sharma',     '1985-04-12', 'Male',   '12 Lajpat Nagar, Delhi',        'rahul.sharma@email.com'),
('Priya',     'Patel',      '1990-07-23', 'Female', '45 Banjara Hills, Hyderabad',   'priya.patel@email.com'),
('Arun',      'Kumar',      '1978-11-05', 'Male',   '78 Salt Lake, Kolkata',         'arun.kumar@email.com'),
('Sunita',    'Devi',       '1965-02-28', 'Female', '23 Anna Nagar, Chennai',        'sunita.devi@email.com'),
('Vikram',    'Singh',      '1992-08-14', 'Male',   '56 MG Road, Bangalore',         'vikram.singh@email.com'),
('Anjali',    'Gupta',      '1988-03-19', 'Female', '90 Civil Lines, Allahabad',     'anjali.gupta@email.com'),
('Deepak',    'Verma',      '1975-09-30', 'Male',   '34 Karol Bagh, Delhi',          'deepak.verma@email.com'),
('Meera',     'Joshi',      '1983-12-07', 'Female', '67 Powai, Mumbai',              'meera.joshi@email.com'),
('Suresh',    'Reddy',      '1970-06-15', 'Male',   '89 Madhapur, Hyderabad',        'suresh.reddy@email.com'),
('Kavya',     'Nair',       '1995-01-25', 'Female', '12 Nungambakkam, Chennai',      'kavya.nair@email.com'),
('Rohit',     'Malhotra',   '1987-05-08', 'Male',   '45 Sector 22, Chandigarh',      'rohit.malhotra@email.com'),
('Pooja',     'Sinha',      '1993-10-17', 'Female', '78 Alkapuri, Vadodara',         'pooja.sinha@email.com'),
('Abhishek',  'Tiwari',     '1980-08-22', 'Male',   '23 Gomti Nagar, Lucknow',       'abhishek.tiwari@email.com'),
('Ritu',      'Agarwal',    '1972-04-03', 'Female', '56 Park Street, Kolkata',       'ritu.agarwal@email.com'),
('Manish',    'Bhatt',      '1998-11-29', 'Male',   '90 Shahibaug, Ahmedabad',       'manish.bhatt@email.com'),
('Sneha',     'Chopra',     '1986-07-14', 'Female', '34 Punjabi Bagh, Delhi',        'sneha.chopra@email.com'),
('Kartik',    'Pandey',     '1991-02-06', 'Male',   '67 Baner, Pune',                'kartik.pandey@email.com'),
('Divya',     'Rao',        '1977-09-11', 'Female', '89 Jayanagar, Bangalore',       'divya.rao@email.com'),
('Nikhil',    'Shah',       '1984-03-26', 'Male',   '12 Navrangpura, Ahmedabad',     'nikhil.shah@email.com'),
('Ananya',    'Mishra',     '1996-06-18', 'Female', '45 Hazratganj, Lucknow',        'ananya.mishra@email.com'),
('Rajesh',    'Pillai',     '1969-12-01', 'Male',   '78 Vashi, Navi Mumbai',         'rajesh.pillai@email.com'),
('Swati',     'Kapoor',     '1989-05-20', 'Female', '23 Versova, Mumbai',            'swati.kapoor@email.com'),
('Girish',    'Menon',      '1976-10-09', 'Male',   '56 Ernakulam, Kochi',           'girish.menon@email.com'),
('Nisha',     'Krishnan',   '1994-01-14', 'Female', '90 Besant Nagar, Chennai',      'nisha.krishnan@email.com'),
('Alok',      'Dubey',      '1981-07-27', 'Male',   '34 Telibandha, Raipur',         'alok.dubey@email.com'),
('Rekha',     'Saxena',     '1967-04-05', 'Female', '67 Vikas Nagar, Dehradun',      'rekha.saxena@email.com'),
('Vinod',     'Chauhan',    '1973-11-16', 'Male',   '89 Bejai, Mangalore',           'vinod.chauhan@email.com'),
('Puja',      'Bose',       '1997-08-03', 'Female', '12 Jadavpur, Kolkata',          'puja.bose@email.com'),
('Aditya',    'Thakur',     '1982-03-21', 'Male',   '45 Sector 44, Noida',           'aditya.thakur@email.com'),
('Shweta',    'Rawat',      '1988-09-08', 'Female', '78 Dehradun Road, Haridwar',    'shweta.rawat@email.com'),
('Hemant',    'Kulkarni',   '1971-06-30', 'Male',   '23 Kothrud, Pune',              'hemant.kulkarni@email.com'),
('Lata',      'Desai',      '1963-02-15', 'Female', '56 Paldi, Ahmedabad',           'lata.desai@email.com'),
('Sameer',    'Khan',       '1990-12-24', 'Male',   '90 Mahim, Mumbai',              'sameer.khan@email.com'),
('Payal',     'Jain',       '1985-05-11', 'Female', '34 Malviya Nagar, Jaipur',      'payal.jain@email.com'),
('Tushar',    'Banerjee',   '1979-10-28', 'Male',   '67 Behala, Kolkata',            'tushar.banerjee@email.com'),
('Rupa',      'Ghosh',      '1993-07-02', 'Female', '89 Rajouri Garden, Delhi',      'rupa.ghosh@email.com'),
('Sanjay',    'Tripathi',   '1966-04-19', 'Male',   '12 Sigra, Varanasi',            'sanjay.tripathi@email.com'),
('Manju',     'Yadav',      '1974-11-06', 'Female', '45 Dhaulpur House, Agra',       'manju.yadav@email.com'),
('Vishal',    'Ahuja',      '1987-08-13', 'Male',   '78 Rajinder Nagar, Delhi',      'vishal.ahuja@email.com'),
('Kamla',     'Rathore',    '1960-01-09', 'Female', '23 MI Road, Jaipur',            'kamla.rathore@email.com'),
('Dinesh',    'Ojha',       '1983-06-22', 'Male',   '56 Budh Bazaar, Meerut',        'dinesh.ojha@email.com'),
('Asha',      'Bhattacharya','1991-03-17','Female', '90 Lake Town, Kolkata',         'asha.bhattacharya@email.com'),
('Rahul',     'Saxena',     '1977-10-04', 'Male',   '34 Vidhyadhar Nagar, Jaipur',   'rahul.saxena2@email.com'),
('Namita',    'Srivastava', '1995-07-19', 'Female', '67 Ashiyana, Lucknow',          'namita.srivastava@email.com'),
('Pawan',     'Garg',       '1968-04-30', 'Male',   '89 Nehru Nagar, Ghaziabad',     'pawan.garg@email.com'),
('Sudha',     'Pandey',     '1980-12-07', 'Female', '12 Lanka, Varanasi',            'sudha.pandey@email.com'),
('Mahesh',    'Tomar',      '1972-09-14', 'Male',   '45 Vikas Puri, Delhi',          'mahesh.tomar@email.com'),
('Bindu',     'Negi',       '1986-06-01', 'Female', '78 Rajpur Road, Dehradun',      'bindu.negi@email.com'),
('Yogesh',    'Chaturvedi', '1994-02-16', 'Male',   '23 Mithila Nagar, Darbhanga',   'yogesh.chaturvedi@email.com'),
('Sarla',     'Misra',      '1958-11-23', 'Female', '56 Lal Bagh, Lucknow',          'sarla.misra@email.com'),
('Mukesh',    'Bhardwaj',   '1976-08-10', 'Male',   '90 Vasundhara, Ghaziabad',      'mukesh.bhardwaj@email.com'),
('Renu',      'Tandon',     '1989-05-27', 'Female', '34 Patel Nagar, Delhi',         'renu.tandon@email.com'),
('Hitesh',    'Chandra',    '1984-02-13', 'Male',   '67 Sitapur Road, Lucknow',      'hitesh.chandra@email.com'),
('Vibha',     'Lal',        '1996-09-20', 'Female', '89 Gomti Nagar, Lucknow',       'vibha.lal@email.com'),
('Govind',    'Pawar',      '1965-06-07', 'Male',   '12 Bibewadi, Pune',             'govind.pawar@email.com'),
('Mona',      'Rastogi',    '1981-03-24', 'Female', '45 Kalyanpur, Kanpur',          'mona.rastogi@email.com'),
('Surjit',    'Bhatia',     '1973-10-11', 'Male',   '78 Lawrence Road, Amritsar',    'surjit.bhatia@email.com'),
('Kamini',    'Subramaniam','1992-07-28', 'Female', '23 Adyar, Chennai',             'kamini.subramaniam@email.com'),
('Bharat',    'Vyas',       '1969-04-15', 'Male',   '56 Ghatlodiya, Ahmedabad',      'bharat.vyas@email.com'),
('Revati',    'Kulkarni',   '1987-01-02', 'Female', '90 Karve Nagar, Pune',          'revati.kulkarni@email.com'),
('Sachin',    'Wagh',       '1978-08-19', 'Male',   '34 Chinchwad, Pune',            'sachin.wagh@email.com'),
('Jyoti',     'Kawale',     '1991-05-06', 'Female', '67 Nashik Road, Nashik',        'jyoti.kawale@email.com'),
('Nilesh',    'Jadhav',     '1983-02-23', 'Male',   '89 Dhule Road, Nashik',         'nilesh.jadhav@email.com'),
('Vandana',   'Patil',      '1975-11-10', 'Female', '12 Beed Bypass, Aurangabad',    'vandana.patil@email.com'),
('Prasad',    'Deshpande',  '1961-08-27', 'Male',   '45 Tilak Road, Pune',           'prasad.deshpande@email.com'),
('Leela',     'More',       '1994-05-14', 'Female', '78 Mulund, Mumbai',             'leela.more@email.com'),
('Sandip',    'Gaikwad',    '1979-02-01', 'Male',   '23 Yerawada, Pune',             'sandip.gaikwad@email.com'),
('Archana',   'Kamble',     '1986-10-18', 'Female', '56 Hadapsar, Pune',             'archana.kamble@email.com'),
('Ravi',      'Palkar',     '1972-07-05', 'Male',   '90 Panaji, Goa',                'ravi.palkar@email.com'),
('Sudha',     'Naik',       '1990-04-22', 'Female', '34 Mapusa, Goa',                'sudha.naik@email.com'),
('Deepesh',   'Kerkar',     '1984-01-09', 'Male',   '67 Margao, Goa',                'deepesh.kerkar@email.com'),
('Alka',      'Furtado',    '1997-10-26', 'Female', '89 Vasco, Goa',                 'alka.furtado@email.com'),
('Mahendra',  'Hegde',      '1968-07-13', 'Male',   '12 Hubli, Karnataka',           'mahendra.hegde@email.com'),
('Saroja',    'Bhat',       '1976-04-30', 'Female', '45 Dharwad, Karnataka',         'saroja.bhat@email.com'),
('Girish',    'Kamat',      '1988-01-17', 'Male',   '78 Belgaum, Karnataka',         'girish.kamat@email.com'),
('Preethi',   'Shetty',     '1993-10-04', 'Female', '23 Mangalore, Karnataka',       'preethi.shetty@email.com'),
('Harish',    'Nayak',      '1980-06-21', 'Male',   '56 Udupi, Karnataka',           'harish.nayak@email.com'),
('Vidya',     'Tantri',     '1965-03-08', 'Female', '90 Shimoga, Karnataka',         'vidya.tantri@email.com'),
('Sunil',     'Bhandary',   '1977-12-25', 'Male',   '34 Puttur, Karnataka',          'sunil.bhandary@email.com'),
('Sarita',    'Rodrigues',  '1991-09-11', 'Female', '67 Bhatkal, Karnataka',         'sarita.rodrigues@email.com'),
('Murugan',   'Pillai',     '1974-06-28', 'Male',   '89 Madurai, Tamil Nadu',        'murugan.pillai@email.com'),
('Chithra',   'Rajan',      '1982-03-15', 'Female', '12 Coimbatore, Tamil Nadu',     'chithra.rajan@email.com'),
('Senthil',   'Kumar',      '1995-12-02', 'Male',   '45 Salem, Tamil Nadu',          'senthil.kumar@email.com'),
('Bhavani',   'Krishnaswamy','1970-08-19','Female', '78 Erode, Tamil Nadu',          'bhavani.krishnaswamy@email.com'),
('Karthik',   'Subramanian','1987-05-06', 'Male',   '23 Tirupur, Tamil Nadu',        'karthik.subramanian@email.com'),
('Meenakshi', 'Natarajan',  '1979-02-23', 'Female', '56 Vellore, Tamil Nadu',        'meenakshi.natarajan@email.com'),
('Palani',    'Swaminathan','1963-11-10', 'Male',   '90 Thanjavur, Tamil Nadu',      'palani.swaminathan@email.com'),
('Revathi',   'Sundaram',   '1993-07-27', 'Female', '34 Tirunelveli, Tamil Nadu',    'revathi.sundaram@email.com'),
('Sathish',   'Murthy',     '1985-04-14', 'Male',   '67 Tiruchirapalli, Tamil Nadu', 'sathish.murthy@email.com'),
('Kamakshi',  'Venkataraman','1971-01-01','Female', '89 Pondicherry, TN',            'kamakshi.venkataraman@email.com'),
('Arun',      'Balakrishnan','1989-09-18','Male',   '12 Nagercoil, Tamil Nadu',      'arun.balakrishnan@email.com'),
('Shanthi',   'Ramasamy',   '1977-06-05', 'Female', '45 Dindigul, Tamil Nadu',       'shanthi.ramasamy@email.com'),
('Manohar',   'Reddy',      '1983-02-20', 'Male',   '78 Warangal, Telangana',        'manohar.reddy@email.com'),
('Lavanya',   'Rao',        '1996-11-07', 'Female', '23 Karimnagar, Telangana',      'lavanya.rao@email.com'),
('Naresh',    'Babu',       '1969-07-24', 'Male',   '56 Nizamabad, Telangana',       'naresh.babu@email.com'),
('Pavithra',  'Goud',       '1986-04-11', 'Female', '90 Khammam, Telangana',         'pavithra.goud@email.com'),
('Ramu',      'Chary',      '1974-01-28', 'Male',   '34 Nalgonda, Telangana',        'ramu.chary@email.com');

-- ============================================================
-- PATIENT PHONES
-- ============================================================
INSERT INTO patient_phones (patient_id, phone) VALUES
(1,'9900001001'),(1,'9900001002'),
(2,'9900002001'),
(3,'9900003001'),(3,'9900003002'),
(4,'9900004001'),
(5,'9900005001'),
(6,'9900006001'),
(7,'9900007001'),
(8,'9900008001'),
(9,'9900009001'),
(10,'9900010001'),
(11,'9900011001'),
(12,'9900012001'),
(13,'9900013001'),
(14,'9900014001'),
(15,'9900015001'),
(16,'9900016001'),
(17,'9900017001'),
(18,'9900018001'),
(19,'9900019001'),
(20,'9900020001'),
(21,'9900021001'),
(22,'9900022001'),
(23,'9900023001'),
(24,'9900024001'),
(25,'9900025001'),
(26,'9900026001'),
(27,'9900027001'),
(28,'9900028001'),
(29,'9900029001'),
(30,'9900030001');

-- ============================================================
-- ROOMS
-- ============================================================
INSERT INTO rooms (room_number, department_id, room_type, daily_charge, availability_status) VALUES
('A101', 1, 'General',     800.00,  'Available'),
('A102', 1, 'Semi-Private',1200.00, 'Occupied'),
('A103', 1, 'Private',     2000.00, 'Available'),
('A104', 1, 'ICU',         5000.00, 'Occupied'),
('B101', 2, 'General',     800.00,  'Available'),
('B102', 2, 'Semi-Private',1200.00, 'Available'),
('B103', 2, 'Private',     2000.00, 'Occupied'),
('B104', 2, 'ICU',         5000.00, 'Available'),
('C101', 3, 'General',     800.00,  'Occupied'),
('C102', 3, 'Semi-Private',1200.00, 'Available'),
('C103', 3, 'Private',     2000.00, 'Available'),
('C104', 3, 'ICU',         5000.00, 'Available'),
('D101', 4, 'General',     800.00,  'Available'),
('D102', 4, 'Semi-Private',1200.00, 'Occupied'),
('D103', 4, 'Private',     2000.00, 'Available'),
('D104', 4, 'ICU',         5000.00, 'Available'),
('E101', 5, 'General',     800.00,  'Available'),
('E102', 5, 'Semi-Private',1200.00, 'Available'),
('E103', 5, 'Private',     2000.00, 'Occupied'),
('E104', 5, 'ICU',         5000.00, 'Available'),
('F101', 6, 'General',     800.00,  'Available'),
('F102', 6, 'Semi-Private',1200.00, 'Available'),
('G101', 7, 'General',     800.00,  'Under Maintenance'),
('G102', 7, 'ICU',         5000.00, 'Occupied'),
('G103', 7, 'ICU',         5000.00, 'Available'),
('G104', 7, 'Private',     2000.00, 'Available');

-- ============================================================
-- MEDICINES
-- ============================================================
INSERT INTO medicines (medicine_name, manufacturer, category, unit_price) VALUES
('Aspirin 75mg',           'Sun Pharma',       'Antiplatelet',   5.00),
('Metformin 500mg',        'Cipla',            'Antidiabetic',  12.00),
('Amlodipine 5mg',         'Lupin',            'Antihypertensive', 8.50),
('Atorvastatin 10mg',      'Ranbaxy',          'Lipid Lowering',18.00),
('Paracetamol 500mg',      'GSK',              'Analgesic',      3.50),
('Amoxicillin 500mg',      'Pfizer',           'Antibiotic',    22.00),
('Omeprazole 20mg',        'Alkem',            'Antacid',       15.00),
('Levothyroxine 50mcg',    'Abbott',           'Thyroid',       45.00),
('Metoprolol 25mg',        'Cipla',            'Beta Blocker',  14.00),
('Pantoprazole 40mg',      'Sun Pharma',       'PPI',           18.00),
('Clopidogrel 75mg',       'Lupin',            'Antiplatelet',  32.00),
('Lisinopril 5mg',         'Ranbaxy',          'ACE Inhibitor', 11.00),
('Gabapentin 300mg',       'Pfizer',           'Neuropathic',   28.00),
('Furosemide 40mg',        'Cipla',            'Diuretic',       9.00),
('Warfarin 5mg',           'Sun Pharma',       'Anticoagulant', 25.00),
('Insulin Glargine 100U',  'Sanofi',           'Insulin',      320.00),
('Salbutamol Inhaler',     'GSK',              'Bronchodilator',85.00),
('Cetirizine 10mg',        'UCB',              'Antihistamine',  7.00),
('Ibuprofen 400mg',        'Abbott',           'NSAID',          6.50),
('Azithromycin 500mg',     'Alkem',            'Antibiotic',    35.00);

-- ============================================================
-- LAB TESTS CATALOGUE
-- ============================================================
INSERT INTO lab_tests (test_name, category, standard_charge) VALUES
('Complete Blood Count (CBC)',     'Hematology',     350.00),
('Lipid Profile',                  'Biochemistry',   650.00),
('Blood Glucose Fasting',          'Biochemistry',   120.00),
('HbA1c',                          'Biochemistry',   450.00),
('Thyroid Function Test (TFT)',     'Endocrinology',  800.00),
('Liver Function Test (LFT)',       'Biochemistry',   550.00),
('Kidney Function Test (KFT)',      'Biochemistry',   500.00),
('Urine Routine Microscopy',        'Microbiology',   150.00),
('ECG',                            'Cardiology',     200.00),
('Echocardiogram',                 'Cardiology',    1500.00),
('Chest X-Ray',                    'Radiology',      300.00),
('MRI Brain',                      'Radiology',     4500.00),
('CT Scan Abdomen',                'Radiology',     3500.00),
('Bone Mineral Density',           'Orthopedics',   1200.00),
('Allergy Panel',                  'Immunology',    1800.00),
('Culture & Sensitivity',          'Microbiology',   600.00),
('PT/INR',                         'Hematology',     200.00),
('Serum Electrolytes',             'Biochemistry',   400.00),
('D-Dimer',                        'Hematology',     700.00),
('Troponin T',                     'Cardiology',     900.00);

-- ============================================================
-- APPOINTMENTS
-- Generate enough to satisfy DBMS Query 1 (doctor with >50 patients)
-- and Query 3 (patients with 3+ departments)
-- Doctor 7 (Mohan Sharma, GenMed dept 4) will treat 60+ patients
-- Patients 1-15 will have appointments across 3+ departments
-- ============================================================

-- Patients 1-15: appointments spanning >=3 departments (Cardiology, Neurology, GenMed, Ortho)
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, consultation_type, appointment_status, consultation_fee) VALUES
-- Patient 1 — Cardiology(1), Neurology(3), GenMed(7), Ortho(5)
(1,1,'2024-01-10','09:00:00','General','Completed',1200.00),
(1,3,'2024-02-15','10:00:00','General','Completed',1500.00),
(1,7,'2024-03-20','11:00:00','General','Completed',800.00),
(1,5,'2024-04-10','09:30:00','General','Completed',1800.00),
-- Patient 2 — Cardiology(2), Neurology(4), GenMed(7)
(2,2,'2024-01-12','09:00:00','General','Completed',1100.00),
(2,4,'2024-02-18','10:00:00','General','Completed',1400.00),
(2,7,'2024-03-22','11:00:00','General','Completed',800.00),
-- Patient 3 — Cardiology(1), GenMed(7), Pediatrics(9), Ortho(5)
(3,1,'2024-01-14','09:00:00','General','Completed',1200.00),
(3,7,'2024-02-20','10:00:00','General','Completed',800.00),
(3,9,'2024-03-25','11:00:00','General','Completed',900.00),
(3,5,'2024-04-15','09:30:00','General','Completed',1800.00),
-- Patient 4 — Neurology(3), GenMed(8), Derm(11)
(4,3,'2024-01-16','09:00:00','General','Completed',1500.00),
(4,8,'2024-02-22','10:00:00','General','Completed',700.00),
(4,11,'2024-03-28','11:00:00','General','Completed',1000.00),
-- Patient 5 — Cardiology(1), Ortho(5), Emergency(13)
(5,1,'2024-01-18','09:00:00','General','Completed',1200.00),
(5,5,'2024-02-24','10:00:00','General','Completed',1800.00),
(5,13,'2024-03-30','11:00:00','Emergency','Completed',2000.00),
-- Patient 6 — Neurology(3), Derm(11), Pediatrics(9), GenMed(7)
(6,3,'2024-01-20','09:00:00','General','Completed',1500.00),
(6,11,'2024-02-26','10:00:00','General','Completed',1000.00),
(6,9,'2024-03-15','11:00:00','General','Completed',900.00),
(6,7,'2024-04-05','10:00:00','General','Completed',800.00),
-- Patient 7 — Cardiology(2), Ortho(6), Emergency(14)
(7,2,'2024-01-22','09:00:00','General','Completed',1100.00),
(7,6,'2024-02-28','10:00:00','General','Completed',1600.00),
(7,14,'2024-03-18','11:00:00','Emergency','Completed',1900.00),
-- Patient 8 — GenMed(7), Neurology(4), Cardiology(1), Ortho(5)
(8,7,'2024-01-24','09:00:00','General','Completed',800.00),
(8,4,'2024-02-14','10:00:00','General','Completed',1400.00),
(8,1,'2024-03-20','11:00:00','General','Completed',1200.00),
(8,5,'2024-04-08','09:30:00','General','Completed',1800.00),
-- Patient 9 — Derm(12), GenMed(8), Emergency(13)
(9,12,'2024-01-26','09:00:00','General','Completed',950.00),
(9,8,'2024-02-16','10:00:00','General','Completed',700.00),
(9,13,'2024-03-22','11:00:00','Emergency','Completed',2000.00),
-- Patient 10 — Cardiology(1), GenMed(7), Ortho(5), Neurology(3)
(10,1,'2024-01-28','09:00:00','General','Completed',1200.00),
(10,7,'2024-02-18','10:00:00','General','Completed',800.00),
(10,5,'2024-03-24','11:00:00','General','Completed',1800.00),
(10,3,'2024-04-12','09:30:00','General','Completed',1500.00),
-- Patient 11 — Pediatrics(9), Derm(11), GenMed(7)
(11,9,'2024-01-30','09:00:00','General','Completed',900.00),
(11,11,'2024-02-20','10:00:00','General','Completed',1000.00),
(11,7,'2024-03-26','11:00:00','General','Completed',800.00),
-- Patient 12 — Cardiology(2), Neurology(4), Ortho(6)
(12,2,'2024-02-01','09:00:00','General','Completed',1100.00),
(12,4,'2024-03-05','10:00:00','General','Completed',1400.00),
(12,6,'2024-04-10','11:00:00','General','Completed',1600.00),
-- Patient 13 — GenMed(7), Emergency(13), Derm(11), Neurology(3)
(13,7,'2024-02-03','09:00:00','General','Completed',800.00),
(13,13,'2024-03-08','11:00:00','Emergency','Completed',2000.00),
(13,11,'2024-04-05','10:00:00','General','Completed',1000.00),
(13,3,'2024-05-10','09:00:00','General','Completed',1500.00),
-- Patient 14 — Cardiology(1), Pediatrics(10), Ortho(5), GenMed(8)
(14,1,'2024-02-05','09:00:00','General','Completed',1200.00),
(14,10,'2024-03-10','10:00:00','General','Completed',850.00),
(14,5,'2024-04-15','11:00:00','General','Completed',1800.00),
(14,8,'2024-05-20','10:00:00','General','Completed',700.00),
-- Patient 15 — Emergency(14), GenMed(7), Neurology(4)
(15,14,'2024-02-07','09:00:00','Emergency','Completed',1900.00),
(15,7,'2024-03-12','10:00:00','General','Completed',800.00),
(15,4,'2024-04-18','11:00:00','General','Completed',1400.00);

-- Doctor 7 (Mohan Sharma) sees patients 1–60: build bulk appointments
-- Already has patients 1,2,3,6,8,10,11,13,15 above. Add patients 16–60
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, consultation_type, appointment_status, consultation_fee) VALUES
(16,7,'2024-05-01','09:00:00','General','Completed',800.00),
(17,7,'2024-05-02','09:30:00','General','Completed',800.00),
(18,7,'2024-05-03','10:00:00','General','Completed',800.00),
(19,7,'2024-05-04','10:30:00','General','Completed',800.00),
(20,7,'2024-05-05','11:00:00','General','Completed',800.00),
(21,7,'2024-05-06','09:00:00','General','Completed',800.00),
(22,7,'2024-05-07','09:30:00','General','Completed',800.00),
(23,7,'2024-05-08','10:00:00','General','Completed',800.00),
(24,7,'2024-05-09','10:30:00','General','Completed',800.00),
(25,7,'2024-05-10','11:00:00','General','Completed',800.00),
(26,7,'2024-05-11','09:00:00','General','Completed',800.00),
(27,7,'2024-05-12','09:30:00','General','Completed',800.00),
(28,7,'2024-05-13','10:00:00','General','Completed',800.00),
(29,7,'2024-05-14','10:30:00','General','Completed',800.00),
(30,7,'2024-05-15','11:00:00','General','Completed',800.00),
(31,7,'2024-05-16','09:00:00','General','Completed',800.00),
(32,7,'2024-05-17','09:30:00','General','Completed',800.00),
(33,7,'2024-05-18','10:00:00','General','Completed',800.00),
(34,7,'2024-05-19','10:30:00','General','Completed',800.00),
(35,7,'2024-05-20','11:00:00','General','Completed',800.00),
(36,7,'2024-05-21','09:00:00','General','Completed',800.00),
(37,7,'2024-05-22','09:30:00','General','Completed',800.00),
(38,7,'2024-05-23','10:00:00','General','Completed',800.00),
(39,7,'2024-05-24','10:30:00','General','Completed',800.00),
(40,7,'2024-05-25','11:00:00','General','Completed',800.00),
(41,7,'2024-05-26','09:00:00','General','Completed',800.00),
(42,7,'2024-05-27','09:30:00','General','Completed',800.00),
(43,7,'2024-05-28','10:00:00','General','Completed',800.00),
(44,7,'2024-05-29','10:30:00','General','Completed',800.00),
(45,7,'2024-05-30','11:00:00','General','Completed',800.00),
(46,7,'2024-06-01','09:00:00','General','Completed',800.00),
(47,7,'2024-06-02','09:30:00','General','Completed',800.00),
(48,7,'2024-06-03','10:00:00','General','Completed',800.00),
(49,7,'2024-06-04','10:30:00','General','Completed',800.00),
(50,7,'2024-06-05','11:00:00','General','Completed',800.00),
(51,7,'2024-06-06','09:00:00','General','Completed',800.00),
(52,7,'2024-06-07','09:30:00','General','Completed',800.00),
(53,7,'2024-06-08','10:00:00','General','Completed',800.00),
(54,7,'2024-06-09','10:30:00','General','Completed',800.00),
(55,7,'2024-06-10','11:00:00','General','Completed',800.00),
(56,7,'2024-06-11','09:00:00','General','Completed',800.00),
(57,7,'2024-06-12','09:30:00','General','Completed',800.00),
(58,7,'2024-06-13','10:00:00','General','Completed',800.00),
(59,7,'2024-06-14','10:30:00','General','Completed',800.00),
(60,7,'2024-06-15','11:00:00','General','Completed',800.00),
-- A few more to push count well above 50 (add patients 4,5,7,9,12,14 who already exist via other doctors)
(4,7,'2024-06-16','09:00:00','General','Completed',800.00),
(5,7,'2024-06-17','09:30:00','General','Completed',800.00),
(7,7,'2024-06-18','10:00:00','General','Completed',800.00),
(9,7,'2024-06-19','10:30:00','General','Completed',800.00),
(12,7,'2024-06-20','11:00:00','General','Completed',800.00),
(14,7,'2024-06-21','09:00:00','General','Completed',800.00);

-- Some recent/scheduled appointments for today's dashboard
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, consultation_type, appointment_status, consultation_fee) VALUES
(1,1,CURDATE(),'09:00:00','Follow-up','Scheduled',1200.00),
(2,3,CURDATE(),'09:30:00','Consultation','Scheduled',1500.00),
(3,5,CURDATE(),'10:00:00','General','Scheduled',1800.00),
(4,7,CURDATE(),'10:30:00','General','Scheduled',800.00),
(5,2,CURDATE(),'11:00:00','Follow-up','Scheduled',1100.00),
(6,9,CURDATE(),'11:30:00','General','Scheduled',900.00),
(7,11,CURDATE(),'14:00:00','Consultation','Scheduled',1000.00),
(8,13,CURDATE(),'14:30:00','Emergency','Scheduled',2000.00),
(9,4,CURDATE(),'15:00:00','Follow-up','Scheduled',1400.00),
(10,6,CURDATE(),'15:30:00','General','Scheduled',1600.00);

-- ============================================================
-- ADMISSIONS  (10 active + 5 historical)
-- ============================================================
INSERT INTO admissions (patient_id, admission_date, expected_discharge_date, actual_discharge_date, reason_for_admission, admission_status) VALUES
(1, '2024-11-10', '2024-11-17', NULL,         'Chest pain and shortness of breath',   'Active'),
(2, '2024-11-12', '2024-11-19', NULL,         'Severe migraine with vomiting',         'Active'),
(3, '2024-11-15', '2024-11-22', NULL,         'Fractured right femur post RTA',        'Active'),
(4, '2024-11-18', '2024-11-25', NULL,         'Uncontrolled hypertension',             'Active'),
(5, '2024-11-20', '2024-11-27', NULL,         'Acute appendicitis (post-operative)',   'Active'),
(6, '2024-11-22', '2024-11-29', NULL,         'Viral encephalitis',                    'Active'),
(7, '2024-11-23', '2024-11-30', NULL,         'Cellulitis of lower limb',              'Active'),
(8, '2024-11-24', '2024-12-01', NULL,         'Diabetic ketoacidosis',                 'Active'),
(9, '2024-11-25', '2024-12-02', NULL,         'Trauma — road traffic accident',        'Active'),
(10,'2024-11-26', '2024-12-03', NULL,         'Spinal disc herniation',                'Active'),
-- discharged
(11,'2024-10-01', '2024-10-08', '2024-10-07', 'Pneumonia',                             'Discharged'),
(12,'2024-10-05', '2024-10-12', '2024-10-11', 'Urinary tract infection',               'Discharged'),
(13,'2024-10-10', '2024-10-17', '2024-10-15', 'Acute gastroenteritis',                 'Discharged'),
(14,'2024-10-15', '2024-10-22', '2024-10-20', 'Malaria',                               'Discharged'),
(15,'2024-10-20', '2024-10-27', '2024-10-25', 'Dengue fever',                          'Discharged');

-- ============================================================
-- ROOM ALLOCATIONS
-- ============================================================
INSERT INTO room_allocations (admission_id, room_id, allocation_start_date, allocation_end_date, transfer_reason) VALUES
(1,  4,  '2024-11-10', NULL,         NULL),
(2,  7,  '2024-11-12', NULL,         NULL),
(3,  9,  '2024-11-15', NULL,         NULL),
(4,  2,  '2024-11-18', NULL,         NULL),
(5,  14, '2024-11-20', NULL,         NULL),
(6,  24, '2024-11-22', NULL,         NULL),
(7,  19, '2024-11-23', NULL,         NULL),
(8,  25, '2024-11-24', NULL,         NULL),
(9,  25, '2024-11-25', NULL,         NULL),   -- shared ICU different patient not really; adjust
(10, 3,  '2024-11-26', NULL,         NULL),
-- discharged room allocations
(11, 1,  '2024-10-01', '2024-10-07', NULL),
(12, 5,  '2024-10-05', '2024-10-11', NULL),
-- transfer example for admission 13
(13, 6,  '2024-10-10', '2024-10-13', 'Patient required closer monitoring'),
(13, 8,  '2024-10-13', '2024-10-15', NULL),
(14, 10, '2024-10-15', '2024-10-20', NULL),
(15, 11, '2024-10-20', '2024-10-25', NULL);

-- ============================================================
-- DIAGNOSES
-- ============================================================
INSERT INTO diagnoses (patient_id, doctor_id, diagnosis_date, diagnosis_description, severity) VALUES
(1,  1,  '2024-01-10', 'Coronary artery disease with stable angina',   'Moderate'),
(2,  4,  '2024-02-18', 'Chronic migraine with aura',                   'Moderate'),
(3,  5,  '2024-02-20', 'Osteoarthritis of right knee',                 'Moderate'),
(4,  3,  '2024-01-16', 'Essential hypertension stage 2',               'Severe'),
(5,  1,  '2024-01-18', 'Atrial fibrillation',                          'Severe'),
(6,  3,  '2024-01-20', 'Epilepsy — generalized tonic-clonic seizures', 'Moderate'),
(7,  2,  '2024-01-22', 'Hypertrophic cardiomyopathy',                  'Critical'),
(8,  7,  '2024-01-24', 'Type 2 diabetes mellitus',                     'Moderate'),
(9,  12, '2024-01-26', 'Psoriasis vulgaris',                           'Moderate'),
(10, 1,  '2024-01-28', 'Myocardial infarction (NSTEMI)',               'Critical'),
(11, 9,  '2024-01-30', 'Acute pharyngitis',                            'Mild'),
(12, 4,  '2024-02-01', 'Parkinson disease — early stage',              'Moderate'),
(13, 7,  '2024-02-03', 'Hypothyroidism',                               'Mild'),
(14, 10, '2024-02-05', 'Recurrent otitis media',                       'Mild'),
(15, 14, '2024-02-07', 'Polytrauma — MVA',                             'Critical'),
(16, 7,  '2024-05-01', 'Acute bronchitis',                             'Mild'),
(17, 7,  '2024-05-02', 'Allergic rhinitis',                            'Mild'),
(18, 7,  '2024-05-03', 'Iron deficiency anemia',                       'Mild'),
(19, 7,  '2024-05-04', 'Vitamin D deficiency',                         'Mild'),
(20, 7,  '2024-05-05', 'Dyspepsia',                                    'Mild');

-- ============================================================
-- PRESCRIPTIONS + ITEMS
-- ============================================================
INSERT INTO prescriptions (patient_id, doctor_id, prescription_date, notes) VALUES
(1,  1,  '2024-01-10', 'Post-diagnosis prescription for CAD'),
(2,  4,  '2024-02-18', 'Migraine management'),
(3,  5,  '2024-02-20', 'Pain management for OA knee'),
(4,  3,  '2024-01-16', 'Hypertension control'),
(5,  1,  '2024-01-18', 'Atrial fibrillation management'),
(6,  3,  '2024-01-20', 'Seizure prophylaxis'),
(7,  2,  '2024-01-22', 'Cardiomyopathy — symptom control'),
(8,  7,  '2024-01-24', 'Diabetes control'),
(9,  12, '2024-01-26', 'Psoriasis topical treatment'),
(10, 1,  '2024-01-28', 'Post-NSTEMI secondary prevention');

INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration) VALUES
(1,  1,  '75mg',   'Once daily',  '90 days'),
(1,  4,  '10mg',   'Once nightly','90 days'),
(1,  9,  '25mg',   'Twice daily', '90 days'),
(2,  5,  '1g',     'SOS',         '30 days'),
(2,  13, '300mg',  'Twice daily', '60 days'),
(3,  5,  '500mg',  'Thrice daily','30 days'),
(3,  19, '400mg',  'Twice daily', '14 days'),
(4,  3,  '5mg',    'Once daily',  '90 days'),
(4,  12, '5mg',    'Once daily',  '90 days'),
(5,  1,  '75mg',   'Once daily',  '180 days'),
(5,  11, '75mg',   'Once daily',  '180 days'),
(5,  15, '5mg',    'Once daily',  '180 days'),
(6,  13, '300mg',  'Twice daily', '180 days'),
(7,  9,  '25mg',   'Twice daily', '90 days'),
(7,  14, '40mg',   'Once daily',  '90 days'),
(8,  2,  '500mg',  'Twice daily', '180 days'),
(8,  16, '10 units','Once nightly','Ongoing'),
(9,  18, '10mg',   'Once daily',  '30 days'),
(10, 1,  '75mg',   'Once daily',  '365 days'),
(10, 4,  '40mg',   'Once nightly','365 days'),
(10, 11, '75mg',   'Once daily',  '365 days');

-- ============================================================
-- LAB RECORDS
-- ============================================================
INSERT INTO lab_records (patient_id, test_id, requested_by_doctor_id, test_date, test_result, result_status) VALUES
(1,  9,  1,  '2024-01-10', 'Sinus rhythm, ST depression V4-V6',  'Completed'),
(1,  10, 1,  '2024-01-11', 'EF 45%, mild LV dysfunction',        'Completed'),
(2,  1,  3,  '2024-02-15', 'Hb 11.2, WBC 7800, Plt 1.8L',       'Completed'),
(3,  14, 5,  '2024-02-20', 'T-score -2.3 (osteopenia)',           'Completed'),
(4,  1,  3,  '2024-01-16', 'Hb 13.5, WBC 8200',                  'Completed'),
(5,  9,  1,  '2024-01-18', 'AF rate 110 bpm',                     'Completed'),
(5,  17, 1,  '2024-01-18', 'INR 1.1',                             'Completed'),
(6,  12, 3,  '2024-01-21', 'Normal MRI, EEG needed',              'Completed'),
(7,  9,  2,  '2024-01-22', 'AF with high voltage QRS',            'Completed'),
(8,  3,  7,  '2024-01-24', 'Fasting glucose 210 mg/dL',           'Completed'),
(8,  4,  7,  '2024-01-24', 'HbA1c 10.2%',                        'Completed'),
(9,  15, 12, '2024-01-26', 'Multiple allergens positive',         'Completed'),
(10, 20, 1,  '2024-01-28', 'Troponin T 2.4 ng/mL (elevated)',     'Completed'),
(10, 19, 1,  '2024-01-28', 'D-Dimer 3.2 (elevated)',              'Completed'),
-- pending tests for dashboard
(11, 1,  9,  CURDATE(),    NULL, 'Requested'),
(12, 2,  4,  CURDATE(),    NULL, 'Requested'),
(13, 6,  7,  CURDATE(),    NULL, 'In Progress'),
(14, 5,  10, CURDATE(),    NULL, 'Requested'),
(15, 11, 13, CURDATE(),    NULL, 'In Progress'),
(16, 1,  7,  CURDATE(),    NULL, 'Requested'),
(17, 3,  7,  CURDATE(),    NULL, 'Requested');

-- ============================================================
-- PAYMENTS
-- ============================================================
INSERT INTO payments (patient_id, payment_date, amount, payment_mode, payment_status, service_type, appointment_id, description) VALUES
(1,  '2024-01-10', 1200.00, 'UPI',         'Paid',    'Appointment', 1,   'Consultation fee — Dr. Arvind Kapoor'),
(1,  '2024-01-11', 350.00,  'UPI',         'Paid',    'Laboratory',  NULL,'ECG test'),
(1,  '2024-01-11', 1500.00, 'Card',        'Paid',    'Laboratory',  NULL,'Echocardiogram'),
(2,  '2024-02-18', 1400.00, 'Cash',        'Paid',    'Appointment', 6,   'Consultation fee — Dr. Priya Nair'),
(3,  '2024-02-20', 800.00,  'UPI',         'Paid',    'Appointment', 10,  'Consultation fee — Dr. Mohan Sharma'),
(4,  '2024-01-16', 1500.00, 'Net Banking', 'Paid',    'Appointment', 12,  'Consultation fee — Dr. Rajan Verma'),
(5,  '2024-01-18', 1200.00, 'Card',        'Paid',    'Appointment', 15,  'Consultation fee — Dr. Arvind Kapoor'),
(6,  '2024-01-20', 1500.00, 'Cash',        'Paid',    'Appointment', 18,  'Consultation fee — Dr. Rajan Verma'),
(7,  '2024-01-22', 1100.00, 'UPI',         'Paid',    'Appointment', 22,  'Consultation fee — Dr. Sunita Mehta'),
(8,  '2024-01-24', 800.00,  'Cash',        'Paid',    'Appointment', 25,  'Consultation fee — Dr. Mohan Sharma'),
(9,  '2024-01-26', 950.00,  'Card',        'Paid',    'Appointment', 29,  'Consultation fee — Dr. Rohini Das'),
(10, '2024-01-28', 800.00,  'UPI',         'Paid',    'Appointment', 32,  'Consultation fee — Dr. Mohan Sharma'),
-- admission-related payments
(1,  '2024-11-10', 5000.00, 'Net Banking', 'Paid',    'Admission',   NULL,'ICU admission deposit'),
(2,  '2024-11-12', 2000.00, 'UPI',         'Paid',    'Admission',   NULL,'Admission deposit'),
(3,  '2024-11-15', 2000.00, 'Card',        'Paid',    'Admission',   NULL,'Admission deposit'),
(4,  '2024-11-18', 1200.00, 'Cash',        'Paid',    'Admission',   NULL,'Admission deposit'),
-- pending payments
(5,  CURDATE(),    1200.00, 'UPI',         'Pending', 'Appointment', NULL,'Today consultation'),
(6,  CURDATE(),    900.00,  'Cash',        'Pending', 'Appointment', NULL,'Today consultation'),
(7,  CURDATE(),    1000.00, 'Card',        'Pending', 'Appointment', NULL,'Today consultation'),
(8,  CURDATE(),    2000.00, 'UPI',         'Pending', 'Appointment', NULL,'Emergency consultation'),
-- room charges
(1,  '2024-11-15', 25000.00,'Net Banking', 'Paid',    'Room',        NULL,'5 days ICU charges'),
(2,  '2024-11-17', 8400.00, 'Card',        'Paid',    'Room',        NULL,'7 days private room'),
(3,  '2024-11-20', 4000.00, 'UPI',         'Paid',    'Room',        NULL,'5 days general ward');

SET FOREIGN_KEY_CHECKS = 1;
