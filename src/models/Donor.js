const { pool } = require('../config/database');

class Donor {

  // Obtener todos los donadores con filtros
  static async getAll(filters = {}) {
    try {
      const {
        active,
        country,
        withStats,
        dateFrom,
        dateTo,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          d.id_donor,
          d.firstname_donor,
          d.lastname_donor,
          d.email_donor,
          d.phone_donor,
          d.country_donor,
          d.createdate_donor,
          d.updatedate_donor
          
          ${withStats ? `,
          COALESCE(donor_stats.total_donations, 0) as total_donations,
          COALESCE(donor_stats.total_amount_donated, 0) as total_amount_donated,
          COALESCE(donor_stats.first_donation_date, NULL) as first_donation_date,
          COALESCE(donor_stats.last_donation_date, NULL) as last_donation_date,
          COALESCE(donor_stats.avg_donation_amount, 0) as avg_donation_amount,
          COALESCE(donor_stats.patients_helped, 0) as patients_helped,
          COALESCE(donor_stats.active_sponsorships, 0) as active_sponsorships
          ` : ''}
          
        FROM donors d
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount_donated,
            MIN(don.createdate_donation) as first_donation_date,
            MAX(don.createdate_donation) as last_donation_date,
            AVG(don.amount_donation) as avg_donation_amount,
            COUNT(DISTINCT don.id_patient_donations) as patients_helped,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships
          FROM donations don
          LEFT JOIN sponsorships sp ON don.id_donor_donation = sp.id_donor_sponsorship
          WHERE don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats ON d.id_donor = donor_stats.id_donor_donation
        ` : ''}
        
        WHERE 1=1
      `;

      const params = [];

      // Filtros
      if (country) {
        query += ` AND d.country_donor = ?`;
        params.push(country);
      }

      if (dateFrom) {
        query += ` AND d.createdate_donor >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND d.createdate_donor <= ?`;
        params.push(dateTo);
      }

      // Ordenamiento
      query += ` ORDER BY d.createdate_donor DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM donors WHERE 1=1`;
      const countParams = [];

      if (country) {
        countQuery += ` AND country_donor = ?`;
        countParams.push(country);
      }
      if (dateFrom) {
        countQuery += ` AND createdate_donor >= ?`;
        countParams.push(dateFrom);
      }
      if (dateTo) {
        countQuery += ` AND createdate_donor <= ?`;
        countParams.push(dateTo);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [donors] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Donadores obtenidos:', { 
        count: donors.length, 
        total: countResult[0].total 
      });

      return {
        donors: donors.map(donor => this.formatDonor(donor)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo donadores:', error);
      throw error;
    }
  }

  // Obtener donador por ID con información completa
  static async getById(id, options = {}) {
    try {
      const { withDonations, withStats } = options;

      let query = `
        SELECT 
          d.*
          
          ${withStats ? `,
          COALESCE(donor_stats.total_donations, 0) as total_donations,
          COALESCE(donor_stats.total_amount_donated, 0) as total_amount_donated,
          COALESCE(donor_stats.first_donation_date, NULL) as first_donation_date,
          COALESCE(donor_stats.last_donation_date, NULL) as last_donation_date,
          COALESCE(donor_stats.avg_donation_amount, 0) as avg_donation_amount,
          COALESCE(donor_stats.patients_helped, 0) as patients_helped,
          COALESCE(donor_stats.active_sponsorships, 0) as active_sponsorships,
          COALESCE(donor_stats.general_donations, 0) as general_donations,
          COALESCE(donor_stats.patient_specific_donations, 0) as patient_specific_donations
          ` : ''}
          
        FROM donors d
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount_donated,
            MIN(don.createdate_donation) as first_donation_date,
            MAX(don.createdate_donation) as last_donation_date,
            AVG(don.amount_donation) as avg_donation_amount,
            COUNT(DISTINCT don.id_patient_donations) as patients_helped,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
            SUM(CASE WHEN don.type_donation = 'general' THEN 1 ELSE 0 END) as general_donations,
            SUM(CASE WHEN don.type_donation = 'patient' THEN 1 ELSE 0 END) as patient_specific_donations
          FROM donations don
          LEFT JOIN sponsorships sp ON don.id_donor_donation = sp.id_donor_sponsorship
          WHERE don.id_donor_donation = ? AND don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats ON d.id_donor = donor_stats.id_donor_donation
        ` : ''}
        
        WHERE d.id_donor = ?
      `;

      const params = withStats ? [id, id] : [id];
      const [rows] = await pool.execute(query, params);

      if (rows.length === 0) {
        return null;
      }

      let donor = this.formatDonor(rows[0]);

      // Obtener donaciones recientes si se solicita
      if (withDonations) {
        const donations = await this.getDonations(id, { limit: 5, offset: 0 });
        donor.recentDonations = donations.donations || donations;
      }

      console.log('✅ Donador obtenido por ID:', { 
        id, 
        name: `${donor.name} ${donor.lastName || ''}`.trim() 
      });

      return donor;

    } catch (error) {
      console.error('Error obteniendo donador por ID:', error);
      throw error;
    }
  }

  // Crear nuevo donador
  static async create(donorData) {
    try {
      const {
        name,
        lastname = '',
        email,
        phone = null,
        country = 'Guatemala',
        zipcode = '01001',
        state = 'Guatemala',
        address = 'Sin dirección especificada',
        city = 'Guatemala',
        message = null
      } = donorData;

      // Verificar si el email ya existe
      const [existingDonor] = await pool.execute(`
        SELECT id_donor FROM donors WHERE email_donor = ?
      `, [email]);

      if (existingDonor.length > 0) {
        throw new Error('Ya existe un donador con este email');
      }

      const query = `
        INSERT INTO donors (
          firstname_donor, lastname_donor, email_donor, phone_donor, 
          country_donor, zipcode_donor, state_donor, address_donor, city_donor,
          createdate_donor, updatedate_donor
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;

      const [result] = await pool.execute(query, [
        name, lastname, email, phone, country, zipcode, state, address, city
      ]);

      console.log('✅ Donador creado exitosamente:', { 
        id: result.insertId, 
        name, 
        email 
      });

      return {
        donorId: result.insertId,
        name,
        lastname,
        email,
        success: true
      };

    } catch (error) {
      console.error('Error creando donador:', error);
      throw error;
    }
  }

  // Actualizar donador
  static async update(donorId, updateData) {
    try {
      const {
        name,
        lastname,
        email,
        phone,
        country,
        message
      } = updateData;

      // Si se actualiza el email, verificar que no exista
      if (email) {
        const [existingDonor] = await pool.execute(`
          SELECT id_donor FROM donors 
          WHERE email_donor = ? AND id_donor != ?
        `, [email, donorId]);

        if (existingDonor.length > 0) {
          throw new Error('Ya existe otro donador con este email');
        }
      }

      let query = `UPDATE donors SET updatedate_donor = NOW()`;
      const params = [];

      // Construir query dinámicamente
      if (name !== undefined) {
        query += `, firstname_donor = ?`;
        params.push(name);
      }
      if (lastname !== undefined) {
        query += `, lastname_donor = ?`;
        params.push(lastname);
      }
      if (email !== undefined) {
        query += `, email_donor = ?`;
        params.push(email);
      }
      if (phone !== undefined) {
        query += `, phone_donor = ?`;
        params.push(phone);
      }
      if (country !== undefined) {
        query += `, country_donor = ?`;
        params.push(country);
      }
      query += ` WHERE id_donor = ?`;
      params.push(donorId);

      const [result] = await pool.execute(query, params);

      console.log('✅ Donador actualizado:', { id: donorId, affected: result.affectedRows });

      return result.affectedRows > 0;

    } catch (error) {
      console.error('Error actualizando donador:', error);
      throw error;
    }
  }

  // Obtener donaciones de un donador
  static async getDonations(donorId, filters = {}) {
    try {
      const {
        dateFrom,
        dateTo,
        type,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          don.*,
          CONCAT(COALESCE(p.firstname_patient, ''), ' ', COALESCE(p.lastname_patient, '')) as patient_name,
          p.age_patient,
          b.name_branch,
          a.name_area
        FROM donations don
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        LEFT JOIN branches b ON p.id_branch_patient = b.id_branch
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        WHERE don.id_donor_donation = ? AND don.donor_type_donation = 'S'
      `;

      const params = [donorId];

      // Filtros adicionales
      if (dateFrom) {
        query += ` AND don.createdate_donation >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND don.createdate_donation <= ?`;
        params.push(dateTo);
      }

      if (type) {
        query += ` AND don.type_donation = ?`;
        params.push(type);
      }

      query += ` ORDER BY don.createdate_donation DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM donations WHERE id_donor_donation = ? AND donor_type_donation = 'S'`;
      const countParams = [donorId];

      if (dateFrom) {
        countQuery += ` AND createdate_donation >= ?`;
        countParams.push(dateFrom);
      }
      if (dateTo) {
        countQuery += ` AND createdate_donation <= ?`;
        countParams.push(dateTo);
      }
      if (type) {
        countQuery += ` AND type_donation = ?`;
        countParams.push(type);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [donations] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Donaciones del donador obtenidas:', { 
        donorId, 
        count: donations.length 
      });

      return {
        donations: donations.map(donation => ({
          id: donation.id_donation,
          amount: parseFloat(donation.amount_donation),
          currency: donation.currency_donation,
          type: donation.type_donation,
          paymentMethod: donation.payment_method_donation,
          notes: donation.notes_donation,
          status: donation.status_donation,
          donationDate: donation.createdate_donation,
          patient: donation.patient_name ? {
            name: donation.patient_name,
            age: donation.age_patient,
            branch: donation.name_branch,
            area: donation.name_area
          } : null
        })),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo donaciones del donador:', error);
      throw error;
    }
  }

  // Obtener estadísticas de un donador
  static async getStats(donorId) {
    try {
      const query = `
        SELECT 
          COUNT(don.id_donation) as total_donations,
          COALESCE(SUM(don.amount_donation), 0) as total_amount_donated,
          COALESCE(AVG(don.amount_donation), 0) as avg_donation_amount,
          MIN(don.createdate_donation) as first_donation_date,
          MAX(don.createdate_donation) as last_donation_date,
          COUNT(DISTINCT don.id_patient_donations) as patients_helped,
          
          -- Distribución por tipo
          SUM(CASE WHEN don.type_donation = 'general' THEN 1 ELSE 0 END) as general_donations,
          SUM(CASE WHEN don.type_donation = 'patient' THEN 1 ELSE 0 END) as patient_donations,
          
          -- Distribución por método de pago
          SUM(CASE WHEN don.payment_method_donation = 'credit_card' THEN 1 ELSE 0 END) as credit_card_donations,
          SUM(CASE WHEN don.payment_method_donation = 'bank_transfer' THEN 1 ELSE 0 END) as bank_transfer_donations,
          SUM(CASE WHEN don.payment_method_donation = 'cash' THEN 1 ELSE 0 END) as cash_donations,
          
          -- Donaciones por mes (últimos 12 meses)
          SUM(CASE WHEN don.createdate_donation >= DATE_SUB(NOW(), INTERVAL 12 MONTH) THEN 1 ELSE 0 END) as donations_last_12_months,
          SUM(CASE WHEN don.createdate_donation >= DATE_SUB(NOW(), INTERVAL 6 MONTH) THEN 1 ELSE 0 END) as donations_last_6_months,
          SUM(CASE WHEN don.createdate_donation >= DATE_SUB(NOW(), INTERVAL 3 MONTH) THEN 1 ELSE 0 END) as donations_last_3_months,
          
          -- Apadrinamientos
          COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
          COUNT(DISTINCT sp.id_sponsorship) as total_sponsorships
          
        FROM donations don
        LEFT JOIN sponsorships sp ON don.id_donor_donation = sp.id_donor_sponsorship
        WHERE don.id_donor_donation = ? AND don.donor_type_donation = 'S'
      `;

      const [stats] = await pool.execute(query, [donorId]);

      // Obtener distribución por área
      const [areaDistribution] = await pool.execute(`
        SELECT 
          a.name_area,
          COUNT(don.id_donation) as donation_count,
          SUM(don.amount_donation) as total_amount
        FROM donations don
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        WHERE don.id_donor_donation = ? AND don.donor_type_donation = 'S'
          AND a.name_area IS NOT NULL
        GROUP BY a.id_area, a.name_area
        ORDER BY donation_count DESC
        LIMIT 5
      `, [donorId]);

      console.log('✅ Estadísticas del donador obtenidas:', { donorId });

      return {
        ...stats[0],
        areaDistribution,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas del donador:', error);
      throw error;
    }
  }

  // Buscar donadores
  static async search(searchParams) {
    try {
      const {
        query: searchQuery,
        country,
        dateFrom,
        dateTo,
        limit = 20,
        offset = 0
      } = searchParams;

      let query = `
        SELECT 
          d.*,
          COALESCE(donor_stats.total_donations, 0) as total_donations,
          COALESCE(donor_stats.total_amount_donated, 0) as total_amount_donated,
          
          -- Relevancia de búsqueda
          (
            CASE WHEN d.firstname_donor LIKE ? THEN 3 ELSE 0 END +
            CASE WHEN d.lastname_donor LIKE ? THEN 3 ELSE 0 END +
            CASE WHEN d.email_donor LIKE ? THEN 2 ELSE 0 END
          ) as search_relevance
          
        FROM donors d
        LEFT JOIN (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount_donated
          FROM donations don
          WHERE don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats ON d.id_donor = donor_stats.id_donor_donation
        
        WHERE (
          d.firstname_donor LIKE ? OR 
          d.lastname_donor LIKE ? OR 
          d.email_donor LIKE ?
        )
      `;

      const searchTerm = `%${searchQuery}%`;
      const params = [
        // Para relevancia
        searchTerm, searchTerm, searchTerm,
        // Para WHERE
        searchTerm, searchTerm, searchTerm
      ];

      // Filtros adicionales
      if (country) {
        query += ` AND d.country_donor = ?`;
        params.push(country);
      }

      if (dateFrom) {
        query += ` AND d.createdate_donor >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND d.createdate_donor <= ?`;
        params.push(dateTo);
      }

      query += ` ORDER BY search_relevance DESC, d.createdate_donor DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM donors WHERE (
        firstname_donor LIKE ? OR lastname_donor LIKE ? OR email_donor LIKE ?
      )`;
      const countParams = [searchTerm, searchTerm, searchTerm];

      if (country) {
        countQuery += ` AND country_donor = ?`;
        countParams.push(country);
      }
      if (dateFrom) {
        countQuery += ` AND createdate_donor >= ?`;
        countParams.push(dateFrom);
      }
      if (dateTo) {
        countQuery += ` AND createdate_donor <= ?`;
        countParams.push(dateTo);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [donors] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Búsqueda de donadores completada:', { 
        query: searchQuery, 
        results: donors.length 
      });

      return {
        donors: donors.map(donor => this.formatDonor(donor)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error en búsqueda de donadores:', error);
      throw error;
    }
  }

  // Obtener donadores por país
  static async getByCountry(country, filters = {}) {
    try {
      const { withStats, limit = 20, offset = 0 } = filters;

      let query = `
        SELECT 
          d.*
          
          ${withStats ? `,
          COALESCE(donor_stats.total_donations, 0) as total_donations,
          COALESCE(donor_stats.total_amount_donated, 0) as total_amount_donated,
          COALESCE(donor_stats.last_donation_date, NULL) as last_donation_date
          ` : ''}
          
        FROM donors d
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount_donated,
            MAX(don.createdate_donation) as last_donation_date
          FROM donations don
          WHERE don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats ON d.id_donor = donor_stats.id_donor_donation
        ` : ''}
        
        WHERE d.country_donor = ?
        ORDER BY d.createdate_donor DESC
        LIMIT ? OFFSET ?
      `;

      const [donors] = await pool.execute(query, [country, limit, offset]);

      // Contar total
      const [countResult] = await pool.execute(`
        SELECT COUNT(*) as total 
        FROM donors 
        WHERE country_donor = ?
      `, [country]);

      console.log('✅ Donadores por país obtenidos:', { 
        country, 
        count: donors.length 
      });

      return {
        donors: donors.map(donor => this.formatDonor(donor)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo donadores por país:', error);
      throw error;
    }
  }

  // Obtener estadísticas generales de donadores
  static async getAllStats() {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT d.id_donor) as total_donors,
          COUNT(DISTINCT d.country_donor) as countries_represented,
          
          -- Estadísticas de donaciones
          COALESCE(SUM(donor_stats.total_donations), 0) as total_donations_all,
          COALESCE(SUM(donor_stats.total_amount), 0) as total_amount_all,
          COALESCE(AVG(donor_stats.total_amount), 0) as avg_amount_per_donor,
          
          -- Donadores activos (con al menos una donación en los últimos 12 meses)
          COUNT(DISTINCT CASE WHEN donor_stats.recent_donations > 0 THEN d.id_donor END) as active_donors_last_year,
          
          -- Nuevos donadores (últimos 3 meses)
          COUNT(DISTINCT CASE WHEN d.createdate_donor >= DATE_SUB(NOW(), INTERVAL 3 MONTH) THEN d.id_donor END) as new_donors_last_3_months
          
        FROM donors d
        LEFT JOIN (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount,
            SUM(CASE WHEN don.createdate_donation >= DATE_SUB(NOW(), INTERVAL 12 MONTH) THEN 1 ELSE 0 END) as recent_donations
          FROM donations don
          WHERE don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats ON d.id_donor = donor_stats.id_donor_donation
        WHERE 1=1
      `;

      const [generalStats] = await pool.execute(query);

      // Top países por número de donadores
      const [topCountries] = await pool.execute(`
        SELECT 
          d.country_donor,
          COUNT(DISTINCT d.id_donor) as donor_count,
          COALESCE(SUM(don.amount_donation), 0) as total_donated
        FROM donors d
        LEFT JOIN donations don ON d.id_donor = don.id_donor_donation AND don.donor_type_donation = 'S'
        WHERE 1=1
        GROUP BY d.country_donor
        ORDER BY donor_count DESC
        LIMIT 10
      `);

      // Distribución por frecuencia de donación
      const [frequencyDistribution] = await pool.execute(`
        SELECT 
          CASE 
            WHEN donor_stats.total_donations = 1 THEN 'Una donación'
            WHEN donor_stats.total_donations BETWEEN 2 AND 5 THEN '2-5 donaciones'
            WHEN donor_stats.total_donations BETWEEN 6 AND 10 THEN '6-10 donaciones'
            WHEN donor_stats.total_donations > 10 THEN 'Más de 10 donaciones'
          END as frequency_range,
          COUNT(*) as donor_count,
          AVG(donor_stats.total_amount) as avg_total_donated
        FROM (
          SELECT 
            don.id_donor_donation,
            COUNT(don.id_donation) as total_donations,
            SUM(don.amount_donation) as total_amount
          FROM donations don
          WHERE don.donor_type_donation = 'S'
          GROUP BY don.id_donor_donation
        ) donor_stats
        GROUP BY frequency_range
        ORDER BY 
          CASE frequency_range
            WHEN 'Una donación' THEN 1
            WHEN '2-5 donaciones' THEN 2
            WHEN '6-10 donaciones' THEN 3
            WHEN 'Más de 10 donaciones' THEN 4
          END
      `);

      console.log('✅ Estadísticas generales de donadores obtenidas');

      return {
        ...generalStats[0],
        topCountries,
        frequencyDistribution,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas generales de donadores:', error);
      throw error;
    }
  }

  // Formatear datos del donador
  static formatDonor(donor) {
    return {
      id: donor.id_donor,
      name: donor.firstname_donor,
      lastName: donor.lastname_donor,
      fullName: `${donor.firstname_donor} ${donor.lastname_donor || ''}`.trim(),
      email: donor.email_donor,
      phone: donor.phone_donor,
      country: donor.country_donor,
      createdAt: donor.createdate_donor,
      updatedAt: donor.updatedate_donor,
      
      // Estadísticas si están disponibles
      ...(donor.total_donations !== undefined && {
        stats: {
          totalDonations: donor.total_donations || 0,
          totalAmountDonated: parseFloat(donor.total_amount_donated) || 0,
          avgDonationAmount: parseFloat(donor.avg_donation_amount) || 0,
          firstDonationDate: donor.first_donation_date,
          lastDonationDate: donor.last_donation_date,
          patientsHelped: donor.patients_helped || 0,
          activeSponsorships: donor.active_sponsorships || 0,
          generalDonations: donor.general_donations || 0,
          patientSpecificDonations: donor.patient_specific_donations || 0,
          areaDistribution: donor.areaDistribution
        }
      }),
      
      // Campos adicionales para búsqueda
      ...(donor.search_relevance && {
        searchRelevance: donor.search_relevance
      })
    };
  }
}

module.exports = Donor;