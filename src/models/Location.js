const { pool } = require('../config/database');

class Location {

  // Obtener todos los departamentos
  static async getAllDepartments(options = {}) {
    try {
      const { withStats, withMunicipalities } = options;

      let query = `
        SELECT 
          d.id_department,
          d.name_department
          
          ${withStats ? `,
          COALESCE(dept_stats.total_branches, 0) as total_branches,
          COALESCE(dept_stats.total_patients, 0) as total_patients,
          COALESCE(dept_stats.available_patients, 0) as available_patients
          ` : ''}
          
          ${withMunicipalities ? `,
          COALESCE(mun_count.total_municipalities, 0) as total_municipalities
          ` : ''}
          
        FROM departments d
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_department_branch,
            COUNT(DISTINCT b.id_branch) as total_branches,
            COUNT(DISTINCT p.id_patient) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          GROUP BY b.id_department_branch
        ) dept_stats ON d.id_department = dept_stats.id_department_branch
        ` : ''}
        
        ${withMunicipalities ? `
        LEFT JOIN (
          SELECT 
            id_department_municipality,
            COUNT(*) as total_municipalities
          FROM municipalities
          GROUP BY id_department_municipality
        ) mun_count ON d.id_department = mun_count.id_department_municipality
        ` : ''}
        
        ORDER BY d.name_department ASC
      `;

      const [departments] = await pool.execute(query);

      console.log('✅ Departamentos obtenidos:', { count: departments.length });

      return departments.map(dept => this.formatDepartment(dept));

    } catch (error) {
      console.error('Error obteniendo departamentos:', error);
      throw error;
    }
  }

  // Obtener departamento por ID
  static async getDepartmentById(id, options = {}) {
    try {
      const { withStats, withMunicipalities } = options;

      let query = `
        SELECT 
          d.*
          
          ${withStats ? `,
          COALESCE(dept_stats.total_branches, 0) as total_branches,
          COALESCE(dept_stats.total_patients, 0) as total_patients,
          COALESCE(dept_stats.available_patients, 0) as available_patients,
          COALESCE(dept_stats.total_donations, 0) as total_donations,
          COALESCE(dept_stats.total_amount, 0) as total_amount
          ` : ''}
          
        FROM departments d
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_department_branch,
            COUNT(DISTINCT b.id_branch) as total_branches,
            COUNT(DISTINCT p.id_patient) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          WHERE b.id_department_branch = ?
          GROUP BY b.id_department_branch
        ) dept_stats ON d.id_department = dept_stats.id_department_branch
        ` : ''}
        
        WHERE d.id_department = ?
      `;

      const params = withStats ? [id, id] : [id];
      const [rows] = await pool.execute(query, params);

      if (rows.length === 0) {
        return null;
      }

      let department = this.formatDepartment(rows[0]);

      // Obtener municipios si se solicita
      if (withMunicipalities) {
        const municipalities = await this.getMunicipalitiesByDepartment(id);
        department.municipalities = municipalities.municipalities || municipalities;
      }

      console.log('✅ Departamento obtenido por ID:', { id, name: department.name });

      return department;

    } catch (error) {
      console.error('Error obteniendo departamento por ID:', error);
      throw error;
    }
  }

  // Obtener todos los municipios con filtros
  static async getAllMunicipalities(filters = {}) {
    try {
      const {
        department,
        withStats,
        limit = 100,
        offset = 0
      } = filters;

      let query = `
        SELECT 
          m.id_municipality,
          m.name_municipality,
          m.id_department_municipality,
          
          d.name_department
          
          ${withStats ? `,
          COALESCE(mun_stats.total_branches, 0) as total_branches,
          COALESCE(mun_stats.total_patients, 0) as total_patients,
          COALESCE(mun_stats.available_patients, 0) as available_patients
          ` : ''}
          
        FROM municipalities m
        LEFT JOIN departments d ON m.id_department_municipality = d.id_department
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_municipality_branch,
            COUNT(DISTINCT b.id_branch) as total_branches,
            COUNT(DISTINCT p.id_patient) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          GROUP BY b.id_municipality_branch
        ) mun_stats ON m.id_municipality = mun_stats.id_municipality_branch
        ` : ''}
        
        WHERE 1=1
      `;

      const params = [];

      // Filtro por departamento
      if (department) {
        query += ` AND m.id_department_municipality = ?`;
        params.push(department);
      }

      query += ` ORDER BY m.name_municipality ASC`;

      // Contar total
      let countQuery = `SELECT COUNT(*) as total FROM municipalities WHERE 1=1`;
      const countParams = [];
      
      if (department) {
        countQuery += ` AND id_department_municipality = ?`;
        countParams.push(department);
      }

      // Paginación
      query += ` LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [municipalities] = await pool.execute(query, params);
      const [countResult] = await pool.execute(countQuery, countParams);

      console.log('✅ Municipios obtenidos:', { 
        count: municipalities.length, 
        total: countResult[0].total 
      });

      return {
        municipalities: municipalities.map(mun => this.formatMunicipality(mun)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo municipios:', error);
      throw error;
    }
  }

  // Obtener municipio por ID
  static async getMunicipalityById(id, withStats = false) {
    try {
      let query = `
        SELECT 
          m.*,
          d.name_department
          
          ${withStats ? `,
          COALESCE(mun_stats.total_branches, 0) as total_branches,
          COALESCE(mun_stats.total_patients, 0) as total_patients,
          COALESCE(mun_stats.available_patients, 0) as available_patients,
          COALESCE(mun_stats.total_donations, 0) as total_donations,
          COALESCE(mun_stats.total_amount, 0) as total_amount
          ` : ''}
          
        FROM municipalities m
        LEFT JOIN departments d ON m.id_department_municipality = d.id_department
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_municipality_branch,
            COUNT(DISTINCT b.id_branch) as total_branches,
            COUNT(DISTINCT p.id_patient) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
            COUNT(DISTINCT don.id_donation) as total_donations,
            COALESCE(SUM(don.amount_donation), 0) as total_amount
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          LEFT JOIN donations don ON p.id_patient = don.id_patient_donations
          WHERE b.id_municipality_branch = ?
          GROUP BY b.id_municipality_branch
        ) mun_stats ON m.id_municipality = mun_stats.id_municipality_branch
        ` : ''}
        
        WHERE m.id_municipality = ?
      `;

      const params = withStats ? [id, id] : [id];
      const [rows] = await pool.execute(query, params);

      if (rows.length === 0) {
        return null;
      }

      console.log('✅ Municipio obtenido por ID:', { id, name: rows[0].name_municipality });

      return this.formatMunicipality(rows[0]);

    } catch (error) {
      console.error('Error obteniendo municipio por ID:', error);
      throw error;
    }
  }

  // Obtener municipios por departamento
  static async getMunicipalitiesByDepartment(departmentId, options = {}) {
    try {
      const { withStats, limit = 100, offset = 0 } = options;

      let query = `
        SELECT 
          m.*,
          d.name_department
          
          ${withStats ? `,
          COALESCE(mun_stats.total_branches, 0) as total_branches,
          COALESCE(mun_stats.total_patients, 0) as total_patients,
          COALESCE(mun_stats.available_patients, 0) as available_patients
          ` : ''}
          
        FROM municipalities m
        LEFT JOIN departments d ON m.id_department_municipality = d.id_department
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_municipality_branch,
            COUNT(DISTINCT b.id_branch) as total_branches,
            COUNT(DISTINCT p.id_patient) as total_patients,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          GROUP BY b.id_municipality_branch
        ) mun_stats ON m.id_municipality = mun_stats.id_municipality_branch
        ` : ''}
        
        WHERE m.id_department_municipality = ?
        ORDER BY m.name_municipality ASC
        LIMIT ? OFFSET ?
      `;

      const [municipalities] = await pool.execute(query, [departmentId, limit, offset]);

      // Contar total
      const [countResult] = await pool.execute(`
        SELECT COUNT(*) as total 
        FROM municipalities 
        WHERE id_department_municipality = ?
      `, [departmentId]);

      console.log('✅ Municipios por departamento obtenidos:', { 
        departmentId, 
        count: municipalities.length 
      });

      return {
        municipalities: municipalities.map(mun => this.formatMunicipality(mun)),
        total: countResult[0].total,
        limit,
        offset
      };

    } catch (error) {
      console.error('Error obteniendo municipios por departamento:', error);
      throw error;
    }
  }

  // Obtener estadísticas geográficas generales
  static async getStats() {
    try {
      const query = `
        SELECT 
          -- Estadísticas de ubicaciones
          COUNT(DISTINCT d.id_department) as total_departments,
          COUNT(DISTINCT m.id_municipality) as total_municipalities,
          
          -- Estadísticas de presencia
          COUNT(DISTINCT b.id_department_branch) as departments_with_branches,
          COUNT(DISTINCT b.id_municipality_branch) as municipalities_with_branches,
          COUNT(DISTINCT b.id_branch) as total_branches,
          
          -- Estadísticas de beneficiarios
          COUNT(DISTINCT p.id_patient) as total_patients,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patients,
          
          -- Cobertura geográfica
          ROUND((COUNT(DISTINCT b.id_department_branch) * 100.0 / COUNT(DISTINCT d.id_department)), 2) as department_coverage_percentage,
          ROUND((COUNT(DISTINCT b.id_municipality_branch) * 100.0 / COUNT(DISTINCT m.id_municipality)), 2) as municipality_coverage_percentage
          
        FROM departments d
        CROSS JOIN municipalities m ON d.id_department = m.id_department_municipality
        LEFT JOIN branches b ON (d.id_department = b.id_department_branch OR m.id_municipality = b.id_municipality_branch)
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        WHERE 1=1
      `;

      const [generalStats] = await pool.execute(query);

      // Top departamentos por número de beneficiarios
      const [topDepartments] = await pool.execute(`
        SELECT 
          d.name_department,
          COUNT(DISTINCT b.id_branch) as branch_count,
          COUNT(DISTINCT p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patient_count
        FROM departments d
        LEFT JOIN branches b ON d.id_department = b.id_department_branch
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        GROUP BY d.id_department, d.name_department
        HAVING branch_count > 0
        ORDER BY patient_count DESC
        LIMIT 5
      `);

      // Top municipios por número de beneficiarios
      const [topMunicipalities] = await pool.execute(`
        SELECT 
          m.name_municipality,
          d.name_department,
          COUNT(DISTINCT b.id_branch) as branch_count,
          COUNT(DISTINCT p.id_patient) as patient_count,
          SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patient_count
        FROM municipalities m
        LEFT JOIN departments d ON m.id_department_municipality = d.id_department
        LEFT JOIN branches b ON m.id_municipality = b.id_municipality_branch
        LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
        WHERE 1=1
        GROUP BY m.id_municipality, m.name_municipality, d.name_department
        HAVING branch_count > 0
        ORDER BY patient_count DESC
        LIMIT 5
      `);

      console.log('✅ Estadísticas geográficas obtenidas');

      return {
        ...generalStats[0],
        topDepartments,
        topMunicipalities,
        calculatedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error obteniendo estadísticas geográficas:', error);
      throw error;
    }
  }

  // Buscar ubicaciones (departamentos y municipios)
  static async search(searchParams) {
    try {
      const {
        query: searchQuery,
        type = 'all', // 'department', 'municipality', 'all'
        department,
        limit = 20,
        offset = 0
      } = searchParams;

      const searchTerm = `%${searchQuery}%`;
      let results = { departments: [], municipalities: [] };

      // Buscar departamentos si se solicita
      if (type === 'all' || type === 'department') {
        const deptQuery = `
          SELECT 
            d.*,
            COUNT(DISTINCT b.id_branch) as branch_count,
            COUNT(DISTINCT p.id_patient) as patient_count,
            
            -- Relevancia de búsqueda
            CASE WHEN d.name_department LIKE ? THEN 2 ELSE 0 END as search_relevance
            
          FROM departments d
          LEFT JOIN branches b ON d.id_department = b.id_department_branch
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          WHERE d.name_department LIKE ?
          GROUP BY d.id_department
          ORDER BY search_relevance DESC, d.name_department ASC
          LIMIT ?
        `;

        const [departments] = await pool.execute(deptQuery, [searchTerm, searchTerm, limit]);
        results.departments = departments.map(dept => this.formatDepartment(dept));
      }

      // Buscar municipios si se solicita
      if (type === 'all' || type === 'municipality') {
        let munQuery = `
          SELECT 
            m.*,
            d.name_department,
            COUNT(DISTINCT b.id_branch) as branch_count,
            COUNT(DISTINCT p.id_patient) as patient_count,
            
            -- Relevancia de búsqueda
            CASE WHEN m.name_municipality LIKE ? THEN 2 ELSE 0 END as search_relevance
            
          FROM municipalities m
          LEFT JOIN departments d ON m.id_department_municipality = d.id_department
          LEFT JOIN branches b ON m.id_municipality = b.id_municipality_branch
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          WHERE m.name_municipality LIKE ?
        `;

        const munParams = [searchTerm, searchTerm];

        // Filtro adicional por departamento
        if (department) {
          munQuery += ` AND m.id_department_municipality = ?`;
          munParams.push(department);
        }

        munQuery += `
          GROUP BY m.id_municipality
          ORDER BY search_relevance DESC, m.name_municipality ASC
          LIMIT ?
        `;
        munParams.push(limit);

        const [municipalities] = await pool.execute(munQuery, munParams);
        results.municipalities = municipalities.map(mun => this.formatMunicipality(mun));
      }

      console.log('✅ Búsqueda de ubicaciones completada:', { 
        query: searchQuery, 
        departments: results.departments.length,
        municipalities: results.municipalities.length 
      });

      return results;

    } catch (error) {
      console.error('Error en búsqueda de ubicaciones:', error);
      throw error;
    }
  }

  // Obtener jerarquía completa (departamentos con sus municipios)
  static async getHierarchy(withStats = false) {
    try {
      const query = `
        SELECT 
          d.id_department,
          d.name_department,
          d.code_department,
          m.id_municipality,
          m.name_municipality,
          m.code_municipality
          
          ${withStats ? `,
          COALESCE(location_stats.branch_count, 0) as branch_count,
          COALESCE(location_stats.patient_count, 0) as patient_count,
          COALESCE(location_stats.available_patient_count, 0) as available_patient_count
          ` : ''}
          
        FROM departments d
        LEFT JOIN municipalities m ON d.id_department = m.id_department_municipality
        
        ${withStats ? `
        LEFT JOIN (
          SELECT 
            b.id_department_branch,
            b.id_municipality_branch,
            COUNT(DISTINCT b.id_branch) as branch_count,
            COUNT(DISTINCT p.id_patient) as patient_count,
            SUM(CASE WHEN p.available_patient = 1 THEN 1 ELSE 0 END) as available_patient_count
          FROM branches b
          LEFT JOIN patients p ON b.id_branch = p.id_branch_patient
          GROUP BY b.id_department_branch, b.id_municipality_branch
        ) location_stats ON (d.id_department = location_stats.id_department_branch AND 
                            m.id_municipality = location_stats.id_municipality_branch)
        ` : ''}
        
        ORDER BY d.name_department ASC, m.name_municipality ASC
      `;

      const [rows] = await pool.execute(query);

      // Agrupar por departamento
      const hierarchy = [];
      let currentDepartment = null;

      for (const row of rows) {
        if (!currentDepartment || currentDepartment.id !== row.id_department) {
          currentDepartment = {
            id: row.id_department,
            name: row.name_department,
            code: row.code_department,
            municipalities: []
          };
          hierarchy.push(currentDepartment);
        }

        if (row.id_municipality) {
          const municipality = {
            id: row.id_municipality,
            name: row.name_municipality,
            code: row.code_municipality
          };

          if (withStats) {
            municipality.stats = {
              branchCount: row.branch_count || 0,
              patientCount: row.patient_count || 0,
              availablePatientCount: row.available_patient_count || 0
            };
          }

          currentDepartment.municipalities.push(municipality);
        }
      }

      console.log('✅ Jerarquía de ubicaciones obtenida:', { 
        departments: hierarchy.length 
      });

      return hierarchy;

    } catch (error) {
      console.error('Error obteniendo jerarquía de ubicaciones:', error);
      throw error;
    }
  }

  // Formatear departamento
  static formatDepartment(department) {
    return {
      id: department.id_department,
      name: department.name_department,
      
      // Estadísticas si están disponibles
      ...(department.total_branches !== undefined && {
        stats: {
          totalBranches: department.total_branches || 0,
          totalPatients: department.total_patients || 0,
          availablePatients: department.available_patients || 0,
          totalMunicipalities: department.total_municipalities || 0,
          totalDonations: department.total_donations || 0,
          totalAmount: parseFloat(department.total_amount) || 0
        }
      }),
      
      // Campos adicionales
      ...(department.branch_count !== undefined && {
        branchCount: department.branch_count || 0,
        patientCount: department.patient_count || 0
      }),
      
      ...(department.search_relevance && {
        searchRelevance: department.search_relevance
      })
    };
  }

  // Formatear municipio
  static formatMunicipality(municipality) {
    return {
      id: municipality.id_municipality,
      name: municipality.name_municipality,
      departmentId: municipality.id_department_municipality,
      
      department: {
        id: municipality.id_department_municipality,
        name: municipality.name_department
      },
      
      // Estadísticas si están disponibles
      ...(municipality.total_branches !== undefined && {
        stats: {
          totalBranches: municipality.total_branches || 0,
          totalPatients: municipality.total_patients || 0,
          availablePatients: municipality.available_patients || 0,
          totalDonations: municipality.total_donations || 0,
          totalAmount: parseFloat(municipality.total_amount) || 0
        }
      }),
      
      // Campos adicionales
      ...(municipality.branch_count !== undefined && {
        branchCount: municipality.branch_count || 0,
        patientCount: municipality.patient_count || 0
      }),
      
      ...(municipality.search_relevance && {
        searchRelevance: municipality.search_relevance
      })
    };
  }
}

module.exports = Location;