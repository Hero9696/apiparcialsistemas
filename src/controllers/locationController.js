const Location = require('../models/Location');

class LocationController {

  // Obtener todos los departamentos
  static async getAllDepartments(req, res) {
    try {
      const { withStats, withMunicipalities } = req.query;

      console.log('🔄 Obteniendo departamentos:', { withStats, withMunicipalities });

      const options = {
        withStats: withStats === 'true',
        withMunicipalities: withMunicipalities === 'true'
      };

      const departments = await Location.getAllDepartments(options);

      console.log('✅ Departamentos obtenidos:', { count: departments.length });

      return res.status(200).json({
        success: true,
        message: 'Departamentos obtenidos exitosamente',
        data: {
          departments,
          count: departments.length
        }
      });

    } catch (error) {
      console.error('Error obteniendo departamentos:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener departamentos'
      });
    }
  }

  // Obtener departamento por ID
  static async getDepartmentById(req, res) {
    try {
      const { id } = req.params;
      const { withStats, withMunicipalities } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del departamento debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo departamento:', id);

      const options = {
        withStats: withStats === 'true',
        withMunicipalities: withMunicipalities === 'true'
      };

      const department = await Location.getDepartmentById(parseInt(id), options);

      if (!department) {
        console.log('❌ Departamento no encontrado:', id);
        return res.status(404).json({
          success: false,
          error: 'Departamento no encontrado',
          message: `No se encontró un departamento con ID ${id}`
        });
      }

      console.log('✅ Departamento obtenido:', { id, name: department.name_department });

      return res.status(200).json({
        success: true,
        message: 'Departamento obtenido exitosamente',
        data: { department }
      });

    } catch (error) {
      console.error('Error obteniendo departamento:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener departamento'
      });
    }
  }

  // Obtener todos los municipios
  static async getAllMunicipalities(req, res) {
    try {
      const { 
        department,
        withStats,
        limit = 100,
        offset = 0
      } = req.query;

      console.log('🔄 Obteniendo municipios:', req.query);

      const filters = {
        department: department ? parseInt(department) : null,
        withStats: withStats === 'true',
        limit: Math.min(parseInt(limit), 500), // Máximo 500 para municipios
        offset: parseInt(offset)
      };

      const result = await Location.getAllMunicipalities(filters);

      console.log('✅ Municipios obtenidos:', { 
        count: result.municipalities?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Municipios obtenidos exitosamente',
        data: {
          municipalities: result.municipalities || result,
          departmentFilter: filters.department,
          pagination: result.total ? {
            total: result.total,
            limit: filters.limit,
            offset: filters.offset,
            totalPages: Math.ceil(result.total / filters.limit),
            currentPage: Math.floor(filters.offset / filters.limit) + 1
          } : null
        }
      });

    } catch (error) {
      console.error('Error obteniendo municipios:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener municipios'
      });
    }
  }

  // Obtener municipio por ID
  static async getMunicipalityById(req, res) {
    try {
      const { id } = req.params;
      const { withStats } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del municipio debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo municipio:', id);

      const municipality = await Location.getMunicipalityById(parseInt(id), withStats === 'true');

      if (!municipality) {
        console.log('❌ Municipio no encontrado:', id);
        return res.status(404).json({
          success: false,
          error: 'Municipio no encontrado',
          message: `No se encontró un municipio con ID ${id}`
        });
      }

      console.log('✅ Municipio obtenido:', { id, name: municipality.name_municipality });

      return res.status(200).json({
        success: true,
        message: 'Municipio obtenido exitosamente',
        data: { municipality }
      });

    } catch (error) {
      console.error('Error obteniendo municipio:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener municipio'
      });
    }
  }

  // Obtener municipios por departamento
  static async getMunicipalitiesByDepartment(req, res) {
    try {
      const { departmentId } = req.params;
      const { 
        withStats,
        limit = 100,
        offset = 0
      } = req.query;

      // Validar departmentId
      if (!departmentId || isNaN(departmentId)) {
        return res.status(400).json({
          success: false,
          error: 'ID de departamento inválido',
          message: 'El ID del departamento debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo municipios por departamento:', departmentId);

      // Verificar que el departamento existe
      const department = await Location.getDepartmentById(parseInt(departmentId));
      if (!department) {
        return res.status(404).json({
          success: false,
          error: 'Departamento no encontrado',
          message: `No se encontró un departamento con ID ${departmentId}`
        });
      }

      const options = {
        withStats: withStats === 'true',
        limit: Math.min(parseInt(limit), 200),
        offset: parseInt(offset)
      };

      const result = await Location.getMunicipalitiesByDepartment(parseInt(departmentId), options);

      console.log('✅ Municipios por departamento obtenidos:', { 
        departmentId, 
        count: result.municipalities?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Municipios por departamento obtenidos exitosamente',
        data: {
          municipalities: result.municipalities || result,
          department: {
            id: parseInt(departmentId),
            name: department.name_department
          },
          pagination: result.total ? {
            total: result.total,
            limit: options.limit,
            offset: options.offset,
            totalPages: Math.ceil(result.total / options.limit),
            currentPage: Math.floor(options.offset / options.limit) + 1
          } : null
        }
      });

    } catch (error) {
      console.error('Error obteniendo municipios por departamento:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener municipios por departamento'
      });
    }
  }

  // Obtener estadísticas geográficas
  static async getLocationStats(req, res) {
    try {
      console.log('🔄 Obteniendo estadísticas geográficas');

      const stats = await Location.getStats();

      console.log('✅ Estadísticas geográficas obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas geográficas obtenidas exitosamente',
        data: { stats }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas geográficas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas geográficas'
      });
    }
  }

  // Buscar ubicaciones (departamentos y municipios)
  static async searchLocations(req, res) {
    try {
      const { 
        q: query,
        type, // 'department', 'municipality', 'all'
        department,
        limit = 20,
        offset = 0
      } = req.query;

      // Validar query mínimo
      if (!query || query.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Query inválido',
          message: 'El término de búsqueda debe tener al menos 2 caracteres'
        });
      }

      // Validar type si se proporciona
      const validTypes = ['department', 'municipality', 'all'];
      if (type && !validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          error: 'Tipo inválido',
          message: `El tipo debe ser uno de: ${validTypes.join(', ')}`
        });
      }

      console.log('🔍 Buscando ubicaciones:', { query, type, department });

      const searchParams = {
        query: query.trim(),
        type: type || 'all',
        department: department ? parseInt(department) : null,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const results = await Location.search(searchParams);

      console.log('✅ Búsqueda de ubicaciones completada:', { 
        departments: results.departments?.length || 0,
        municipalities: results.municipalities?.length || 0 
      });

      return res.status(200).json({
        success: true,
        message: 'Búsqueda de ubicaciones completada exitosamente',
        data: {
          ...results,
          searchQuery: query,
          searchType: searchParams.type,
          totalResults: (results.departments?.length || 0) + (results.municipalities?.length || 0)
        }
      });

    } catch (error) {
      console.error('Error en búsqueda de ubicaciones:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al buscar ubicaciones'
      });
    }
  }

  // Obtener jerarquía completa (departamentos con sus municipios)
  static async getLocationHierarchy(req, res) {
    try {
      const { withStats } = req.query;

      console.log('🔄 Obteniendo jerarquía de ubicaciones');

      const hierarchy = await Location.getHierarchy(withStats === 'true');

      console.log('✅ Jerarquía de ubicaciones obtenida:', { 
        departments: hierarchy.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Jerarquía de ubicaciones obtenida exitosamente',
        data: {
          hierarchy,
          totalDepartments: hierarchy.length,
          totalMunicipalities: hierarchy.reduce((sum, dept) => 
            sum + (dept.municipalities?.length || 0), 0
          )
        }
      });

    } catch (error) {
      console.error('Error obteniendo jerarquía de ubicaciones:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener jerarquía de ubicaciones'
      });
    }
  }
}

module.exports = LocationController;