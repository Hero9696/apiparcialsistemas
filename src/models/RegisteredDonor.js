const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class RegisteredDonor {
  
  // Crear nuevo donador registrado
  static async create(donorData) {
    try {
      const {
        email,
        username,
        password,
        firstName,
        lastName,
        country = 'Guatemala',
        zipCode = '01001',
        state = 'Guatemala',
        address = 'Sin dirección especificada',
        city = 'Guatemala',
        phone = null,
        mobile = null,
        title = null,
        unit = null
      } = donorData;

      // 1. Verificar que el email no exista
      const [existingEmail] = await pool.execute(`
        SELECT email_registereddonor FROM registereddonors 
        WHERE email_registereddonor = ?
      `, [email]);

      if (existingEmail.length > 0) {
        throw new Error('El email ya está registrado');
      }

      // 2. Verificar que el username no exista
      const [existingUsername] = await pool.execute(`
        SELECT username_registereddonor FROM registereddonors 
        WHERE username_registereddonor = ?
      `, [username]);

      if (existingUsername.length > 0) {
        throw new Error('El nombre de usuario ya está en uso');
      }

      // 3. Generar ID único alfanumérico
      const generatedId = this.generateUniqueId();

      // 4. Hash de la contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // 5. Insertar donador registrado
      const [result] = await pool.execute(`
        INSERT INTO registereddonors (
          id_registereddonor, email_registereddonor, username_registereddonor, 
          password_registereddonor, title_registereddonor, firstname_registereddonor, 
          lastname_registereddonor, country_registereddonor, zipcode_registereddonor,
          state_registereddonor, address_registereddonor, unit_registereddonor,
          city_registereddonor, phone_registereddonor, mobile_registereddonor,
          createdate_registereddonor, updatedate_registereddonor
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        generatedId, email, username, hashedPassword, title, firstName, lastName,
        country, zipCode, state, address, unit, city, phone, mobile
      ]);

      console.log('✅ Donador registrado exitosamente:', {
        id_registereddonor_int: result.insertId,
        id_registereddonor: generatedId,
        email, username
      });

      return {
        donorId: generatedId,
        donorIntId: result.insertId,
        email, username, firstName, lastName,
        success: true
      };

    } catch (error) {
      console.error('Error creating registered donor:', error);
      throw error;
    }
  }

  // Autenticar donador (login)
  static async authenticate(loginData) {
    try {
      const { emailOrUsername, password } = loginData;

      console.log('🔑 Intentando autenticar:', { emailOrUsername });

      // Buscar por email o username
      const [rows] = await pool.execute(`
        SELECT 
          id_registereddonor, id_registereddonor_int, email_registereddonor,
          username_registereddonor, password_registereddonor, firstname_registereddonor,
          lastname_registereddonor, phone_registereddonor, createdate_registereddonor
        FROM registereddonors 
        WHERE email_registereddonor = ? OR username_registereddonor = ?
      `, [emailOrUsername, emailOrUsername]);

      if (rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }

      const donor = rows[0];

      // Verificar contraseña
      const isValidPassword = await bcrypt.compare(password, donor.password_registereddonor);

      if (!isValidPassword) {
        throw new Error('Contraseña incorrecta');
      }

      console.log('✅ Autenticación exitosa:', {
        id: donor.id_registereddonor,
        email: donor.email_registereddonor,
        username: donor.username_registereddonor
      });

      // Retornar datos del donador sin la contraseña
      return {
        id: donor.id_registereddonor,
        id_int: donor.id_registereddonor_int,
        email: donor.email_registereddonor,
        username: donor.username_registereddonor,
        firstName: donor.firstname_registereddonor,
        lastName: donor.lastname_registereddonor,
        phone: donor.phone_registereddonor,
        registeredAt: donor.createdate_registereddonor,
        success: true
      };

    } catch (error) {
      console.error('Error authenticating donor:', error);
      throw error;
    }
  }

  // Obtener donador por ID
  static async getById(donorId) {
    try {
      const [rows] = await pool.execute(`
        SELECT 
          id_registereddonor, id_registereddonor_int, email_registereddonor,
          username_registereddonor, title_registereddonor, firstname_registereddonor,
          lastname_registereddonor, country_registereddonor, zipcode_registereddonor,
          state_registereddonor, address_registereddonor, unit_registereddonor,
          city_registereddonor, phone_registereddonor, mobile_registereddonor,
          createdate_registereddonor, updatedate_registereddonor
        FROM registereddonors 
        WHERE id_registereddonor = ?
      `, [donorId]);

      return rows[0] || null;

    } catch (error) {
      console.error('Error getting registered donor by ID:', error);
      throw error;
    }
  }

  // Generar ID único alfanumérico
  static generateUniqueId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'RD'; // RD = Registered Donor
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Obtener historial de donaciones del donador registrado
  static async getDonationHistory(donorId, limit = 10) {
    try {
      const [rows] = await pool.execute(`
        SELECT 
          d.*,
          CONCAT(COALESCE(p.firstname_patient, ''), ' ', COALESCE(p.lastname_patient, '')) as patient_name,
          p.age_patient,
          b.name_branch
        FROM donations d
        LEFT JOIN patients p ON d.id_patient_donations = p.id_patient
        LEFT JOIN branches b ON p.id_branch_patient = b.id_branch
        WHERE d.donor_type_donation = 'R' AND d.id_donor_donation = ?
        ORDER BY d.createdate_donation DESC
        LIMIT ?
      `, [donorId, limit]);

      return rows;

    } catch (error) {
      console.error('Error getting donation history:', error);
      throw error;
    }
  }

  // Obtener estadísticas del donador
  static async getDonorStats(donorId) {
    try {
      const [stats] = await pool.execute(`
        SELECT 
          COUNT(*) as total_donations,
          COALESCE(SUM(amount_donation), 0) as total_amount,
          COUNT(DISTINCT id_patient_donations) as patients_helped,
          MAX(createdate_donation) as last_donation_date,
          MIN(createdate_donation) as first_donation_date
        FROM donations 
        WHERE donor_type_donation = 'R' AND id_donor_donation = ?
      `, [donorId]);

      return stats[0];

    } catch (error) {
      console.error('Error getting donor stats:', error);
      throw error;
    }
  }
}

module.exports = RegisteredDonor;