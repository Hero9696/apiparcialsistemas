const Area = require('../models/Area');

class AreaController {

  // Obtener todas las áreas
  static async getAllAreas(req, res) {
    try {
      const { 
        active,
        withStats,
        withPatients,
        limit = 20,
        offset = 0
      } = req.query;

      console.log('🔄 Obteniendo áreas con filtros:', req.query);

      const filters = {
        active: active !== undefined ? active === 'true' : null,
        withStats: withStats === 'true',
        withPatients: withPatients === 'true',
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Area.getAll(filters);

      console.log('✅ Áreas obtenidas:', { 
        count: result.areas?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Áreas obtenidas exitosamente',
        data: {
          areas: result.areas || result,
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
      console.error('Error obteniendo áreas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener áreas'
      });
    }
  }

  // Obtener área por ID
  static async getAreaById(req, res) {
    try {
      const { id } = req.params;
      const { withStats, withPatients } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del área debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo área:', id);

      const options = {
        withStats: withStats === 'true',
        withPatients: withPatients === 'true'
      };

      const area = await Area.getById(parseInt(id), options);

      if (!area) {
        console.log('❌ Área no encontrada:', id);
        return res.status(404).json({
          success: false,
          error: 'Área no encontrada',
          message: `No se encontró un área con ID ${id}`
        });
      }

      console.log('✅ Área obtenida:', { id, name: area.name_area });

      return res.status(200).json({
        success: true,
        message: 'Área obtenida exitosamente',
        data: { area }
      });

    } catch (error) {
      console.error('Error obteniendo área:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener área'
      });
    }
  }

  // Obtener estadísticas de un área
  static async getAreaStats(req, res) {
    try {
      const { id } = req.params;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del área debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo estadísticas de área:', id);

      // Verificar que el área existe
      const area = await Area.getById(parseInt(id));
      if (!area) {
        return res.status(404).json({
          success: false,
          error: 'Área no encontrada',
          message: `No se encontró un área con ID ${id}`
        });
      }

      const stats = await Area.getStats(parseInt(id));

      console.log('✅ Estadísticas de área obtenidas:', { 
        areaId: id, 
        patients: stats.total_patients 
      });

      return res.status(200).json({
        success: true,
        message: 'Estadísticas de área obtenidas exitosamente',
        data: {
          areaId: parseInt(id),
          areaName: area.name_area,
          stats
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas de área:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas de área'
      });
    }
  }

  // Obtener estadísticas generales de todas las áreas
  static async getAllAreasStats(req, res) {
    try {
      console.log('🔄 Obteniendo estadísticas generales de áreas');

      const stats = await Area.getAllStats();

      console.log('✅ Estadísticas generales de áreas obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas generales de áreas obtenidas exitosamente',
        data: { stats }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas generales de áreas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas generales de áreas'
      });
    }
  }

  // Obtener pacientes de un área
  static async getAreaPatients(req, res) {
    try {
      const { id } = req.params;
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
      } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del área debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo pacientes de área:', id);

      // Verificar que el área existe
      const area = await Area.getById(parseInt(id));
      if (!area) {
        return res.status(404).json({
          success: false,
          error: 'Área no encontrada',
          message: `No se encontró un área con ID ${id}`
        });
      }

      const filters = {
        available: available === 'true',
        branch: branch ? parseInt(branch) : null,
        gender,
        minAge: minAge ? parseInt(minAge) : null,
        maxAge: maxAge ? parseInt(maxAge) : null,
        department: department ? parseInt(department) : null,
        municipality: municipality ? parseInt(municipality) : null,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Area.getPatients(parseInt(id), filters);

      console.log('✅ Pacientes de área obtenidos:', { 
        areaId: id, 
        count: result.patients?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Pacientes de área obtenidos exitosamente',
        data: {
          patients: result.patients || result,
          area: {
            id: parseInt(id),
            name: area.name_area,
            description: area.description_area
          },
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
      console.error('Error obteniendo pacientes de área:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener pacientes de área'
      });
    }
  }

  // Buscar áreas
  static async searchAreas(req, res) {
    try {
      const { 
        q: query,
        active,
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

      console.log('🔍 Buscando áreas:', { query, filtros: req.query });

      const searchParams = {
        query: query.trim(),
        active: active !== undefined ? active === 'true' : null,
        limit: Math.min(parseInt(limit), 50),
        offset: parseInt(offset)
      };

      const results = await Area.search(searchParams);

      console.log('✅ Búsqueda de áreas completada:', { 
        resultados: results.areas?.length || results.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Búsqueda de áreas completada exitosamente',
        data: {
          areas: results.areas || results,
          searchQuery: query,
          totalResults: results.total || (results.areas?.length || results.length),
          pagination: results.total ? {
            total: results.total,
            limit: searchParams.limit,
            offset: searchParams.offset,
            totalPages: Math.ceil(results.total / searchParams.limit),
            currentPage: Math.floor(searchParams.offset / searchParams.limit) + 1
          } : null
        }
      });

    } catch (error) {
      console.error('Error en búsqueda de áreas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al buscar áreas'
      });
    }
  }

  // Obtener áreas más populares (con más pacientes)
  static async getPopularAreas(req, res) {
    try {
      const { limit = 10 } = req.query;

      console.log('🔄 Obteniendo áreas más populares');

      const popularAreas = await Area.getPopular(Math.min(parseInt(limit), 20));

      console.log('✅ Áreas populares obtenidas:', { count: popularAreas.length });

      return res.status(200).json({
        success: true,
        message: 'Áreas más populares obtenidas exitosamente',
        data: {
          areas: popularAreas,
          count: popularAreas.length
        }
      });

    } catch (error) {
      console.error('Error obteniendo áreas populares:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener áreas populares'
      });
    }
  }

  // Comparar áreas (estadísticas comparativas)
  static async compareAreas(req, res) {
    try {
      const { ids } = req.query; // Comma-separated list of area IDs

      // Validar IDs
      if (!ids) {
        return res.status(400).json({
          success: false,
          error: 'IDs requeridos',
          message: 'Se requiere al menos un ID de área para comparar'
        });
      }

      const areaIds = ids.split(',')
        .map(id => parseInt(id.trim()))
        .filter(id => !isNaN(id));

      if (areaIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'IDs inválidos',
          message: 'No se proporcionaron IDs válidos'
        });
      }

      if (areaIds.length > 5) {
        return res.status(400).json({
          success: false,
          error: 'Demasiadas áreas',
          message: 'Se pueden comparar máximo 5 áreas'
        });
      }

      console.log('🔄 Comparando áreas:', areaIds);

      const comparison = await Area.compare(areaIds);

      console.log('✅ Comparación de áreas completada:', { areas: areaIds.length });

      return res.status(200).json({
        success: true,
        message: 'Comparación de áreas completada exitosamente',
        data: {
          comparison,
          areaIds,
          comparedAreasCount: comparison.areas?.length || 0
        }
      });

    } catch (error) {
      console.error('Error comparando áreas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al comparar áreas'
      });
    }
  }
}

module.exports = AreaController;