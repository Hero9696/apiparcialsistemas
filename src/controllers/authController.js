const RegisteredDonor = require('../models/RegisteredDonor');
const { generateToken } = require('../middleware/auth');

class AuthController {

  // Registro de nuevo donador
  static async register(req, res) {
    try {
      const {
        email,
        username,
        password,
        confirmPassword,
        firstName,
        lastName,
        country,
        zipCode,
        state,
        address,
        city,
        phone,
        mobile,
        title,
        unit
      } = req.body;

      // Validaciones básicas
      if (!email || !username || !password || !firstName || !lastName) {
        return res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Email, username, contraseña, nombre y apellido son requeridos'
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

      // Validar longitud de contraseña
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Contraseña muy corta',
          message: 'La contraseña debe tener al menos 6 caracteres'
        });
      }

      // Validar que las contraseñas coincidan
      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          error: 'Contraseñas no coinciden',
          message: 'La contraseña y la confirmación no coinciden'
        });
      }

      // Validar longitud de username
      if (username.length < 3) {
        return res.status(400).json({
          success: false,
          error: 'Username muy corto',
          message: 'El nombre de usuario debe tener al menos 3 caracteres'
        });
      }

      console.log('🔄 Registrando nuevo donador:', { email, username, firstName, lastName });

      // Crear donador
      const result = await RegisteredDonor.create({
        email: email.toLowerCase().trim(),
        username: username.toLowerCase().trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        country,
        zipCode,
        state,
        address,
        city,
        phone,
        mobile,
        title,
        unit
      });

      // Generar token JWT
      const token = generateToken(result.donorId, result.email, result.username);

      console.log('✅ Donador registrado exitosamente:', result.donorId);

      return res.status(201).json({
        success: true,
        message: 'Donador registrado exitosamente',
        data: {
          donor: {
            id: result.donorId,
            email: result.email,
            username: result.username,
            firstName: result.firstName,
            lastName: result.lastName
          },
          token,
          tokenType: 'Bearer'
        }
      });

    } catch (error) {
      console.error('Error en registro:', error);

      if (error.message.includes('ya está registrado') || 
          error.message.includes('ya está en uso')) {
        return res.status(409).json({
          success: false,
          error: 'Datos duplicados',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al registrar donador'
      });
    }
  }

  // Login de donador
  static async login(req, res) {
    try {
      const { emailOrUsername, password } = req.body;

      // Validaciones básicas
      if (!emailOrUsername || !password) {
        return res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Email/username y contraseña son requeridos'
        });
      }

      console.log('🔄 Intentando login:', { emailOrUsername });

      // Autenticar donador
      const donor = await RegisteredDonor.authenticate({
        emailOrUsername: emailOrUsername.toLowerCase().trim(),
        password
      });

      // Generar token JWT
      const token = generateToken(donor.id, donor.email, donor.username);

      console.log('✅ Login exitoso:', donor.id);

      return res.status(200).json({
        success: true,
        message: 'Login exitoso',
        data: {
          donor: {
            id: donor.id,
            email: donor.email,
            username: donor.username,
            firstName: donor.firstName,
            lastName: donor.lastName,
            phone: donor.phone,
            registeredAt: donor.registeredAt
          },
          token,
          tokenType: 'Bearer'
        }
      });

    } catch (error) {
      console.error('Error en login:', error);

      if (error.message.includes('Usuario no encontrado') || 
          error.message.includes('Contraseña incorrecta')) {
        return res.status(401).json({
          success: false,
          error: 'Credenciales inválidas',
          message: 'Email/username o contraseña incorrectos'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al iniciar sesión'
      });
    }
  }

  // Obtener perfil del donador autenticado
  static async getProfile(req, res) {
    try {
      const donorId = req.donor.id;

      console.log('🔄 Obteniendo perfil:', donorId);

      // Obtener datos completos del donador
      const donor = await RegisteredDonor.getById(donorId);

      if (!donor) {
        return res.status(404).json({
          success: false,
          error: 'Donador no encontrado',
          message: 'No se encontraron datos del donador'
        });
      }

      // Obtener estadísticas de donaciones
      const stats = await RegisteredDonor.getDonorStats(donorId);

      console.log('✅ Perfil obtenido:', donorId);

      return res.status(200).json({
        success: true,
        message: 'Perfil obtenido exitosamente',
        data: {
          donor: {
            id: donor.id_registereddonor,
            email: donor.email_registereddonor,
            username: donor.username_registereddonor,
            title: donor.title_registereddonor,
            firstName: donor.firstname_registereddonor,
            lastName: donor.lastname_registereddonor,
            country: donor.country_registereddonor,
            zipCode: donor.zipcode_registereddonor,
            state: donor.state_registereddonor,
            address: donor.address_registereddonor,
            unit: donor.unit_registereddonor,
            city: donor.city_registereddonor,
            phone: donor.phone_registereddonor,
            mobile: donor.mobile_registereddonor,
            registeredAt: donor.createdate_registereddonor,
            updatedAt: donor.updatedate_registereddonor
          },
          stats: {
            totalDonations: stats.total_donations || 0,
            totalAmount: parseFloat(stats.total_amount) || 0,
            patientsHelped: stats.patients_helped || 0,
            lastDonationDate: stats.last_donation_date,
            firstDonationDate: stats.first_donation_date
          }
        }
      });

    } catch (error) {
      console.error('Error obteniendo perfil:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener perfil'
      });
    }
  }

  // Obtener historial de donaciones del donador autenticado
  static async getDonationHistory(req, res) {
    try {
      const donorId = req.donor.id;
      const limit = parseInt(req.query.limit) || 10;

      console.log('🔄 Obteniendo historial de donaciones:', { donorId, limit });

      // Obtener historial de donaciones
      const donations = await RegisteredDonor.getDonationHistory(donorId, limit);

      console.log('✅ Historial obtenido:', { donorId, count: donations.length });

      return res.status(200).json({
        success: true,
        message: 'Historial de donaciones obtenido exitosamente',
        data: {
          donations: donations.map(donation => ({
            id: donation.id_donation,
            amount: parseFloat(donation.amount_donation),
            currency: donation.currency_donation,
            donationType: donation.type_donation,
            paymentMethod: donation.payment_method_donation,
            notes: donation.notes_donation,
            patientName: donation.patient_name,
            patientAge: donation.age_patient,
            branchName: donation.name_branch,
            donationDate: donation.createdate_donation,
            status: donation.status_donation
          })),
          total: donations.length,
          limit
        }
      });

    } catch (error) {
      console.error('Error obteniendo historial:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener historial de donaciones'
      });
    }
  }

  // Verificar token (endpoint para validar si el token sigue siendo válido)
  static async verifyToken(req, res) {
    try {
      // Si llegamos aquí, el token es válido (pasó por el middleware)
      const donor = req.donor;

      return res.status(200).json({
        success: true,
        message: 'Token válido',
        data: {
          donor: {
            id: donor.id,
            email: donor.email,
            username: donor.username,
            firstName: donor.firstName,
            lastName: donor.lastName,
            fullName: donor.fullName
          }
        }
      });

    } catch (error) {
      console.error('Error verificando token:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al verificar token'
      });
    }
  }
}

module.exports = AuthController;