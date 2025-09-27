const Donation = require('../models/Donation');

class DonationController {

  // Donación rápida (desde landing page)
  static async quickDonation(req, res) {
    try {
      const {
        amount,
        currency = 'GTQ',
        donorName,
        donorEmail,
        donorPhone,
        donorCountry = 'Guatemala',
        message,
        paymentMethod = 'credit_card'
      } = req.body;

      // Validaciones básicas
      if (!amount || !donorName || !donorEmail) {
        return res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Monto, nombre del donador y email son requeridos'
        });
      }

      // Validar monto
      const donationAmount = parseFloat(amount);
      if (isNaN(donationAmount) || donationAmount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Monto inválido',
          message: 'El monto debe ser un número mayor a 0'
        });
      }

      // Validar email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(donorEmail)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'El formato del email no es válido'
        });
      }

      console.log('🔄 Procesando donación rápida:', { 
        amount: donationAmount, 
        donor: donorName, 
        email: donorEmail 
      });

      const donationData = {
        amount: donationAmount,
        currency,
        donorData: {
          name: donorName.trim(),
          lastname: '',
          email: donorEmail.toLowerCase().trim(),
          phone: donorPhone?.trim() || null,
          country: donorCountry.trim(),
          message: message?.trim() || null
        },
        donationType: 'general',
        paymentMethod,
        notes: 'Donación rápida desde landing page'
      };

      const result = await Donation.create(donationData);

      console.log('✅ Donación rápida procesada exitosamente:', {
        donationId: result.donationId,
        donorId: result.donorId,
        amount: donationAmount
      });

      return res.status(201).json({
        success: true,
        message: 'Donación procesada exitosamente',
        data: {
          donation: {
            id: result.donationId,
            amount: donationAmount,
            currency,
            type: 'general'
          },
          donor: {
            id: result.donorId,
            name: donorName,
            email: donorEmail
          },
          transactionReference: `DON-${result.donationId}-${Date.now()}`
        }
      });

    } catch (error) {
      console.error('Error en donación rápida:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al procesar la donación'
      });
    }
  }

  // Donación completa (con selección de paciente opcional)
  static async createDonation(req, res) {
    try {
      const {
        amount,
        currency = 'GTQ',
        donorData,
        patientId,
        donationType = 'general', // 'general' or 'patient'
        paymentMethod = 'credit_card',
        notes,
        isRecurring = false,
        recurringFrequency
      } = req.body;

      // Validaciones básicas
      if (!amount || !donorData) {
        return res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Monto y datos del donador son requeridos'
        });
      }

      // Validar datos del donador
      if (!donorData.name || !donorData.email) {
        return res.status(400).json({
          success: false,
          error: 'Datos del donador incompletos',
          message: 'Nombre y email del donador son requeridos'
        });
      }

      // Validar monto
      const donationAmount = parseFloat(amount);
      if (isNaN(donationAmount) || donationAmount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Monto inválido',
          message: 'El monto debe ser un número mayor a 0'
        });
      }

      // Validar email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(donorData.email)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'El formato del email no es válido'
        });
      }

      // Validar patientId si se proporciona
      if (patientId && (isNaN(patientId) || patientId <= 0)) {
        return res.status(400).json({
          success: false,
          error: 'ID de paciente inválido',
          message: 'El ID del paciente debe ser un número válido'
        });
      }

      // Validar tipo de donación
      const validTypes = ['general', 'patient'];
      if (!validTypes.includes(donationType)) {
        return res.status(400).json({
          success: false,
          error: 'Tipo de donación inválido',
          message: `El tipo debe ser uno de: ${validTypes.join(', ')}`
        });
      }

      console.log('🔄 Procesando donación completa:', { 
        amount: donationAmount, 
        donor: donorData.name, 
        type: donationType,
        patientId 
      });

      const donationData = {
        amount: donationAmount,
        currency,
        donorData: {
          name: donorData.name.trim(),
          lastname: donorData.lastname?.trim() || '',
          email: donorData.email.toLowerCase().trim(),
          phone: donorData.phone?.trim() || null,
          country: donorData.country?.trim() || 'Guatemala',
          message: donorData.message?.trim() || null
        },
        patientId: patientId ? parseInt(patientId) : null,
        donationType,
        paymentMethod,
        notes: notes?.trim() || null,
        isRecurring,
        recurringFrequency
      };

      const result = await Donation.create(donationData);

      console.log('✅ Donación completa procesada exitosamente:', {
        donationId: result.donationId,
        donorId: result.donorId,
        amount: donationAmount,
        sponsorshipId: result.sponsorshipId
      });

      return res.status(201).json({
        success: true,
        message: 'Donación procesada exitosamente',
        data: {
          donation: {
            id: result.donationId,
            amount: donationAmount,
            currency,
            type: donationType,
            patientId: patientId ? parseInt(patientId) : null
          },
          donor: {
            id: result.donorId,
            name: donorData.name,
            email: donorData.email
          },
          sponsorship: result.sponsorshipId ? {
            id: result.sponsorshipId,
            message: 'Se ha creado un apadrinamiento'
          } : null,
          transactionReference: `DON-${result.donationId}-${Date.now()}`
        }
      });

    } catch (error) {
      console.error('Error en donación completa:', error);

      if (error.message.includes('Paciente no encontrado')) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: 'El paciente seleccionado no existe o no está disponible'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al procesar la donación'
      });
    }
  }

  // Obtener todas las donaciones con filtros
  static async getAllDonations(req, res) {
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
        limit = 20,
        offset = 0
      } = req.query;

      console.log('🔄 Obteniendo donaciones con filtros:', req.query);

      const filters = {
        type,
        dateFrom,
        dateTo,
        minAmount: minAmount ? parseFloat(minAmount) : null,
        maxAmount: maxAmount ? parseFloat(maxAmount) : null,
        currency,
        patientId: patientId ? parseInt(patientId) : null,
        donorId: donorId ? parseInt(donorId) : null,
        country,
        paymentMethod,
        status,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Donation.getAll(filters);

      console.log('✅ Donaciones obtenidas:', { 
        count: result.donations?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Donaciones obtenidas exitosamente',
        data: {
          donations: result.donations || result,
          pagination: result.total ? {
            total: result.total,
            limit: filters.limit,
            offset: filters.offset,
            totalPages: Math.ceil(result.total / filters.limit),
            currentPage: Math.floor(filters.offset / filters.limit) + 1
          } : null,
          filters: {
            applied: Object.keys(filters).filter(key => 
              filters[key] !== null && filters[key] !== undefined
            ),
            totalFilters: Object.keys(req.query).length
          }
        }
      });

    } catch (error) {
      console.error('Error obteniendo donaciones:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donaciones'
      });
    }
  }

  // Obtener donación por ID
  static async getDonationById(req, res) {
    try {
      const { id } = req.params;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID de la donación debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo donación:', id);

      const donation = await Donation.getById(parseInt(id));

      if (!donation) {
        console.log('❌ Donación no encontrada:', id);
        return res.status(404).json({
          success: false,
          error: 'Donación no encontrada',
          message: `No se encontró una donación con ID ${id}`
        });
      }

      console.log('✅ Donación obtenida:', { 
        id, 
        amount: donation.amount_donation,
        donor: donation.donor_name 
      });

      return res.status(200).json({
        success: true,
        message: 'Donación obtenida exitosamente',
        data: { donation }
      });

    } catch (error) {
      console.error('Error obteniendo donación:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donación'
      });
    }
  }

  // Obtener estadísticas de donaciones
  static async getDonationStats(req, res) {
    try {
      const { 
        dateFrom,
        dateTo,
        groupBy = 'month', // 'day', 'week', 'month', 'year'
        currency
      } = req.query;

      console.log('🔄 Obteniendo estadísticas de donaciones:', { 
        dateFrom, dateTo, groupBy, currency 
      });

      const filters = {
        dateFrom,
        dateTo,
        groupBy,
        currency
      };

      const stats = await Donation.getStats(filters);

      console.log('✅ Estadísticas de donaciones obtenidas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas de donaciones obtenidas exitosamente',
        data: { 
          stats,
          period: {
            from: dateFrom || 'inicio',
            to: dateTo || 'presente',
            groupBy
          },
          filters: filters
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas de donaciones:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas'
      });
    }
  }

  // Obtener donaciones por paciente
  static async getDonationsByPatient(req, res) {
    try {
      const { patientId } = req.params;
      const { 
        dateFrom,
        dateTo,
        limit = 20,
        offset = 0
      } = req.query;

      // Validar patientId
      if (!patientId || isNaN(patientId)) {
        return res.status(400).json({
          success: false,
          error: 'ID de paciente inválido',
          message: 'El ID del paciente debe ser un número válido'
        });
      }

      console.log('🔄 Obteniendo donaciones por paciente:', patientId);

      const filters = {
        dateFrom,
        dateTo,
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      };

      const result = await Donation.getByPatient(parseInt(patientId), filters);

      console.log('✅ Donaciones por paciente obtenidas:', { 
        patientId, 
        count: result.donations?.length || result.length 
      });

      return res.status(200).json({
        success: true,
        message: 'Donaciones por paciente obtenidas exitosamente',
        data: {
          donations: result.donations || result,
          patientId: parseInt(patientId),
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
      console.error('Error obteniendo donaciones por paciente:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener donaciones por paciente'
      });
    }
  }

  // Actualizar donación
  static async updateDonation(req, res) {
    try {
      const { id } = req.params;
      const { notes, status } = req.body;

      // Validar ID
      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'El ID de la donación debe ser un número válido'
        });
      }

      // Verificar que la donación existe
      const existingDonation = await Donation.getById(parseInt(id));
      if (!existingDonation) {
        return res.status(404).json({
          success: false,
          error: 'Donación no encontrada',
          message: `No se encontró una donación con ID ${id}`
        });
      }

      console.log('🔄 Actualizando donación:', id);

      const updateData = {};
      if (notes !== undefined) updateData.notes = notes?.trim() || null;
      if (status !== undefined) updateData.status = status;

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Sin datos para actualizar',
          message: 'Se requiere al menos un campo para actualizar'
        });
      }

      const updated = await Donation.update(parseInt(id), updateData);

      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo actualizar la donación'
        });
      }

      console.log('✅ Donación actualizada:', id);

      return res.status(200).json({
        success: true,
        message: 'Donación actualizada exitosamente',
        data: {
          donationId: parseInt(id),
          updatedFields: Object.keys(updateData)
        }
      });

    } catch (error) {
      console.error('Error actualizando donación:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al actualizar donación'
      });
    }
  }
}

module.exports = DonationController;