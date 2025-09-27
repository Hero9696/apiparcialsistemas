const Branch = require('../models/Branch');

class BranchController {

  // Obtener todas las sucursales
  static async getAllBranches(req, res) {
    try {
      const { 
        active,
        department,
        municipality,
        withStats,
        limit = 20,
        offset = 0 
      } = req.query;

      console.log('🔄 Obteniendo sucursales con filtros:', req.query);

      const filters = {
        active: active !== undefined ? active === 'true' : null,
        department: department ? parseInt(department) : null,
        municipality: municipality ? parseInt(municipality) : null,
        withStats: withStats === 'true',
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Branch.getAll(filters);

      console.log('✅ Sucursales obtenidas:', { 
        count: result.branches?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Sucursales obtenidas exitosamente',
        data: {
          branches: result.branches || result,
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
      console.error('Error obteniendo sucursales:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener sucursales'
      });
    }
  }

  // Obtener sucursal por ID
  static async getBranchById(req, res) {
    try {
      const { id } = req.params;
      const { withStats } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID de la sucursal debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo sucursal:', id);

      const branch = await Branch.getById(parseInt(id), withStats === 'true');

      if (!branch) {
        console.log('❌ Sucursal no encontrada:', id);
        return res.status(404).json({
          success: false,
          error: 'Sucursal no encontrada',
          message: `No se encontró una sucursal con ID ${id}`
        });
      }

      console.log('✅ Sucursal obtenida:', { id, name: branch.name_branch });

      return res.status(200).json({
        success: true,
        message: 'Sucursal obtenida exitosamente',
        data: { branch }
      });

    } catch (error) {
      console.error('Error obteniendo sucursal:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener sucursal'
      });
    }
  }

  // Obtener estadísticas de una sucursal
  static async getBranchStats(req, res) {
    try {
      const { id } = req.params;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID de la sucursal debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo estadísticas de sucursal:', id);

      // Verificar que la sucursal existe
      const branch = await Branch.getById(parseInt(id));
      if (!branch) {
        return res.status(404).json({
          success: false,
          error: 'Sucursal no encontrada',
          message: `No se encontró una sucursal con ID ${id}`
        });
      }

      const stats = await Branch.getStats(parseInt(id));

      console.log('✅ Estadísticas de sucursal obtenidas:', { 
        branchId: id, 
        patients: stats.total_patients 
      });

      return res.status(200).json({
        success: true,
        message: 'Estadísticas de sucursal obtenidas exitosamente',
        data: {
          branchId: parseInt(id),
          branchName: branch.name_branch,
          stats
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas de sucursal:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas de sucursal'
      });
    }
  }

  // Obtener estadísticas generales de todas las sucursales
  static async getAllBranchesStats(req, res) {
    try {
      console.log('🔄 Obteniendo estadísticas generales de sucursales');

      const stats = await Branch.getAllStats();

      console.log('✅ Estadísticas generales obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas generales de sucursales obtenidas exitosamente',
        data: { stats }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas generales:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas generales'
      });
    }
  }

  // Obtener sucursales por departamento
  static async getBranchesByDepartment(req, res) {
    try {
      const { departmentId } = req.params;
      const { active, limit = 20, offset = 0 } = req.query;

      // Validar departmentId
      if (!departmentId || isNaN(departmentId)) {
        return res.status(400).json({
          success: false,
          error: 'ID de departamento inválido',
          message: 'El ID del departamento debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo sucursales por departamento:', departmentId);

      const filters = {
        active: active !== undefined ? active === 'true' : null,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Branch.getByDepartment(parseInt(departmentId), filters);

      console.log('✅ Sucursales por departamento obtenidas:', { 
        departmentId, 
        count: result.branches?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Sucursales por departamento obtenidas exitosamente',
        data: {
          branches: result.branches || result,
          departmentId: parseInt(departmentId),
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
      console.error('Error obteniendo sucursales por departamento:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener sucursales por departamento'
      });
    }
  }

  // Buscar sucursales
  static async searchBranches(req, res) {
    try {
      const { 
        q: query, 
        department,
        municipality,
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

      console.log('🔍 Buscando sucursales:', { query, filtros: req.query });

      const searchParams = {
        query: query.trim(),
        department: department ? parseInt(department) : null,
        municipality: municipality ? parseInt(municipality) : null,
        active: active !== undefined ? active === 'true' : null,
        limit: Math.min(parseInt(limit), 50),
        offset: parseInt(offset)
      };

      const results = await Branch.search(searchParams);

      console.log('✅ Búsqueda de sucursales completada:', { 
        resultados: results.branches?.length || results.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Búsqueda de sucursales completada exitosamente',
        data: {
          branches: results.branches || results,
          searchQuery: query,
          totalResults: results.total || (results.branches?.length || results.length),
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
      console.error('Error en búsqueda de sucursales:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al buscar sucursales'
      });
    }
  }

  // Obtener pacientes de una sucursal
  static async getBranchPatients(req, res) {
    try {
      const { id } = req.params;
      const { 
        available,
        area,
        gender,
        minAge,
        maxAge,
        limit = 20, 
        offset = 0 
      } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID de la sucursal debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo pacientes de sucursal:', id);

      // Verificar que la sucursal existe
      const branch = await Branch.getById(parseInt(id));
      if (!branch) {
        return res.status(404).json({
          success: false,
          error: 'Sucursal no encontrada',
          message: `No se encontró una sucursal con ID ${id}`
        });
      }

      const filters = {
        available: available === 'true',
        area: area ? parseInt(area) : null,
        gender,
        minAge: minAge ? parseInt(minAge) : null,
        maxAge: maxAge ? parseInt(maxAge) : null,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Branch.getPatients(parseInt(id), filters);

      console.log('✅ Pacientes de sucursal obtenidos:', { 
        branchId: id, 
        count: result.patients?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Pacientes de sucursal obtenidos exitosamente',
        data: {
          patients: result.patients || result,
          branch: {
            id: parseInt(id),
            name: branch.name_branch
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
      console.error('Error obteniendo pacientes de sucursal:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener pacientes de sucursal'
      });
    }
  }
}

module.exports = BranchController;