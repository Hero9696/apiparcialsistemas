const Patient = require('../models/Patient');

class PatientController {

  // Obtener todos los pacientes con filtros
  static async getAllPatients(req, res) {
    try {
      const {
        available,
        branch,
        area,
        gender,
        minAge,
        maxAge,
        department,
        municipality,
        search,
        limit = 20,
        offset = 0
      } = req.query;

      console.log('🔄 Obteniendo pacientes con filtros:', req.query);

      const filters = {
        available: available === 'true',
        branch: branch ? parseInt(branch) : null,
        area: area ? parseInt(area) : null,
        gender,
        minAge: minAge ? parseInt(minAge) : null,
        maxAge: maxAge ? parseInt(maxAge) : null,
        department: department ? parseInt(department) : null,
        municipality: municipality ? parseInt(municipality) : null,
        search,
        limit: Math.min(parseInt(limit), 100), // Máximo 100
        offset: parseInt(offset)
      };

      const result = await Patient.getAll(filters);

      console.log('✅ Pacientes obtenidos:', { 
        count: result.patients?.length || 0, 
        total: result.total 
      });

      return res.status(200).json({
        success: true,
        message: 'Pacientes obtenidos exitosamente',
        data: {
          patients: result.patients || result, // Compatibilidad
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
      console.error('Error obteniendo pacientes:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener pacientes'
      });
    }
  }

  // Obtener paciente por ID
  static async getPatientById(req, res) {
    try {
      const { id } = req.params;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del paciente debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo paciente:', id);

      const patient = await Patient.getById(parseInt(id));

      if (!patient) {
        console.log('❌ Paciente no encontrado:', id);
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${id}`
        });
      }

      console.log('✅ Paciente obtenido:', { id, name: `${patient.firstname_patient} ${patient.lastname_patient}` });

      return res.status(200).json({
        success: true,
        message: 'Paciente obtenido exitosamente',
        data: { patient }
      });

    } catch (error) {
      console.error('Error obteniendo paciente:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener paciente'
      });
    }
  }

  // Obtener estadísticas de pacientes
  static async getPatientStats(req, res) {
    try {
      console.log('🔄 Obteniendo estadísticas de pacientes');

      const stats = await Patient.getStats();

      console.log('✅ Estadísticas obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: { stats }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas'
      });
    }
  }

  // Buscar pacientes con filtros avanzados
  static async searchPatients(req, res) {
    try {
      const {
        q: query,
        branch,
        area,
        gender,
        minAge,
        maxAge,
        department,
        municipality,
        available,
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

      console.log('🔍 Buscando pacientes:', { query, filtros: req.query });

      const searchParams = {
        query: query.trim(),
        branch: branch ? parseInt(branch) : null,
        area: area ? parseInt(area) : null,
        gender,
        minAge: minAge ? parseInt(minAge) : null,
        maxAge: maxAge ? parseInt(maxAge) : null,
        department: department ? parseInt(department) : null,
        municipality: municipality ? parseInt(municipality) : null,
        available: available === 'true',
        limit: Math.min(parseInt(limit), 50),
        offset: parseInt(offset)
      };

      const results = await Patient.search(searchParams);

      console.log('✅ Búsqueda completada:', { 
        resultados: results.patients?.length || 0 
      });

      return res.status(200).json({
        success: true,
        message: 'Búsqueda completada exitosamente',
        data: {
          patients: results.patients || results,
          searchQuery: query,
          totalResults: results.total || (results.patients?.length || results.length),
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
      console.error('Error en búsqueda de pacientes:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al buscar pacientes'
      });
    }
  }

  // Obtener pacientes por sucursal
  static async getPatientsByBranch(req, res) {
    try {
      const { branchId } = req.params;
      const { limit = 20, offset = 0 } = req.query;

      // Validar branchId
      if (!branchId || isNaN(branchId)) {
        return res.status(400).json({
          success: false,
          error: 'ID de sucursal inválido',
          message: 'El ID de la sucursal debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo pacientes por sucursal:', branchId);

      const result = await Patient.getByBranch(parseInt(branchId), {
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      });

      console.log('✅ Pacientes por sucursal obtenidos:', { 
        branchId, 
        count: result.patients?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Pacientes por sucursal obtenidos exitosamente',
        data: {
          patients: result.patients || result,
          branchId: parseInt(branchId),
          pagination: result.total ? {
            total: result.total,
            limit: Math.min(parseInt(limit), 100),
            offset: parseInt(offset),
            totalPages: Math.ceil(result.total / Math.min(parseInt(limit), 100)),
            currentPage: Math.floor(parseInt(offset) / Math.min(parseInt(limit), 100)) + 1
          } : null
        }
      });

    } catch (error) {
      console.error('Error obteniendo pacientes por sucursal:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener pacientes por sucursal'
      });
    }
  }

  // Obtener pacientes similares
  static async getSimilarPatients(req, res) {
    try {
      const { id } = req.params;
      const { limit = 5 } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del paciente debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo pacientes similares a:', id);

      const similarPatients = await Patient.getSimilar(parseInt(id), Math.min(parseInt(limit), 20));

      console.log('✅ Pacientes similares obtenidos:', { 
        patientId: id, 
        similares: similarPatients.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Pacientes similares obtenidos exitosamente',
        data: {
          similarPatients,
          referencePatientId: parseInt(id),
          count: similarPatients.length
        }
      });

    } catch (error) {
      console.error('Error obteniendo pacientes similares:', error);

      if (error.message.includes('no encontrado')) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: 'No se encontró el paciente de referencia'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener pacientes similares'
      });
    }
  }

  // Actualizar foto del paciente
  static async updatePatientPhoto(req, res) {
    try {
      const { id } = req.params;
      const { photoUrl } = req.body;

      // Validaciones
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del paciente debe ser un número válido'
        });
      }

      if (!photoUrl || typeof photoUrl !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'URL de foto inválida',
          message: 'Se requiere una URL válida para la foto'
        });
      }

      // Validar formato básico de URL
      try {
        new URL(photoUrl);
      } catch (urlError) {
        return res.status(400).json({
          success: false,
          error: 'URL malformada',
          message: 'La URL de la foto no tiene un formato válido'
        });
      }

      console.log('🔄 Actualizando foto del paciente:', { id, photoUrl });

      const updated = await Patient.updatePhoto(parseInt(id), photoUrl);

      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${id}`
        });
      }

      console.log('✅ Foto actualizada:', id);

      return res.status(200).json({
        success: true,
        message: 'Foto del paciente actualizada exitosamente',
        data: {
          patientId: parseInt(id),
          newPhotoUrl: photoUrl
        }
      });

    } catch (error) {
      console.error('Error actualizando foto del paciente:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al actualizar la foto del paciente'
      });
    }
  }
}

module.exports = PatientController;