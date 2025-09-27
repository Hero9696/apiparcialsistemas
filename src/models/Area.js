const { pool } = require('../config/database');

class Area {

  // Obtener todas las áreas con filtros
  static async getAll(filters = {}) {
    try {
      const {
        active,
        withStats,
        withPatients,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          a.id_area,
          a.name_area,
          a.description_area,
          a.duration_area,
          a.createdate_area,
          a.updatedate_area
          
          ${withStats ? `,
          COALESCE(area_stats.total_patients, 0) as total_patients,
          COALESCE(area_stats.available_patients, 0) as available_patients,
          COALESCE(area_stats.male_patients, 0) as male_patients,
          COALESCE(area_stats.female_patients, 0) as female_patients,
          COALESCE(area_stats.average_age, 0) as average_age,
          COALESCE(area_stats.total_donations, 0) as total_donations,
          COALESCE(area_stats.total_amount_received, 0) as total_amount_received,
          COALESCE(area_stats.active_sponsorships, 0) as active_sponsorships,
          COALESCE(area_stats.unique_donors, 0) as unique_donors
          ` : ''}
          
        FROM areas a
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            pa.id_area_patientarea,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            SUM(CASE WHEN p.gender_patient = 'M' THEN 1 ELSE 0 END) as male_patients,
            SUM(CASE WHEN p.gender_patient = 'F' THEN 1 ELSE 0 END) as female_patients,
            AVG(p.age_patient) as average_age,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
            COUNT(DISTINCT don.id_donor_donation) as unique_donors
          FROM patientareas pa
          LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
          GROUP BY pa.id_area_patientarea
        ) area_stats ON a.id_area = area_stats.id_area_patientarea
        ` : ''}
        
        WHERE 1=1
      `;

      const params = [];

      // Filtros - active_area column doesn't exist, removing filter
      // if (active !== null) {
      //   query += ` AND a.active_area = ?`;
      //   params.push(active ? 1 : 0);
      // }

      // Ordenamiento por nombre (priority_area column doesn't exist)
      query += ` ORDER BY a.name_area ASC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM areas WHERE 1=1`;
      const countParams = [];
      
      // active_area column doesn't exist, removing filter
      // if (active !== null) {
      //   countQuery += ` AND active_area = ?`;
      //   countParams.push(active ? 1 : 0);
      // }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [areas] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Áreas obtenidas:', { 
        count: areas.length, 
        total: countResult[0].total 
      });

      return {
        areas: areas.map(area => this.formatArea(area, withPatients)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo áreas:', error);
      throw error;
    }
  }

  // Obtener área por ID con información completa
  static async getById(id, options = {}) {
    try {
      const { withStats, withPatients } = options;

      let query = `
        SELECT 
          a.*
          
          ${withStats ? `,
          COALESCE(area_stats.total_patients, 0) as total_patients,
          COALESCE(area_stats.available_patients, 0) as available_patients,
          COALESCE(area_stats.male_patients, 0) as male_patients,
          COALESCE(area_stats.female_patients, 0) as female_patients,
          COALESCE(area_stats.average_age, 0) as average_age,
          COALESCE(area_stats.youngest_age, 0) as youngest_age,
          COALESCE(area_stats.oldest_age, 0) as oldest_age,
          COALESCE(area_stats.total_donations, 0) as total_donations,
          COALESCE(area_stats.total_amount_received, 0) as total_amount_received,
          COALESCE(area_stats.active_sponsorships, 0) as active_sponsorships,
          COALESCE(area_stats.unique_donors, 0) as unique_donors,
          COALESCE(area_stats.total_branches, 0) as total_branches
          ` : ''}
          
        FROM areas a
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            pa.id_area_patientarea,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            SUM(CASE WHEN p.gender_patient = 'M' THEN 1 ELSE 0 END) as male_patients,
            SUM(CASE WHEN p.gender_patient = 'F' THEN 1 ELSE 0 END) as female_patients,
            AVG(p.age_patient) as average_age,
            MIN(p.age_patient) as youngest_age,
            MAX(p.age_patient) as oldest_age,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
            COUNT(DISTINCT don.id_donor_donation) as unique_donors,
            COUNT(DISTINCT p.id_branch_patient) as total_branches
          FROM patientareas pa
          LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
          WHERE pa.id_area_patientarea = ?
          GROUP BY pa.id_area_patientarea
        ) area_stats ON a.id_area = area_stats.id_area_patientarea
        ` : ''}
        
        WHERE a.id_area = ?
      `;

      const params = withStats ? [id, id] : [id];
      const [rows] = await pool.execute(query, params);

      if (rows.length === 0) {
        return null;
      }

      let area = this.formatArea(rows[0], withPatients);

      // Obtener pacientes recientes si se solicita
      if (withPatients) {
        const patients = await this.getPatients(id, { limit: 5, offset: 0 });
        area.recentPatients = patients.patients || patients;
      }

      console.log('✅ Área obtenida por ID:', { id, name: area.name });

      return area;

    } catch (error) {
      console.error('Error obteniendo área por ID:', error);
      throw error;
    }
  }

  // Obtener estadísticas específicas de un área
  static async getStats(areaId) {
    try {
      const query = `
        SELECT 
          COUNT(p.id_patient) as total_patients,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
          SUM(CASE WHEN p.gender_patient = 'M' THEN 1 ELSE 0 END) as male_patients,
          SUM(CASE WHEN p.gender_patient = 'F' THEN 1 ELSE 0 END) as female_patients,
          COALESCE(AVG(p.age_patient), 0) as average_age,
          MIN(p.age_patient) as youngest_age,
          MAX(p.age_patient) as oldest_age,
          
          -- Distribución por rango de edad
          SUM(CASE WHEN p.age_patient BETWEEN 0 AND 5 THEN 1 ELSE 0 END) as age_0_5,
          SUM(CASE WHEN p.age_patient BETWEEN 6 AND 10 THEN 1 ELSE 0 END) as age_6_10,
          SUM(CASE WHEN p.age_patient BETWEEN 11 AND 15 THEN 1 ELSE 0 END) as age_11_15,
          SUM(CASE WHEN p.age_patient BETWEEN 16 AND 18 THEN 1 ELSE 0 END) as age_16_18,
          
          -- Distribución por sucursal
          COUNT(DISTINCT p.id_branch_patient) as total_branches,
          
          -- Estadísticas de donaciones
          COUNT(DISTINCT don.id_donation) as total_donations,
          COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
          COUNT(DISTINCT don.id_donor_donation) as unique_donors,
          COALESCE(AVG(don.amount_donation), 0) as average_donation_amount,
          
          -- Apadrinamientos
          COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
          COUNT(DISTINCT sp.id_sponsorship) as total_sponsorships,
          
          -- Fechas importantes
          MIN(p.createdate_patient) as first_patient_date,
          MAX(p.createdate_patient) as last_patient_date,
          MAX(don.createdate_donation) as last_donation_date
          
        FROM patientareas pa
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
        WHERE pa.id_area_patientarea = ?
      `;

      const [stats] = await pool.execute(query, [areaId]);

      // Distribución por sucursal dentro del área
      const [branchDistribution] = await pool.execute(`
        SELECT 
          b.name_branch,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count
        FROM branches b
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        WHERE pa.id_area_patientarea = ?
        GROUP BY b.id_branch, b.name_branch
        ORDER BY patient_count DESC
        LIMIT 10
      `, [areaId]);

      console.log('✅ Estadísticas de área obtenidas:', { areaId });

      return {
        ...stats[0],
        branchDistribution,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas de área:', error);
      throw error;
    }
  }

  // Obtener estadísticas generales de todas las áreas
  static async getAllStats() {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT a.id_area) as total_areas,
          -- active_area column doesn't exist, removing count
          -- SUM(CASE WHEN a.active_area = 1 THEN 1 ELSE 0 END) as active_areas,
          
          -- Estadísticas de pacientes por área
          COALESCE(AVG(area_stats.total_patients), 0) as avg_patients_per_area,
          COALESCE(SUM(area_stats.total_patients), 0) as total_patients_all_areas,
          COALESCE(SUM(area_stats.available_patients), 0) as total_available_patients,
          
          -- Estadísticas financieras
          COALESCE(SUM(area_stats.total_donations), 0) as total_donations_all_areas,
          COALESCE(SUM(area_stats.total_amount), 0) as total_amount_all_areas,
          COALESCE(AVG(area_stats.total_amount), 0) as avg_amount_per_area
          
        FROM areas a
        LEFT JOIN (
          SELECT 
            pa.id_area_patientarea,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount
          FROM patientareas pa
          LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          GROUP BY pa.id_area_patientarea
        ) area_stats ON a.id_area = area_stats.id_area_patientarea
      `;

      const [generalStats] = await pool.execute(query);

      // Top 5 áreas por número de pacientes
      const [topAreas] = await pool.execute(`
        SELECT 
          a.name_area,
          a.id_area,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count,
          COALESCE(SUM(don.amount_donation), 0) as total_donations_received,
          COUNT(DISTINCT p.id_branch_patient) as branch_count
        FROM areas a
        LEFT JOIN patientareas pa ON a.id_area = pa.id_area_patientarea
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        -- WHERE a.active_area = 1  -- active_area column doesn't exist
        GROUP BY a.id_area, a.name_area
        ORDER BY patient_count DESC
        LIMIT 5
      `);

      // Distribución de prioridades - priority_area column doesn't exist, removing this query
      // const [priorityDistribution] = await pool.execute(`
      //   SELECT 
      //     a.priority_area,
      //     COUNT(*) as area_count,
      //     COUNT(DISTINCT p.id_patient) as total_patients
      //   FROM areas a
      //   LEFT JOIN patientareas pa ON a.id_area = pa.id_area_patientarea
      //   LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
      //   WHERE a.active_area = 1
      //   GROUP BY a.priority_area
      //   ORDER BY a.priority_area DESC
      // `);
      const priorityDistribution = [];

      console.log('✅ Estadísticas generales de áreas obtenidas');

      return {
        ...generalStats[0],
        topAreas,
        priorityDistribution,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas generales de áreas:', error);
      throw error;
    }
  }

  // Obtener pacientes de un área específica
  static async getPatients(areaId, filters = {}) {
    try {
      const {
        available,
        branch,
        gender,
        minAge,
        maxAge,
        department,
        municipality,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          p.*,
          b.name_branch,
          d.name_department,
          m.name_municipality,
          COALESCE(stats.total_donations, 0) as total_donations,
          CASE 
            WHEN sp.id_sponsorship IS NOT NULL THEN 1 
            ELSE 0 
          END as has_active_sponsorship
        FROM patientareas pa
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        LEFT JOIN branches b ON p.id_branch_patient = b.id_branch
        LEFT JOIN departments d ON b.id_department_branch = d.id_department
        LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality
        LEFT JOIN (
          SELECT 
            don.id_patient_donations,
            COUNT(*) as total_donations
          FROM donations don
          GROUP BY don.id_patient_donations
        ) stats ON p.id_patient = stats.id_patient_donations
        LEFT JOIN (
          SELECT DISTINCT id_patient_sponsorship, id_sponsorship
          FROM sponsorships
          WHERE status_sponsorship = 'active'
        ) sp ON p.id_patient = sp.id_patient_sponsorship
        WHERE pa.id_area_patientarea = ?
      `;

      const params = [areaId];

      // Filtros adicionales
      if (available !== null) {
        query += ` AND p.available_patient = ?`;
        params.push(available ? 1 : 0);
      }

      if (branch) {
        query += ` AND p.id_branch_patient = ?`;
        params.push(branch);
      }

      if (gender) {
        query += ` AND p.gender_patient = ?`;
        params.push(gender);
      }

      if (minAge) {
        query += ` AND p.age_patient >= ?`;
        params.push(minAge);
      }

      if (maxAge) {
        query += ` AND p.age_patient <= ?`;
        params.push(maxAge);
      }

      if (department) {
        query += ` AND d.id_department = ?`;
        params.push(department);
      }

      if (municipality) {
        query += ` AND m.id_municipality = ?`;
        params.push(municipality);
      }

      query += ` ORDER BY p.createdate_patient DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM patientareas pa LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient`;
      let countJoins = ``;
      const countParams = [areaId];

      if (department || municipality) {
        countJoins += ` LEFT JOIN branches b ON p.id_branch_patient = b.id_branch`;
      }
      if (department) {
        countJoins += ` LEFT JOIN departments d ON b.id_department_branch = d.id_department`;
      }
      if (municipality) {
        countJoins += ` LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality`;
      }

      countQuery += countJoins + ` WHERE pa.id_area_patientarea = ?`;

      // Aplicar filtros al conteo
      if (available !== null) {
        countQuery += ` AND p.available_patient = ?`;
        countParams.push(available ? 1 : 0);
      }
      if (branch) {
        countQuery += ` AND p.id_branch_patient = ?`;
        countParams.push(branch);
      }
      if (gender) {
        countQuery += ` AND p.gender_patient = ?`;
        countParams.push(gender);
      }
      if (minAge) {
        countQuery += ` AND p.age_patient >= ?`;
        countParams.push(minAge);
      }
      if (maxAge) {
        countQuery += ` AND p.age_patient <= ?`;
        countParams.push(maxAge);
      }
      if (department) {
        countQuery += ` AND d.id_department = ?`;
        countParams.push(department);
      }
      if (municipality) {
        countQuery += ` AND m.id_municipality = ?`;
        countParams.push(municipality);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [patients] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Pacientes de área obtenidos:', { 
        areaId, 
        count: patients.length 
      });

      return {
        patients: patients.map(patient => ({
          id: patient.id_patient,
          firstName: patient.firstname_patient,
          lastName: patient.lastname_patient,
          fullName: `${patient.firstname_patient} ${patient.lastname_patient || ''}`.trim(),
          age: patient.age_patient,
          gender: patient.gender_patient,
          story: patient.story_patient,
          photo: patient.photo_patient,
          available: Boolean(patient.available_patient),
          branch: {
            id: patient.id_branch_patient,
            name: patient.name_branch
          },
          location: {
            department: patient.name_department,
            municipality: patient.name_municipality
          },
          stats: {
            totalDonations: patient.total_donations || 0,
            hasActiveSponsorship: Boolean(patient.has_active_sponsorship)
          },
          createdAt: patient.createdate_patient
        })),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo pacientes de área:', error);
      throw error;
    }
  }

  // Buscar áreas
  static async search(searchParams) {
    try {
      const {
        query: searchQuery,
        active,
        limit = 20,
        offset = 0
      } = searchParams;

      let query = `
        SELECT 
          a.*,
          COALESCE(area_stats.total_patients, 0) as total_patients,
          COALESCE(area_stats.available_patients, 0) as available_patients,
          
          -- Relevancia de búsqueda
          (
            CASE WHEN a.name_area LIKE ? THEN 3 ELSE 0 END +
            CASE WHEN a.description_area LIKE ? THEN 2 ELSE 0 END
          ) as search_relevance
          
        FROM areas a
        LEFT JOIN (
          SELECT 
            pa.id_area_patientarea,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients
          FROM patientareas pa
          LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
          GROUP BY pa.id_area_patientarea
        ) area_stats ON a.id_area = area_stats.id_area_patientarea
        
        WHERE (a.name_area LIKE ? OR a.description_area LIKE ?)
      `;

      const searchTerm = `%${searchQuery}%`;
      const params = [
        // Para relevancia
        searchTerm, searchTerm,
        // Para WHERE
        searchTerm, searchTerm
      ];

      // Filtro por estado activo - active_area column doesn't exist, removing filter
      // if (active !== null) {
      //   query += ` AND a.active_area = ?`;
      //   params.push(active ? 1 : 0);
      // }

      query += ` ORDER BY search_relevance DESC, a.name_area ASC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM areas WHERE (name_area LIKE ? OR description_area LIKE ?)`;
      const countParams = [searchTerm, searchTerm];
      
      // active_area column doesn't exist, removing filter
      // if (active !== null) {
      //   countQuery += ` AND active_area = ?`;
      //   countParams.push(active ? 1 : 0);
      // }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [areas] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Búsqueda de áreas completada:', { 
        query: searchQuery, 
        results: areas.length 
      });

      return {
        areas: areas.map(area => this.formatArea(area)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error en búsqueda de áreas:', error);
      throw error;
    }
  }

  // Obtener áreas más populares (con más pacientes)
  static async getPopular(limit = 10) {
    try {
      const query = `
        SELECT 
          a.*,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count,
          COUNT(DISTINCT p.id_branch_patient) as branch_count,
          COALESCE(SUM(don.amount_donation), 0) as total_donations_received
        FROM areas a
        LEFT JOIN patientareas pa ON a.id_area = pa.id_area_patientarea
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        -- WHERE a.active_area = 1  -- active_area column doesn't exist
        GROUP BY a.id_area
        HAVING patient_count > 0
        ORDER BY patient_count DESC, total_donations_received DESC
        LIMIT ?
      `;

      const [areas] = await pool.execute(query, [limit]);

      console.log('✅ Áreas populares obtenidas:', { count: areas.length });

      return areas.map(area => ({
        ...this.formatArea(area),
        popularity: {
          patientCount: area.patient_count,
          availableCount: area.available_count,
          branchCount: area.branch_count,
          totalDonationsReceived: parseFloat(area.total_donations_received) || 0
        }
      }));

    } catch (error) {
      console.error('Error obteniendo áreas populares:', error);
      throw error;
    }
  }

  // Comparar múltiples áreas
  static async compare(areaIds) {
    try {
      if (!Array.isArray(areaIds) || areaIds.length === 0) {
        throw new Error('Se requiere un array de IDs de áreas válidos');
      }

      const placeholders = areaIds.map(() => '?').join(',');
      
      const query = `
        SELECT 
          a.*,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count,
          SUM(CASE WHEN p.gender_patient = 'M' THEN 1 ELSE 0 END) as male_count,
          SUM(CASE WHEN p.gender_patient = 'F' THEN 1 ELSE 0 END) as female_count,
          COALESCE(AVG(p.age_patient), 0) as average_age,
          COUNT(DISTINCT p.id_branch_patient) as branch_count,
          COUNT(DISTINCT don.id_donation) as donation_count,
          COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
          COUNT(DISTINCT don.id_donor_donation) as unique_donor_count,
          COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorship_count
        FROM areas a
        LEFT JOIN patientareas pa ON a.id_area = pa.id_area_patientarea
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
        WHERE a.id_area IN (${placeholders})
        GROUP BY a.id_area
        ORDER BY patient_count DESC
      `;

      const [areas] = await pool.execute(query, areaIds);

      console.log('✅ Comparación de áreas completada:', { areas: areas.length });

      return {
        areas: areas.map(area => ({
          ...this.formatArea(area),
          comparison: {
            patientCount: area.patient_count,
            availableCount: area.available_count,
            maleCount: area.male_count,
            femaleCount: area.female_count,
            averageAge: parseFloat(area.average_age) || 0,
            branchCount: area.branch_count,
            donationCount: area.donation_count,
            totalAmountReceived: parseFloat(area.total_amount_received) || 0,
            uniqueDonorCount: area.unique_donor_count,
            activeSponsorshipCount: area.active_sponsorship_count,
            
            // Métricas calculadas
            donationsPerPatient: area.patient_count > 0 ? 
              (area.donation_count / area.patient_count).toFixed(2) : 0,
            avgAmountPerDonation: area.donation_count > 0 ? 
              (parseFloat(area.total_amount_received) / area.donation_count).toFixed(2) : 0,
            availabilityRate: area.patient_count > 0 ? 
              ((area.available_count / area.patient_count) * 100).toFixed(1) + '%' : '0%',
            sponsorshipRate: area.patient_count > 0 ? 
              ((area.active_sponsorship_count / area.patient_count) * 100).toFixed(1) + '%' : '0%'
          }
        })),
        summary: {
          totalPatients: areas.reduce((sum, area) => sum + area.patient_count, 0),
          totalDonations: areas.reduce((sum, area) => sum + area.donation_count, 0),
          totalAmount: areas.reduce((sum, area) => sum + parseFloat(area.total_amount_received || 0), 0),
          comparedAt: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('Error comparando áreas:', error);
      throw error;
    }
  }

  // Formatear datos del área
  static formatArea(area, withPatients = false) {
    return {
      id: area.id_area,
      name: area.name_area,
      description: area.description_area,
      duration: area.duration_area,
      // icon: area.icon_area,  // icon_area column doesn't exist
      // priority: area.priority_area,  // priority_area column doesn't exist
      // active: Boolean(area.active_area),  // active_area column doesn't exist
      createdAt: area.createdate_area,
      updatedAt: area.updatedate_area,
      
      // Estadísticas si están disponibles
      ...(area.total_patients !== undefined && {
        stats: {
          totalPatients: area.total_patients || 0,
          availablePatients: area.available_patients || 0,
          malePatients: area.male_patients || 0,
          femalePatients: area.female_patients || 0,
          averageAge: parseFloat(area.average_age) || 0,
          youngestAge: area.youngest_age || 0,
          oldestAge: area.oldest_age || 0,
          totalDonations: area.total_donations || 0,
          totalAmountReceived: parseFloat(area.total_amount_received) || 0,
          activeSponsorships: area.active_sponsorships || 0,
          uniqueDonors: area.unique_donors || 0,
          totalBranches: area.total_branches || 0,
          branchDistribution: area.branchDistribution
        }
      }),
      
      // Campos adicionales para búsqueda
      ...(area.search_relevance && {
        searchRelevance: area.search_relevance
      }),
      
      // Campos adicionales para popularidad
      ...(area.patient_count !== undefined && {
        patientCount: area.patient_count
      })
    };
  }
}

module.exports = Area;