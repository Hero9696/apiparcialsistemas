const { pool } = require('../config/database');

class Donation {

  // Crear nueva donación con donador
  static async create(donationData) {
    try {
      const {
        amount,
        currency = 'GTQ',
        donorData,
        patientId = null,
        donationType = 'general', // 'general' o 'patient'
        paymentMethod = 'credit_card',
        notes = null,
        isRecurring = false,
        recurringFrequency = null
      } = donationData;

      console.log('🔄 Creando donación:', { amount, currency, type: donationType, patientId });

      // Obtener conexión para transacción
      const connection = await pool.getConnection();
      
      try {
        // Iniciar transacción
        await connection.beginTransaction();
        let donorId = null;

        // 1. Crear o encontrar donador
        if (donorData) {
          // Buscar donador existente por email
          const [existingDonor] = await connection.execute(`
            SELECT id_donor FROM donors 
            WHERE email_donor = ?
          `, [donorData.email]);

          if (existingDonor.length > 0) {
            donorId = existingDonor[0].id_donor;
            console.log('📧 Usando donador existente:', donorId);
          } else {
            // Crear nuevo donador
            const [donorResult] = await connection.execute(`
              INSERT INTO donors (
                firstname_donor, lastname_donor, email_donor, phone_donor, 
                country_donor, zipcode_donor, state_donor, address_donor, city_donor,
                createdate_donor, updatedate_donor
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `, [
              donorData.name,
              donorData.lastName || '',
              donorData.email,
              donorData.phone || null,
              donorData.country || 'Guatemala',
              donorData.zipcode || '01001',
              donorData.state || 'Guatemala',
              donorData.address || '',
              donorData.city || 'Guatemala'
            ]);
            donorId = donorResult.insertId;
            console.log('👤 Nuevo donador creado:', donorId);
          }
        }

        // 2. Verificar paciente si es donación específica
        if (patientId) {
          const [patient] = await connection.execute(`
            SELECT id_patient, available_patient, firstname_patient, lastname_patient
            FROM patients 
            WHERE id_patient = ?
          `, [patientId]);

          if (patient.length === 0) {
            throw new Error('Paciente no encontrado');
          }

          if (!patient[0].available_patient) {
            console.warn('⚠️ Donación a paciente no disponible:', patientId);
          }
        }

        // 3. Crear donación
        const [donationResult] = await connection.execute(`
          INSERT INTO donations (
            amount_donation, currency_donation, id_donor_donation, id_patient_donations,
            paymentmethod_donation, notes_donation, 
            donor_type_donation, createdate_donation, updatedate_donation
          ) VALUES (?, ?, ?, ?, ?, ?, 'S', NOW(), NOW())
        `, [
          amount, currency, donorId, patientId, paymentMethod, notes
        ]);

        const donationId = donationResult.insertId;
        console.log('💰 Donación creada:', donationId);

        // 4. Apadrinamientos - por implementar en futuras versiones
        let sponsorshipId = null;
        if (patientId && donorId && donationType === 'patient') {
          console.log('🤝 Apadrinamiento pendiente de implementar para donación a paciente específico');
        }

        // Confirmar transacción
        await connection.commit();
        connection.release();

        console.log('✅ Donación completada exitosamente:', {
          donationId,
          donorId,
          sponsorshipId,
          amount,
          currency
        });

        return {
          donationId,
          donorId,
          sponsorshipId,
          amount: parseFloat(amount),
          currency,
          success: true
        };

      } catch (error) {
        await connection.rollback();
        connection.release();
        throw error;
      }

    } catch (error) {
      console.error('Error creando donación:', error);
      throw error;
    }
  }

  // Obtener todas las donaciones con filtros avanzados
  static async getAll(filters = {}) {
    try {
      const {
        type,
        dateFrom,
        dateTo,
        minAmount,
        maxAmount,
        currency,
        patientId,
        donorId,
        country,
        paymentMethod,
        status,
        isRecurring,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          don.id_donation,
          don.amount_donation,
          don.currency_donation,
          don.donor_type_donation,
          don.paymentmethod_donation,
          don.notes_donation,
          don.createdate_donation,
          
          -- Datos del donador
          d.id_donor,
          d.firstname_donor,
          d.lastname_donor,
          d.email_donor,
          d.country_donor,
          
          -- Datos del paciente (si aplica)
          p.id_patient,
          p.firstname_patient,
          p.lastname_patient,
          p.age_patient,
          p.photo_url_patient,
          
          -- Datos de la sucursal
          b.name_branch,
          
          -- Datos del área
          a.name_area,
          
          -- Estado del apadrinamiento (por implementar)
          0 as has_sponsorship
          
        FROM donations don
        LEFT JOIN donors d ON don.id_donor_donation = d.id_donor
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        LEFT JOIN branches b ON p.id_branch_patient = b.id_branch
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        WHERE 1=1
      `;

      const params = [];

      // Aplicar filtros dinámicamente
      if (type) {
        query += ` AND don.donor_type_donation = ?`;
        params.push(type);
      }

      if (dateFrom) {
        query += ` AND don.createdate_donation >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND don.createdate_donation <= ?`;
        params.push(dateTo);
      }

      if (minAmount) {
        query += ` AND don.amount_donation >= ?`;
        params.push(minAmount);
      }

      if (maxAmount) {
        query += ` AND don.amount_donation <= ?`;
        params.push(maxAmount);
      }

      if (currency) {
        query += ` AND don.currency_donation = ?`;
        params.push(currency);
      }

      if (patientId) {
        query += ` AND don.id_patient_donations = ?`;
        params.push(patientId);
      }

      if (donorId) {
        query += ` AND don.id_donor_donation = ?`;
        params.push(donorId);
      }

      if (country) {
        query += ` AND d.country_donor = ?`;
        params.push(country);
      }

      if (paymentMethod) {
        query += ` AND don.paymentmethod_donation = ?`;
        params.push(paymentMethod);
      }

      // Ordenamiento
      query += ` ORDER BY don.createdate_donation DESC`;

      // Contar total
      let countQuery = query.replace(
        /SELECT[\s\S]*?FROM/,
        'SELECT COUNT(DISTINCT don.id_donation) as total FROM'
      ).replace(/ORDER BY.*$/, '');

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [donations] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, params.slice(0, -2));

      console.log('✅ Donaciones obtenidas:', { 
        count: donations.length, 
        total: countResult[0]?.total || 0 
      });

      return {
        donations: donations.map(donation => this.formatDonation(donation)),
        total: countResult[0]?.total || 0,
        limit,
        offset,
        filters: this.getAppliedFilters(filters)
      };

    } catch (error) {
      console.error('Error obteniendo donaciones:', error);
      throw error;
    }
  }

  // Obtener donación por ID
  static async getById(id) {
    try {
      const query = `
        SELECT 
          don.*,
          
          -- Datos completos del donador
          d.id_donor,
          d.name_donor,
          d.lastname_donor,
          d.email_donor,
          d.phone_donor,
          d.country_donor,
          d.message_donor,
          
          -- Datos completos del paciente
          p.id_patient,
          p.firstname_patient,
          p.lastname_patient,
          p.age_patient,
          p.gender_patient,
          p.story_patient,
          p.photo_patient,
          
          -- Datos de ubicación
          b.name_branch,
          a.name_area,
          a.description_area,
          dept.name_department,
          mun.name_municipality,
          
          -- Datos del apadrinamiento
          sp.id_sponsorship,
          sp.start_date_sponsorship,
          sp.status_sponsorship
          
        FROM donations don
        LEFT JOIN donors d ON don.id_donor_donation = d.id_donor
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        LEFT JOIN branches b ON p.id_branch_patient = b.id_branch
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        LEFT JOIN departments dept ON b.id_department_branch = dept.id_department
        LEFT JOIN municipalities mun ON b.id_municipality_branch = mun.id_municipality
        WHERE don.id_donation = ?
      `;

      const [rows] = await pool.execute(query, [id]);

      if (rows.length === 0) {
        return null;
      }

      const donation = this.formatDonation(rows[0], true); // formato completo

      console.log('✅ Donación obtenida por ID:', { 
        id, 
        amount: donation.amount,
        donor: donation.donor.fullName
      });

      return donation;

    } catch (error) {
      console.error('Error obteniendo donación por ID:', error);
      throw error;
    }
  }

  // Obtener estadísticas de donaciones
  static async getStats(filters = {}) {
    try {
      const {
        dateFrom,
        dateTo,
        groupBy = 'month', // 'day', 'week', 'month', 'year'
        currency
      } = filters;

      // Estadísticas generales
      let generalQuery = `
        SELECT 
          COUNT(don.id_donation) as total_donations,
          COUNT(DISTINCT don.id_donor_donation) as unique_donors,
          COUNT(DISTINCT don.id_patient_donations) as patients_helped,
          COALESCE(SUM(don.amount_donation), 0) as total_amount,
          COALESCE(AVG(don.amount_donation), 0) as avg_donation_amount,
          MAX(don.amount_donation) as largest_donation,
          MIN(don.amount_donation) as smallest_donation,
          
          -- Distribución por tipo de donador
          SUM(CASE WHEN don.donor_type_donation = 'S' THEN 1 ELSE 0 END) as simple_donations,
          SUM(CASE WHEN don.donor_type_donation = 'R' THEN 1 ELSE 0 END) as registered_donations,
          
          -- Distribución por método de pago
          SUM(CASE WHEN don.paymentmethod_donation = 'credit_card' THEN 1 ELSE 0 END) as credit_card_donations,
          SUM(CASE WHEN don.paymentmethod_donation = 'bank_transfer' THEN 1 ELSE 0 END) as bank_transfer_donations,
          SUM(CASE WHEN don.paymentmethod_donation = 'cash' THEN 1 ELSE 0 END) as cash_donations,
          
          -- Apadrinamientos generados (por implementar)
          0 as sponsorships_created
          
        FROM donations don
        WHERE 1=1
      `;

      const generalParams = [];

      if (dateFrom) {
        generalQuery += ` AND don.createdate_donation >= ?`;
        generalParams.push(dateFrom);
      }

      if (dateTo) {
        generalQuery += ` AND don.createdate_donation <= ?`;
        generalParams.push(dateTo);
      }

      if (currency) {
        generalQuery += ` AND don.currency_donation = ?`;
        generalParams.push(currency);
      }

      const [generalStats] = await pool.execute(generalQuery, generalParams);

      // Tendencias por período
      let trendQuery = `
        SELECT 
          ${this.getDateGrouping(groupBy)} as period,
          COUNT(don.id_donation) as donation_count,
          COALESCE(SUM(don.amount_donation), 0) as total_amount,
          COUNT(DISTINCT don.id_donor_donation) as unique_donors,
          AVG(don.amount_donation) as avg_amount
        FROM donations don
        WHERE 1=1
      `;

      const trendParams = [];

      if (dateFrom) {
        trendQuery += ` AND don.createdate_donation >= ?`;
        trendParams.push(dateFrom);
      }

      if (dateTo) {
        trendQuery += ` AND don.createdate_donation <= ?`;
        trendParams.push(dateTo);
      }

      if (currency) {
        trendQuery += ` AND don.currency_donation = ?`;
        trendParams.push(currency);
      }

      trendQuery += ` GROUP BY period ORDER BY period ASC`;

      const [trendStats] = await pool.execute(trendQuery, trendParams);

      // Top países donadores
      const [topCountries] = await pool.execute(`
        SELECT 
          d.country_donor,
          COUNT(don.id_donation) as donation_count,
          SUM(don.amount_donation) as total_amount,
          COUNT(DISTINCT d.id_donor) as unique_donors
        FROM donations don
        LEFT JOIN donors d ON don.id_donor_donation = d.id_donor
        WHERE d.country_donor IS NOT NULL
          ${dateFrom ? 'AND don.createdate_donation >= ?' : ''}
          ${dateTo ? 'AND don.createdate_donation <= ?' : ''}
          ${currency ? 'AND don.currency_donation = ?' : ''}
        GROUP BY d.country_donor
        ORDER BY total_amount DESC
        LIMIT 10
      `, generalParams);

      // Top áreas beneficiadas
      const [topAreas] = await pool.execute(`
        SELECT 
          a.name_area,
          COUNT(don.id_donation) as donation_count,
          SUM(don.amount_donation) as total_amount,
          COUNT(DISTINCT don.id_patient_donations) as patients_helped
        FROM donations don
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        WHERE a.name_area IS NOT NULL
          ${dateFrom ? 'AND don.createdate_donation >= ?' : ''}
          ${dateTo ? 'AND don.createdate_donation <= ?' : ''}
          ${currency ? 'AND don.currency_donation = ?' : ''}
        GROUP BY a.id_area, a.name_area
        ORDER BY total_amount DESC
        LIMIT 5
      `, generalParams);

      console.log('✅ Estadísticas de donaciones obtenidas');

      return {
        general: generalStats[0],
        trends: trendStats,
        topCountries,
        topAreas,
        period: {
          from: dateFrom || 'inicio',
          to: dateTo || 'presente',
          groupBy
        },
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas de donaciones:', error);
      throw error;
    }
  }

  // Obtener donaciones por paciente
  static async getByPatient(patientId, filters = {}) {
    try {
      const {
        dateFrom,
        dateTo,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          don.*,
          d.name_donor,
          d.lastname_donor,
          d.email_donor,
          d.country_donor,
          p.firstname_patient,
          p.lastname_patient,
          NULL as id_sponsorship,
          NULL as status_sponsorship
        FROM donations don
        LEFT JOIN donors d ON don.id_donor_donation = d.id_donor
        LEFT JOIN patients p ON don.id_patient_donations = p.id_patient
        WHERE don.id_patient_donations = ?
      `;

      const params = [patientId];

      if (dateFrom) {
        query += ` AND don.createdate_donation >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ` AND don.createdate_donation <= ?`;
        params.push(dateTo);
      }

      query += ` ORDER BY don.createdate_donation DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM donations WHERE id_patient_donations = ?`;
      const countParams = [patientId];

      if (dateFrom) {
        countQuery += ` AND createdate_donation >= ?`;
        countParams.push(dateFrom);
      }
      if (dateTo) {
        countQuery += ` AND createdate_donation <= ?`;
        countParams.push(dateTo);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [donations] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Donaciones por paciente obtenidas:', { 
        patientId, 
        count: donations.length 
      });

      return {
        donations: donations.map(donation => this.formatDonation(donation)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo donaciones por paciente:', error);
      throw error;
    }
  }

  // Actualizar donación
  static async update(donationId, updateData) {
    try {
      const { notes, status } = updateData;

      let query = `UPDATE donations SET updatedate_donation = NOW()`;
      const params = [];

      if (notes !== undefined) {
        query += `, notes_donation = ?`;
        params.push(notes);
      }

      if (status !== undefined) {
        query += `, status_donation = ?`;
        params.push(status);
      }

      query += ` WHERE id_donation = ?`;
      params.push(donationId);

      const [result] = await pool.execute(query, params);

      console.log('✅ Donación actualizada:', { id: donationId, affected: result.affectedRows });

      return result.affectedRows > 0;

    } catch (error) {
      console.error('Error actualizando donación:', error);
      throw error;
    }
  }

  // Obtener agrupación de fechas según el período
  static getDateGrouping(groupBy) {
    switch (groupBy) {
      case 'day':
        return `DATE(don.createdate_donation)`;
      case 'week':
        return `DATE_FORMAT(don.createdate_donation, '%Y-%u')`;
      case 'month':
        return `DATE_FORMAT(don.createdate_donation, '%Y-%m')`;
      case 'year':
        return `YEAR(don.createdate_donation)`;
      default:
        return `DATE_FORMAT(don.createdate_donation, '%Y-%m')`;
    }
  }

  // Obtener filtros aplicados
  static getAppliedFilters(filters) {
    const applied = {};
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        applied[key] = filters[key];
      }
    });
    return applied;
  }

  // Formatear donación para respuesta
  static formatDonation(donation, isComplete = false) {
    const formatted = {
      id: donation.id_donation,
      amount: parseFloat(donation.amount_donation),
      currency: donation.currency_donation,
      donorType: donation.donor_type_donation,
      paymentMethod: donation.paymentmethod_donation,
      notes: donation.notes_donation,
      donationDate: donation.createdate_donation,
      updatedAt: donation.updatedate_donation,
      
      donor: {
        id: donation.id_donor,
        name: donation.firstname_donor,
        lastName: donation.lastname_donor,
        fullName: `${donation.firstname_donor} ${donation.lastname_donor || ''}`.trim(),
        email: donation.email_donor,
        country: donation.country_donor
      },
      
      patient: donation.id_patient ? {
        id: donation.id_patient,
        firstName: donation.firstname_patient,
        lastName: donation.lastname_patient,
        fullName: `${donation.firstname_patient} ${donation.lastname_patient || ''}`.trim(),
        age: donation.age_patient,
        photo: donation.photo_url_patient
      } : null,
      
      hasSponsorship: Boolean(donation.has_sponsorship || donation.id_sponsorship)
    };

    // Información completa si se solicita
    if (isComplete) {
      if (donation.id_patient) {
        formatted.patient = {
          ...formatted.patient,
          gender: donation.gender_patient,
          story: donation.story_patient,
          branch: {
            name: donation.name_branch
          },
          area: {
            name: donation.name_area,
            description: donation.description_area
          },
          location: {
            department: donation.name_department,
            municipality: donation.name_municipality
          }
        };
      }

      if (donation.id_sponsorship) {
        formatted.sponsorship = {
          id: donation.id_sponsorship,
          startDate: donation.start_date_sponsorship,
          status: donation.status_sponsorship
        };
      }

      if (donation.phone_donor || donation.message_donor) {
        formatted.donor = {
          ...formatted.donor,
          phone: donation.phone_donor,
          message: donation.message_donor
        };
      }
    }

    return formatted;
  }
}

module.exports = Donation;