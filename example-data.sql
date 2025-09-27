-- Script para insertar datos de ejemplo en la base de datos CADEP
-- Ejecuta este script después de crear las tablas

USE db_cadep;

-- Insertar estados
INSERT INTO states (name_state) VALUES 
('Activo'),
('Inactivo'),
('Pendiente'),
('Completado'),
('Cancelado');

-- Insertar departamentos de Guatemala (algunos ejemplos)
INSERT INTO departments (id_department, name_department) VALUES 
(1, 'Guatemala'),
(2, 'Quetzaltenango'),
(3, 'Sacatepéquez'),
(4, 'Chimaltenango'),
(5, 'Escuintla');

-- Insertar municipios
INSERT INTO municipalities (id_municipality, id_department_municipality, name_municipality) VALUES 
-- Guatemala
(1, 1, 'Guatemala'),
(2, 1, 'Mixco'),
(3, 1, 'Villa Nueva'),
(4, 1, 'Petapa'),
(5, 1, 'San José Pinula'),
-- Quetzaltenango
(6, 2, 'Quetzaltenango'),
(7, 2, 'Salcajá'),
(8, 2, 'Olintepeque'),
-- Sacatepéquez
(9, 3, 'Antigua Guatemala'),
(10, 3, 'Jocotenango'),
(11, 3, 'San Lucas Sacatepéquez'),
-- Chimaltenango
(12, 4, 'Chimaltenango'),
(13, 4, 'San Martín Jilotepeque'),
-- Escuintla
(14, 5, 'Escuintla'),
(15, 5, 'Santa Lucía Cotzumalguapa');

-- Insertar sucursales
INSERT INTO branches (name_branch, phone_branch, id_municipality_branch, id_department_branch, id_state_branch, idupdater_user_branch) VALUES 
('Sede Central Guatemala', '2234-5678', 1, 1, 1, 1),
('Sucursal Mixco', '2234-5679', 2, 1, 1, 1),
('Sucursal Quetzaltenango', '7765-4321', 6, 2, 1, 1),
('Sucursal Antigua', '7832-1234', 9, 3, 1, 1),
('Sucursal Chimaltenango', '7849-5678', 12, 4, 1, 1);

-- Insertar áreas de atención
INSERT INTO areas (name_area, description_area, duration_area, id_state_area, idupdater_user_area) VALUES 
('Fisioterapia', 'Área de fisioterapia y rehabilitación física para niños con discapacidades motoras', '01:00:00', 1, 1),
('Psicología', 'Área de atención psicológica y apoyo emocional para niños y familias', '00:45:00', 1, 1),
('Terapia Ocupacional', 'Terapia ocupacional para desarrollo de habilidades de la vida diaria', '00:50:00', 1, 1),
('Fonoaudiología', 'Terapia del habla y lenguaje para niños con problemas de comunicación', '00:40:00', 1, 1),
('Trabajo Social', 'Apoyo social y familiar, gestión de recursos y seguimiento', '00:30:00', 1, 1),
('Medicina General', 'Consultas médicas generales y seguimiento de salud', '00:30:00', 1, 1);

-- Insertar pacientes de ejemplo
INSERT INTO patients (
  id_patient, firstname_patient, middlename_patient, lastname_patient, secondlastname_patient,
  birthdate_patient, idbirth_department_patient, idbirth_municipality_patient, 
  age_patient, weight_patient, schooling_patient, phone_patient, 
  id_department_patient, id_municipality_patient, address_patient, 
  gender_patient, religion_patient, maritalstatus_patient, dependentfamily_patient, 
  reasonforconsultation_patient, referreddoctor_patient, 
  id_branch_patient, id_state_patient, idupdater_user_patient,
  photo_url_patient, status_patient
) VALUES 
-- Niñas
(1, 'María', 'José', 'González', 'López', '2016-03-15', 1, 1, 8, 25.5, 'Primaria', '1234-5678', 1, 1, 'Zona 1, Ciudad de Guatemala', 'Female', 'Católica', 'Soltero', 1, 'Dificultades motoras después de accidente', 'Dr. López Ramírez', 1, 1, 1, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400', 'available'),

(2, 'Ana', 'Lucía', 'Pérez', 'Morales', '2018-07-22', 1, 2, 6, 20.0, 'Preprimaria', '8765-4321', 1, 2, 'Zona 4, Mixco', 'Female', 'Católica', 'Soltero', 1, 'Retraso en el desarrollo del habla', 'Dra. Martínez', 2, 1, 1, 'https://images.unsplash.com/photo-1518288774672-b94e808873ff?w=400', 'available'),

(3, 'Sofía', 'Isabel', 'Rodríguez', 'García', '2017-12-03', 2, 6, 7, 22.3, 'Primaria', '5555-1111', 2, 6, 'Centro, Quetzaltenango', 'Female', 'Evangélica', 'Soltero', 1, 'Parálisis cerebral leve', 'Dr. Hernández', 3, 1, 1, 'https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?w=400', 'available'),

(4, 'Valentina', 'Grace', 'Castillo', 'Jiménez', '2019-04-18', 3, 9, 5, 18.7, 'Preprimaria', '3333-7777', 3, 9, 'Barrio San Sebastián, Antigua Guatemala', 'Female', 'Católica', 'Soltero', 1, 'Síndrome de Down', 'Dra. Flores', 4, 1, 1, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400', 'available'),

-- Niños
(5, 'Carlos', 'Andrés', 'López', 'Mendoza', '2016-09-10', 1, 1, 8, 28.1, 'Primaria', '9999-2222', 1, 1, 'Zona 7, Ciudad de Guatemala', 'Male', 'Católica', 'Soltero', 1, 'Autismo espectro leve', 'Dr. Vásquez', 1, 1, 1, 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=400', 'available'),

(6, 'Diego', 'Alexander', 'Morales', 'Cruz', '2018-01-25', 1, 3, 6, 21.5, 'Primaria', '6666-3333', 1, 3, 'Villa Nueva', 'Male', 'Evangélica', 'Soltero', 1, 'Déficit de atención', 'Dra. Sánchez', 1, 1, 1, 'https://images.unsplash.com/photo-1504446819509-72fbb6e5323b?w=400', 'available'),

(7, 'Mateo', 'José', 'Hernández', 'Ruiz', '2017-06-14', 4, 12, 7, 24.0, 'Primaria', '4444-8888', 4, 12, 'Centro, Chimaltenango', 'Male', 'Católica', 'Soltero', 1, 'Lesión medular parcial', 'Dr. Gómez', 5, 1, 1, 'https://images.unsplash.com/photo-1520155707862-5b32e10d351e?w=400', 'available'),

(8, 'Sebastián', 'David', 'García', 'Torres', '2019-11-08', 2, 7, 5, 19.2, 'Preprimaria', '7777-4444', 2, 7, 'Salcajá, Quetzaltenango', 'Male', 'Católica', 'Soltero', 1, 'Hipoacusia bilateral', 'Dra. Morales', 3, 1, 1, 'https://images.unsplash.com/photo-1542103749-8ef59b94f47e?w=400', 'available'),

-- Más casos diversos
(9, 'Isabella', 'María', 'Fuentes', 'Alvarez', '2020-02-29', 5, 14, 4, 16.8, 'Preprimaria', '2222-9999', 5, 14, 'Escuintla', 'Female', 'Católica', 'Soltero', 1, 'Retraso global del desarrollo', 'Dr. Castañeda', 1, 1, 1, 'https://images.unsplash.com/photo-1516627145497-ae4157b4a3d8?w=400', 'available'),

(10, 'Gabriel', 'Emilio', 'Vásquez', 'Herrera', '2015-12-12', 1, 4, 9, 30.5, 'Primaria', '8888-5555', 1, 4, 'Petapa', 'Male', 'Evangélica', 'Soltero', 1, 'Espina bífida', 'Dra. Ramírez', 1, 1, 1, 'https://images.unsplash.com/photo-1519757043093-285fcb5b5a8a?w=400', 'available');

-- Insertar relaciones paciente-área (algunos pacientes en múltiples áreas)
INSERT INTO patientareas (id_patient_patientarea, id_area_patientarea, idupdater_user_patientarea) VALUES 
-- María - Fisioterapia y Psicología
(1, 1, 1),
(1, 2, 1),
-- Ana - Fonoaudiología y Psicología
(2, 4, 1),
(2, 2, 1),
-- Sofía - Fisioterapia y Terapia Ocupacional
(3, 1, 1),
(3, 3, 1),
-- Valentina - Terapia Ocupacional, Fonoaudiología y Trabajo Social
(4, 3, 1),
(4, 4, 1),
(4, 5, 1),
-- Carlos - Psicología y Terapia Ocupacional
(5, 2, 1),
(5, 3, 1),
-- Diego - Psicología
(6, 2, 1),
-- Mateo - Fisioterapia y Medicina General
(7, 1, 1),
(7, 6, 1),
-- Sebastián - Fonoaudiología y Psicología
(8, 4, 1),
(8, 2, 1),
-- Isabella - Trabajo Social y Medicina General
(9, 5, 1),
(9, 6, 1),
-- Gabriel - Fisioterapia, Medicina General y Trabajo Social
(10, 1, 1),
(10, 6, 1),
(10, 5, 1);

-- Insertar algunos donadores de ejemplo (serán útiles para el día 3)
INSERT INTO donors (
  email_donor, firstname_donor, lastname_donor, country_donor, 
  zipcode_donor, state_donor, address_donor, city_donor, phone_donor
) VALUES 
('juan.lopez@email.com', 'Juan', 'López', 'Guatemala', '01001', 'Guatemala', 'Zona 10', 'Guatemala', '2234-5678'),
('maria.garcia@email.com', 'María', 'García', 'Guatemala', '09001', 'Quetzaltenango', 'Centro', 'Quetzaltenango', '7765-4321'),
('carlos.mendez@email.com', 'Carlos', 'Méndez', 'Guatemala', '03001', 'Sacatepéquez', 'Antigua Guatemala', 'Antigua Guatemala', '7832-1111'),
('ana.rodriguez@email.com', 'Ana', 'Rodríguez', 'Guatemala', '01001', 'Guatemala', 'Zona 9', 'Guatemala', '2345-6789'),
('jose.hernandez@email.com', 'José', 'Hernández', 'Guatemala', '04001', 'Chimaltenango', 'Centro', 'Chimaltenango', '7849-2222'),
('lucia.morales@email.com', 'Lucía', 'Morales', 'Guatemala', '05001', 'Escuintla', 'Centro', 'Escuintla', '7888-3333');

-- Insertar algunos donadores registrados de ejemplo
INSERT INTO registereddonors (
  email_registereddonor, username_registereddonor, password_registereddonor,
  firstname_registereddonor, lastname_registereddonor, country_registereddonor,
  zipcode_registereddonor, state_registereddonor, address_registereddonor, city_registereddonor, phone_registereddonor
) VALUES 
('donador1@cadep.com', 'donador_regular1', '$2b$12$LQv3c1yqBTJsJ9nE8sjBvOXT3pFvXf.6j1nPu7S1P5yChZWrJd0Wq', 'Roberto', 'Vásquez', 'Guatemala', '01001', 'Guatemala', 'Zona 14', 'Guatemala', '2456-7890'),
('donador2@cadep.com', 'benefactor_cadep', '$2b$12$LQv3c1yqBTJsJ9nE8sjBvOXT3pFvXf.6j1nPu7S1P5yChZWrJd0Wq', 'Sandra', 'Flores', 'Guatemala', '01001', 'Guatemala', 'Zona 15', 'Guatemala', '2567-8901');

-- Insertar donaciones variadas de ejemplo
INSERT INTO donations (
  donor_type_donation, id_donor_donation, amount_donation, currency_donation,
  paymentmethod_donation, transactionid_donation, notes_donation, id_patient_donations
) VALUES 
-- Donaciones a pacientes específicos
('S', 'S1', 50.00, 'USD', 'Credit Card', 'TXN-1701234567890-ABC123', 'Donación para terapias de María', 1),
('S', 'S2', 25.00, 'USD', 'PayPal', 'TXN-1701234567891-DEF456', 'Apoyo mensual para Ana', 2),
('S', 'S3', 75.00, 'USD', 'Credit Card', 'TXN-1701234567892-GHI789', 'Para rehabilitación de Sofía', 3),
('S', 'S4', 100.00, 'USD', 'Bank Transfer', 'TXN-1701234567893-JKL012', 'Donación especial para Valentina', 4),
('S', 'S5', 35.00, 'USD', 'Credit Card', 'TXN-1701234567894-MNO345', 'Apoyo terapéutico para Carlos', 5),
('S', 'S6', 60.00, 'USD', 'Mobile Payment', 'TXN-1701234567895-PQR678', 'Para Diego', 6),
('R', 'R1', 150.00, 'USD', 'Credit Card', 'TXN-1701234567896-STU901', 'Donación mensual de Roberto para Mateo', 7),
('R', 'R2', 200.00, 'USD', 'Bank Transfer', 'TXN-1701234567897-VWX234', 'Apoyo especial para Sebastián', 8),

-- Donaciones generales a CADEP
('S', 'S1', 100.00, 'USD', 'Bank Transfer', 'TXN-1701234567898-YZA567', 'Donación general mensual', NULL),
('S', 'S2', 45.00, 'USD', 'Credit Card', 'TXN-1701234567899-BCD890', 'Apoyo a la fundación', NULL),
('S', 'S3', 80.00, 'USD', 'PayPal', 'TXN-1701234567900-EFG123', 'Para gastos operativos', NULL),
('S', 'S4', 120.00, 'USD', 'Credit Card', 'TXN-1701234567901-HIJ456', 'Donación general', NULL),
('R', 'R1', 250.00, 'USD', 'Bank Transfer', 'TXN-1701234567902-KLM789', 'Donación anual de Roberto', NULL),
('R', 'R2', 300.00, 'USD', 'Wire Transfer', 'TXN-1701234567903-NOP012', 'Contribución especial de Sandra', NULL),

-- Más donaciones específicas para pacientes
('S', 'S1', 40.00, 'USD', 'Credit Card', 'TXN-1701234567904-QRS345', 'Segunda donación para María', 1),
('S', 'S5', 85.00, 'USD', 'PayPal', 'TXN-1701234567905-TUV678', 'Para equipo médico de Isabella', 9),
('S', 'S6', 95.00, 'USD', 'Credit Card', 'TXN-1701234567906-WXY901', 'Apoyo para Gabriel', 10),
('R', 'R1', 175.00, 'USD', 'Credit Card', 'TXN-1701234567907-ZAB234', 'Donación trimestral para Ana', 2),

-- Donaciones con diferentes métodos de pago
('S', 'S2', 30.00, 'USD', 'Mobile Payment', 'TXN-1701234567908-CDE567', 'Pago móvil de prueba', NULL),
('S', 'S3', 55.00, 'USD', 'Debit Card', 'TXN-1701234567909-FGH890', 'Donación con tarjeta de débito', 3),
('S', 'S4', 70.00, 'USD', 'Wire Transfer', 'TXN-1701234567910-IJK123', 'Transferencia internacional', NULL),

-- Donaciones de alto valor
('R', 'R2', 500.00, 'USD', 'Wire Transfer', 'TXN-1701234567911-LMN456', 'Donación especial de alto valor', NULL),
('S', 'S1', 400.00, 'USD', 'Bank Transfer', 'TXN-1701234567912-OPQ789', 'Gran donación para equipamiento', NULL),

-- Donaciones recientes (últimos días)
('S', 'S3', 25.00, 'USD', 'Credit Card', 'TXN-1701234567913-RST012', 'Donación reciente', 1),
('S', 'S4', 35.00, 'USD', 'PayPal', 'TXN-1701234567914-UVW345', 'Apoyo de esta semana', 5),
('R', 'R1', 125.00, 'USD', 'Credit Card', 'TXN-1701234567915-XYZ678', 'Donación de hoy', NULL);

-- Actualizar algunas donaciones con fechas específicas para testing
UPDATE donations SET createdate_donation = '2024-12-01 10:30:00' WHERE id_donation = 1;
UPDATE donations SET createdate_donation = '2024-12-02 14:15:00' WHERE id_donation = 2;
UPDATE donations SET createdate_donation = '2024-12-03 09:20:00' WHERE id_donation = 3;
UPDATE donations SET createdate_donation = '2024-12-05 16:45:00' WHERE id_donation = 4;
UPDATE donations SET createdate_donation = '2024-12-08 11:30:00' WHERE id_donation = 5;
UPDATE donations SET createdate_donation = DATE_SUB(NOW(), INTERVAL 1 DAY) WHERE id_donation >= 20;
UPDATE donations SET createdate_donation = DATE_SUB(NOW(), INTERVAL 2 HOUR) WHERE id_donation >= 24;

-- Mensaje de confirmación
SELECT 'Datos de ejemplo insertados correctamente. ¡La API está lista para usar!' as mensaje;