const Donor = require('../models/Donor');

class DonorController {

  // Obtener todos los donadores
  static async getAllDonors(req, res) {
    try {
      const { 
        active,
        country,
        withStats,
        dateFrom,
        dateTo,
        limit = 20,
        offset = 0
      } = req.query;

      console.log('🔄 Obteniendo donadores con filtros:', req.query);

      const filters = {
        active: active !== undefined ? active === 'true' : null,
        country,
        withStats: withStats === 'true',
        dateFrom,
        dateTo,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Donor.getAll(filters);

      console.log('✅ Donadores obtenidos:', { 
        count: result.donors?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Donadores obtenidos exitosamente',
        data: {
          donors: result.donors || result,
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
      console.error('Error obteniendo donadores:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donadores'
      });
    }
  }

  // Obtener donador por ID
  static async getDonorById(req, res) {
    try {
      const { id } = req.params;
      const { withDonations, withStats } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del donador debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo donador:', id);

      const options = {
        withDonations: withDonations === 'true',
        withStats: withStats === 'true'
      };

      const donor = await Donor.getById(parseInt(id), options);

      if (!donor) {
        console.log('❌ Donador no encontrado:', id);
        return res.status(404).json({
          success: false,
          error: 'Donador no encontrado',
          message: `No se encontró un donador con ID ${id}`
        });
      }

      console.log('✅ Donador obtenido:', { 
        id, 
        name: `${donor.name_donor} ${donor.lastname_donor}`,
        email: donor.email_donor 
      });

      return res.status(200).json({
        success: true,
        message: 'Donador obtenido exitosamente',
        data: { donor }
      });

    } catch (error) {
      console.error('Error obteniendo donador:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donador'
      });
    }
  }

  // Crear nuevo donador
  static async createDonor(req, res) {
    try {
      const {
        name,
        lastname,
        email,
        phone,
        country = 'Guatemala',
        zipcode,
        state,
        address,
        city,
        message
      } = req.body;

      // Validaciones básicas
      if (!name || !email) {
        return res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Nombre y email son requeridos'
        });
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'El formato del email no es válido'
        });
      }

      console.log('🔄 Creando donador:', { name, email, country });

      const donorData = {
        name: name.trim(),
        lastname: lastname?.trim() || '',
        email: email.toLowerCase().trim(),
        phone: phone?.trim() || null,
        country: country.trim(),
        zipcode: zipcode?.trim() || '01001',
        state: state?.trim() || 'Guatemala',
        address: address?.trim() || 'Sin dirección especificada',
        city: city?.trim() || 'Guatemala',
        message: message?.trim() || null
      };

      const result = await Donor.create(donorData);

      console.log('✅ Donador creado exitosamente:', { 
        id: result.donorId, 
        name: donorData.name, 
        email: donorData.email 
      });

      return res.status(201).json({
        success: true,
        message: 'Donador creado exitosamente',
        data: {
          donor: {
            id: result.donorId,
            name: donorData.name,
            lastname: donorData.lastname,
            email: donorData.email,
            phone: donorData.phone,
            country: donorData.country
          }
        }
      });

    } catch (error) {
      console.error('Error creando donador:', error);

      if (error.message.includes('email ya existe') || error.message.includes('Duplicate')) {
        return res.status(409).json({
          success: false,
          error: 'Email duplicado',
          message: 'Ya existe un donador con este email'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al crear donador'
      });
    }
  }

  // Actualizar donador
  static async updateDonor(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        lastname,
        email,
        phone,
        country,
        message
      } = req.body;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del donador debe ser un número válido'
        });
      }

      // Verificar que el donador existe
      const existingDonor = await Donor.getById(parseInt(id));
      if (!existingDonor) {
        return res.status(404).json({
          success: false,
          error: 'Donador no encontrado',
          message: `No se encontró un donador con ID ${id}`
        });
      }

      // Validar email si se proporciona
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return res.status(400).json({
            success: false,
            error: 'Email inválido',
            message: 'El formato del email no es válido'
          });
        }
      }

      console.log('🔄 Actualizando donador:', id);

      const updateData = {};
      if (name) updateData.name = name.trim();
      if (lastname !== undefined) updateData.lastname = lastname?.trim() || '';
      if (email) updateData.email = email.toLowerCase().trim();
      if (phone !== undefined) updateData.phone = phone?.trim() || null;
      if (country) updateData.country = country.trim();
      if (message !== undefined) updateData.message = message?.trim() || null;

      const updated = await Donor.update(parseInt(id), updateData);

      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo actualizar el donador'
        });
      }

      console.log('✅ Donador actualizado:', id);

      return res.status(200).json({
        success: true,
        message: 'Donador actualizado exitosamente',
        data: {
          donorId: parseInt(id),
          updatedFields: Object.keys(updateData)
        }
      });

    } catch (error) {
      console.error('Error actualizando donador:', error);

      if (error.message.includes('email ya existe') || error.message.includes('Duplicate')) {
        return res.status(409).json({
          success: false,
          error: 'Email duplicado',
          message: 'Ya existe otro donador con este email'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al actualizar donador'
      });
    }
  }

  // Obtener donaciones de un donador
  static async getDonorDonations(req, res) {
    try {
      const { id } = req.params;
      const { 
        dateFrom,
        dateTo,
        type,
        limit = 20, 
        offset = 0 
      } = req.query;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del donador debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo donaciones del donador:', id);

      // Verificar que el donador existe
      const donor = await Donor.getById(parseInt(id));
      if (!donor) {
        return res.status(404).json({
          success: false,
          error: 'Donador no encontrado',
          message: `No se encontró un donador con ID ${id}`
        });
      }

      const filters = {
        dateFrom,
        dateTo,
        type,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Donor.getDonations(parseInt(id), filters);

      console.log('✅ Donaciones del donador obtenidas:', { 
        donorId: id, 
        count: result.donations?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Donaciones del donador obtenidas exitosamente',
        data: {
          donations: result.donations || result,
          donor: {
            id: parseInt(id),
            name: `${donor.name_donor} ${donor.lastname_donor}`.trim(),
            email: donor.email_donor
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
      console.error('Error obteniendo donaciones del donador:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donaciones del donador'
      });
    }
  }

  // Obtener estadísticas de un donador
  static async getDonorStats(req, res) {
    try {
      const { id } = req.params;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID del donador debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo estadísticas del donador:', id);

      // Verificar que el donador existe
      const donor = await Donor.getById(parseInt(id));
      if (!donor) {
        return res.status(404).json({
          success: false,
          error: 'Donador no encontrado',
          message: `No se encontró un donador con ID ${id}`
        });
      }

      const stats = await Donor.getStats(parseInt(id));

      console.log('✅ Estadísticas del donador obtenidas:', { 
        donorId: id, 
        donations: stats.total_donations 
      });

      return res.status(200).json({
        success: true,
        message: 'Estadísticas del donador obtenidas exitosamente',
        data: {
          donorId: parseInt(id),
          donorName: `${donor.name_donor} ${donor.lastname_donor}`.trim(),
          stats
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas del donador:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas del donador'
      });
    }
  }

  // Buscar donadores
  static async searchDonors(req, res) {
    try {
      const { 
        q: query,
        country,
        dateFrom,
        dateTo,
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

      console.log('🔍 Buscando donadores:', { query, filtros: req.query });

      const searchParams = {
        query: query.trim(),
        country,
        dateFrom,
        dateTo,
        limit: Math.min(parseInt(limit), 50),
        offset: parseInt(offset)
      };

      const results = await Donor.search(searchParams);

      console.log('✅ Búsqueda de donadores completada:', { 
        resultados: results.donors?.length || results.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Búsqueda de donadores completada exitosamente',
        data: {
          donors: results.donors || results,
          searchQuery: query,
          totalResults: results.total || (results.donors?.length || results.length),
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
      console.error('Error en búsqueda de donadores:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al buscar donadores'
      });
    }
  }

  // Obtener donadores por país
  static async getDonorsByCountry(req, res) {
    try {
      const { country } = req.params;
      const { limit = 20, offset = 0, withStats } = req.query;

      // Validar país
      if (!country || country.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'País inválido',
          message: 'Se requiere un nombre de país válido'
        });
      }

      console.log('🔄 Obteniendo donadores por país:', country);

      const filters = {
        withStats: withStats === 'true',
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Donor.getByCountry(country.trim(), filters);

      console.log('✅ Donadores por país obtenidos:', { 
        country, 
        count: result.donors?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Donadores por país obtenidos exitosamente',
        data: {
          donors: result.donors || result,
          country,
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
      console.error('Error obteniendo donadores por país:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donadores por país'
      });
    }
  }

  // Obtener estadísticas generales de donadores
  static async getAllDonorsStats(req, res) {
    try {
      console.log('🔄 Obteniendo estadísticas generales de donadores');

      const stats = await Donor.getAllStats();

      console.log('✅ Estadísticas generales de donadores obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas generales de donadores obtenidas exitosamente',
        data: { stats }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas generales de donadores:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas generales de donadores'
      });
    }
  }
}

module.exports = DonorController;