const { pool } = require('../config/database');

class Branch {

  // Obtener todas las sucursales con filtros
  static async getAll(filters = {}) {
    try {
      const {
        active,
        department,
        municipality,
        withStats,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          b.id_branch,
          b.name_branch,
          b.phone_branch,
          b.createdate_branch,
          b.updatedate_branch,
          
          d.id_department,
          d.name_department,
          
          m.id_municipality,
          m.name_municipality
          
          ${withStats ? `,
          COALESCE(stats.total_patients, 0) as total_patients,
          COALESCE(stats.available_patients, 0) as available_patients,
          COALESCE(stats.total_donations, 0) as total_donations,
          COALESCE(stats.total_amount_received, 0) as total_amount_received,
          COALESCE(stats.active_sponsorships, 0) as active_sponsorships
          ` : ''}
          
        FROM branches b
        LEFT JOIN departments d ON b.id_department_branch = d.id_department
        LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            p.id_branch_patient,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships
          FROM patients p
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
          GROUP BY p.id_branch_patient
        ) stats ON b.id_branch = stats.id_branch_patient
        ` : ''}
        
        WHERE 1=1
      `;

      const params = [];

      // Filtros
      // Nota: active_branch no existe en la tabla, se omite este filtro

      if (department) {
        query += ` AND d.id_department = ?`;
        params.push(department);
      }

      if (municipality) {
        query += ` AND m.id_municipality = ?`;
        params.push(municipality);
      }

      // Ordenamiento
      query += ` ORDER BY b.name_branch ASC`;

      // Contar total
      let countQuery = query.replace(
        /SELECT[\s\S]*?FROM/,
        'SELECT COUNT(DISTINCT b.id_branch) as total FROM'
      ).replace(/ORDER BY.*$/, '');

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [branches] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, params.slice(0, -2));

      console.log('✅ Sucursales obtenidas:', { 
        count: branches.length, 
        total: countResult[0]?.total || 0 
      });

      return {
        branches: branches.map(branch => this.formatBranch(branch)),
        total: countResult[0]?.total || 0,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo sucursales:', error);
      throw error;
    }
  }

  // Obtener sucursal por ID
  static async getById(id, withStats = false) {
    try {
      let query = `
        SELECT 
          b.*,
          d.id_department,
          d.name_department,
          m.id_municipality,
          m.name_municipality
          
          ${withStats ? `,
          COALESCE(stats.total_patients, 0) as total_patients,
          COALESCE(stats.available_patients, 0) as available_patients,
          COALESCE(stats.male_patients, 0) as male_patients,
          COALESCE(stats.female_patients, 0) as female_patients,
          COALESCE(stats.average_age, 0) as average_age,
          COALESCE(stats.total_donations, 0) as total_donations,
          COALESCE(stats.total_amount_received, 0) as total_amount_received,
          COALESCE(stats.active_sponsorships, 0) as active_sponsorships
          ` : ''}
          
        FROM branches b
        LEFT JOIN departments d ON b.id_department_branch = d.id_department
        LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            p.id_branch_patient,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            SUM(CASE WHEN p.gender_patient = 'M' THEN 1 ELSE 0 END) as male_patients,
            SUM(CASE WHEN p.gender_patient = 'F' THEN 1 ELSE 0 END) as female_patients,
            AVG(p.age_patient) as average_age,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
            COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships
          FROM patients p
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
          WHERE p.id_branch_patient = ?
          GROUP BY p.id_branch_patient
        ) stats ON b.id_branch = stats.id_branch_patient
        ` : ''}
        
        WHERE b.id_branch = ?
      `;

      const params = withStats ? [id, id] : [id];
      const [rows] = await pool.execute(query, params);

      if (rows.length === 0) {
        return null;
      }

      console.log('✅ Sucursal obtenida por ID:', { id, name: rows[0].name_branch });

      return this.formatBranch(rows[0]);

    } catch (error) {
      console.error('Error obteniendo sucursal por ID:', error);
      throw error;
    }
  }

  // Obtener estadísticas específicas de una sucursal
  static async getStats(branchId) {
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
          
          -- Distribución por área
          COUNT(DISTINCT pa.id_area_patientarea) as total_areas,
          
          -- Estadísticas de donaciones
          COUNT(DISTINCT don.id_donation) as total_donations,
          COALESCE(SUM(don.amount_donation), 0) as total_amount_received,
          COUNT(DISTINCT don.id_donor_donation) as unique_donors,
          
          -- Apadrinamientos
          COUNT(DISTINCT CASE WHEN sp.status_sponsorship = 'active' THEN sp.id_sponsorship END) as active_sponsorships,
          COUNT(DISTINCT sp.id_sponsorship) as total_sponsorships
          
        FROM patients p
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        LEFT JOIN sponsorships sp ON p.id_patient = sp.id_patient_sponsorship
        WHERE p.id_branch_patient = ?
      `;

      const [stats] = await pool.execute(query, [branchId]);

      // Estadísticas por área dentro de la sucursal
      const [areaStats] = await pool.execute(`
        SELECT 
          a.name_area,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count
        FROM areas a
        LEFT JOIN patientareas pa ON a.id_area = pa.id_area_patientarea
        LEFT JOIN patients p ON pa.id_patient_patientarea = p.id_patient
        WHERE p.id_branch_patient = ?
        GROUP BY a.id_area, a.name_area
        ORDER BY patient_count DESC
      `, [branchId]);

      console.log('✅ Estadísticas de sucursal obtenidas:', { branchId });

      return {
        ...stats[0],
        areaDistribution: areaStats,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas de sucursal:', error);
      throw error;
    }
  }

  // Obtener estadísticas generales de todas las sucursales
  static async getAllStats() {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT b.id_branch) as total_branches,
          COUNT(DISTINCT b.id_department_branch) as departments_with_branches,
          COUNT(DISTINCT b.id_municipality_branch) as municipalities_with_branches,
          
          -- Estadísticas de pacientes por sucursal
          COALESCE(AVG(branch_stats.total_patients), 0) as avg_patients_per_branch,
          COALESCE(SUM(branch_stats.total_patients), 0) as total_patients_all_branches,
          COALESCE(SUM(branch_stats.available_patients), 0) as total_available_patients,
          
          -- Estadísticas financieras
          COALESCE(SUM(branch_stats.total_donations), 0) as total_donations_all_branches,
          COALESCE(SUM(branch_stats.total_amount), 0) as total_amount_all_branches
          
        FROM branches b
        LEFT JOIN (
          SELECT 
            p.id_branch_patient,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount
          FROM patients p
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          GROUP BY p.id_branch_patient
        ) branch_stats ON b.id_branch = branch_stats.id_branch_patient
      `;

      const [generalStats] = await pool.execute(query);

      // Top 5 sucursales por número de pacientes
      const [topBranches] = await pool.execute(`
        SELECT 
          b.name_branch,
          b.id_branch,
          COUNT(p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_count,
          COALESCE(SUM(don.amount_donation), 0) as total_donations_received
        FROM branches b
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
        GROUP BY b.id_branch, b.name_branch
        ORDER BY patient_count DESC
        LIMIT 5
      `);

      // Distribución por departamento
      const [departmentDistribution] = await pool.execute(`
        SELECT 
          d.name_department,
          COUNT(b.id_branch) as branch_count,
          COUNT(DISTINCT p.id_patient) as total_patients
        FROM departments d
        LEFT JOIN branches b ON d.id_department = b.id_department_branch
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        GROUP BY d.id_department, d.name_department
        HAVING branch_count > 0
        ORDER BY branch_count DESC
      `);

      console.log('✅ Estadísticas generales de sucursales obtenidas');

      return {
        ...generalStats[0],
        topBranches,
        departmentDistribution,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas generales de sucursales:', error);
      throw error;
    }
  }

  // Obtener sucursales por departamento
  static async getByDepartment(departmentId, filters = {}) {
    try {
      const { active, limit = 20, offset = 0 } = filters;

      let query = `
        SELECT 
          b.*,
          d.name_department,
          m.name_municipality,
          COALESCE(stats.total_patients, 0) as total_patients,
          COALESCE(stats.available_patients, 0) as available_patients
        FROM branches b
        LEFT JOIN departments d ON b.id_department_branch = d.id_department
        LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality
        LEFT JOIN (
          SELECT 
            p.id_branch_patient,
            COUNT(*) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients
          FROM patients p
          GROUP BY p.id_branch_patient
        ) stats ON b.id_branch = stats.id_branch_patient
        WHERE b.id_department_branch = ?
      `;

      const params = [departmentId];

      // Nota: active_branch no existe en la tabla, se omite este filtro

      query += ` ORDER BY b.name_branch ASC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM branches WHERE id_department_branch = ?`;
      const countParams = [departmentId];

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [branches] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Sucursales por departamento obtenidas:', { 
        departmentId, 
        count: branches.length 
      });

      return {
        branches: branches.map(branch => this.formatBranch(branch)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo sucursales por departamento:', error);
      throw error;
    }
  }

  // Buscar sucursales
  static async search(searchParams) {
    try {
      const {
        query: searchQuery,
        department,
        municipality,
        active,
        limit = 20,
        offset = 0
      } = searchParams;

      let query = `
        SELECT 
          b.*,
          d.name_department,
          m.name_municipality,
          COALESCE(stats.total_patients, 0) as total_patients,
          
          -- Relevancia de búsqueda
          (
            CASE WHEN b.name_branch LIKE ? THEN 3 ELSE 0 END +
            CASE WHEN d.name_department LIKE ? THEN 1 ELSE 0 END +
            CASE WHEN m.name_municipality LIKE ? THEN 1 ELSE 0 END
          ) as search_relevance
          
        FROM branches b
        LEFT JOIN departments d ON b.id_department_branch = d.id_department
        LEFT JOIN municipalities m ON b.id_municipality_branch = m.id_municipality
        LEFT JOIN (
          SELECT 
            p.id_branch_patient,
            COUNT(*) as total_patients
          FROM patients p
          GROUP BY p.id_branch_patient
        ) stats ON b.id_branch = stats.id_branch_patient
        
        WHERE (
          b.name_branch LIKE ? OR 
          d.name_department LIKE ? OR
          m.name_municipality LIKE ?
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
      if (department) {
        query += ` AND b.id_department_branch = ?`;
        params.push(department);
      }

      if (municipality) {
        query += ` AND b.id_municipality_branch = ?`;
        params.push(municipality);
      }

      // Nota: active_branch no existe en la tabla, se omite este filtro

      query += ` ORDER BY search_relevance DESC, b.name_branch ASC`;

      // Contar total
      let countQuery = query.replace(
        /SELECT[\s\S]*?FROM/,
        'SELECT COUNT(DISTINCT b.id_branch) as total FROM'
      ).replace(/ORDER BY.*$/, '');

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [branches] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, params.slice(0, -2));

      console.log('✅ Búsqueda de sucursales completada:', { 
        query: searchQuery, 
        results: branches.length 
      });

      return {
        branches: branches.map(branch => this.formatBranch(branch)),
        total: countResult[0]?.total || 0,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error en búsqueda de sucursales:', error);
      throw error;
    }
  }

  // Obtener pacientes de una sucursal específica
  static async getPatients(branchId, filters = {}) {
    try {
      const {
        available,
        area,
        gender,
        minAge,
        maxAge,
        limit = 20,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          p.*,
          a.id_area,
          a.name_area,
          COALESCE(stats.total_donations, 0) as total_donations
        FROM patients p
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
        LEFT JOIN (
          SELECT 
            don.id_patient_donations,
            COUNT(*) as total_donations
          FROM donations don
          GROUP BY don.id_patient_donations
        ) stats ON p.id_patient = stats.id_patient_donations
        WHERE p.id_branch_patient = ?
      `;

      const params = [branchId];

      // Filtros adicionales
      if (available !== null) {
        query += ` AND p.available_patient = ?`;
        params.push(available ? 1 : 0);
      }

      if (area) {
        query += ` AND pa.id_area_patientarea = ?`;
        params.push(area);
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

      query += ` ORDER BY p.createdate_patient DESC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM patients p LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea WHERE p.id_branch_patient = ?`;
      const countParams = [branchId];

      // Aplicar filtros al conteo también
      if (available !== null) {
        countQuery += ` AND p.available_patient = ?`;
        countParams.push(available ? 1 : 0);
      }
      if (area) {
        countQuery += ` AND pa.id_area_patientarea = ?`;
        countParams.push(area);
      }
      if (gender) {
        countQuery += ` AND gender_patient = ?`;
        countParams.push(gender);
      }
      if (minAge) {
        countQuery += ` AND age_patient >= ?`;
        countParams.push(minAge);
      }
      if (maxAge) {
        countQuery += ` AND age_patient <= ?`;
        countParams.push(maxAge);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [patients] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Pacientes de sucursal obtenidos:', { 
        branchId, 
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
          area: {
            id: patient.id_area,
            name: patient.name_area
          },
          stats: {
            totalDonations: patient.total_donations || 0
          },
          createdAt: patient.createdate_patient
        })),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo pacientes de sucursal:', error);
      throw error;
    }
  }

  // Formatear datos de la sucursal
  static formatBranch(branch) {
    return {
      id: branch.id_branch,
      name: branch.name_branch,
      phone: branch.phone_branch,
      createdAt: branch.createdate_branch,
      updatedAt: branch.updatedate_branch,
      
      location: {
        department: {
          id: branch.id_department,
          name: branch.name_department
        },
        municipality: {
          id: branch.id_municipality,
          name: branch.name_municipality
        }
      },
      
      // Estadísticas si están disponibles
      ...(branch.total_patients !== undefined && {
        stats: {
          totalPatients: branch.total_patients || 0,
          availablePatients: branch.available_patients || 0,
          malePatients: branch.male_patients || 0,
          femalePatients: branch.female_patients || 0,
          averageAge: parseFloat(branch.average_age) || 0,
          totalDonations: branch.total_donations || 0,
          totalAmountReceived: parseFloat(branch.total_amount_received) || 0,
          activeSponsorships: branch.active_sponsorships || 0,
          areaDistribution: branch.areaDistribution
        }
      }),
      
      // Campos adicionales para búsqueda
      ...(branch.search_relevance && {
        searchRelevance: branch.search_relevance
      })
    };
  }
}

module.exports = Branch;