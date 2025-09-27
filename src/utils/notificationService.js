// Sistema básico de notificaciones para CADEP
const { formatCurrency, formatDateTime } = require('./helpers');

class NotificationService {
  
  // Crear notificación de confirmación de donación
  static createDonationConfirmation(donation, donorInfo, patientInfo = null) {
    const isPatientDonation = patientInfo !== null;
    
    const notification = {
      type: 'donation_confirmation',
      recipient: {
        name: donorInfo.fullName || `${donorInfo.firstName} ${donorInfo.lastName}`,
        email: donorInfo.email
      },
      donation: {
        id: donation.id,
        transactionId: donation.transactionId,
        amount: formatCurrency(donation.amount, donation.currency),
        paymentMethod: donation.paymentMethod,
        date: formatDateTime(donation.createdAt)
      },
      ...(isPatientDonation && {
        patient: {
          id: patientInfo.id,
          name: patientInfo.fullName,
          age: patientInfo.age,
          photoUrl: patientInfo.photoUrl
        }
      }),
      template: isPatientDonation ? 'patient_donation_confirmation' : 'general_donation_confirmation',
      createdAt: new Date().toISOString()
    };
    
    return notification;
  }

  // Crear notificación de fallo en el pago
  static createPaymentFailure(paymentData, donorInfo, error) {
    return {
      type: 'payment_failure',
      recipient: {
        name: donorInfo.fullName || `${donorInfo.firstName} ${donorInfo.lastName}`,
        email: donorInfo.email
      },
      payment: {
        amount: formatCurrency(paymentData.amount, paymentData.currency),
        paymentMethod: paymentData.paymentMethod,
        errorCode: error.error,
        errorMessage: error.message,
        attemptedAt: new Date().toISOString()
      },
      template: 'payment_failure',
      createdAt: new Date().toISOString()
    };
  }

  // Crear notificación para CADEP de nueva donación recibida
  static createNewDonationAlert(donation, donorInfo, patientInfo = null) {
    const isPatientDonation = patientInfo !== null;
    
    return {
      type: 'new_donation_alert',
      recipient: {
        name: 'Equipo CADEP',
        email: 'donations@cadep.org' // Email interno de CADEP
      },
      donation: {
        id: donation.id,
        transactionId: donation.transactionId,
        amount: formatCurrency(donation.amount, donation.currency),
        paymentMethod: donation.paymentMethod,
        date: formatDateTime(donation.createdAt),
        notes: donation.notes
      },
      donor: {
        name: donorInfo.fullName || `${donorInfo.firstName} ${donorInfo.lastName}`,
        email: donorInfo.email,
        type: donation.donorType === 'R' ? 'Registrado' : 'Simple'
      },
      ...(isPatientDonation && {
        patient: {
          id: patientInfo.id,
          name: patientInfo.fullName,
          age: patientInfo.age
        }
      }),
      template: isPatientDonation ? 'staff_patient_donation_alert' : 'staff_general_donation_alert',
      createdAt: new Date().toISOString()
    };
  }

  // Crear notificación de resumen mensual para donador registrado
  static createMonthlySummary(donorInfo, donations, totalAmount, period) {
    return {
      type: 'monthly_summary',
      recipient: {
        name: donorInfo.fullName,
        email: donorInfo.email
      },
      summary: {
        period: period,
        totalDonations: donations.length,
        totalAmount: formatCurrency(totalAmount, 'USD'),
        donations: donations.map(d => ({
          id: d.id,
          amount: formatCurrency(d.amount, d.currency),
          date: formatDateTime(d.createdAt),
          isForPatient: d.isForPatient,
          patientName: d.patient?.name || null
        }))
      },
      template: 'monthly_summary',
      createdAt: new Date().toISOString()
    };
  }

  // Enviar notificación (simulado)
  static async sendNotification(notification) {
    try {
      console.log(`📧 Enviando notificación tipo: ${notification.type}`);
      console.log(`👤 Destinatario: ${notification.recipient.email}`);
      
      // Simular tiempo de envío
      await this.simulateEmailSending();
      
      // Simular diferentes escenarios de envío
      const success = Math.random() > 0.05; // 95% de éxito
      
      if (success) {
        console.log('✅ Notificación enviada exitosamente');
        return {
          success: true,
          messageId: this.generateMessageId(),
          sentAt: new Date().toISOString(),
          recipient: notification.recipient.email
        };
      } else {
        console.log('❌ Fallo en el envío de notificación');
        return {
          success: false,
          error: 'delivery_failed',
          message: 'Error temporal en el servicio de correo',
          attemptedAt: new Date().toISOString()
        };
      }
    } catch (error) {
      console.error('❌ Error al enviar notificación:', error);
      return {
        success: false,
        error: 'internal_error',
        message: 'Error interno en el servicio de notificaciones'
      };
    }
  }

  // Procesar y enviar todas las notificaciones relacionadas con una donación
  static async processPostDonationNotifications(donation, donorInfo, patientInfo = null) {
    console.log('📬 Iniciando procesamiento de notificaciones post-donación');
    
    const results = {};
    
    try {
      // 1. Notificación de confirmación al donador
      const confirmationNotification = this.createDonationConfirmation(donation, donorInfo, patientInfo);
      results.donorConfirmation = await this.sendNotification(confirmationNotification);
      
      // 2. Alerta interna para el equipo de CADEP
      const alertNotification = this.createNewDonationAlert(donation, donorInfo, patientInfo);
      results.internalAlert = await this.sendNotification(alertNotification);
      
      // 3. Si es donación > $100, enviar notificación especial
      if (donation.amount >= 100) {
        const specialAlert = {
          ...alertNotification,
          type: 'high_value_donation_alert',
          template: 'high_value_donation_alert',
          priority: 'high'
        };
        results.highValueAlert = await this.sendNotification(specialAlert);
      }
      
      console.log('📬 Procesamiento de notificaciones completado');
      return results;
      
    } catch (error) {
      console.error('❌ Error en procesamiento de notificaciones:', error);
      return {
        error: true,
        message: 'Error en el procesamiento de notificaciones',
        details: error.message
      };
    }
  }

  // === PLANTILLAS DE EMAIL ===

  // Generar contenido HTML para confirmación de donación a paciente
  static generatePatientDonationConfirmationHTML(notification) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <header style="background-color: #e91e63; color: white; padding: 20px; text-align: center;">
          <h1>¡Gracias por tu donación!</h1>
          <p>Fundación CADEP</p>
        </header>
        
        <div style="padding: 20px; background-color: #f8f9fa;">
          <p>Estimado/a <strong>${notification.recipient.name}</strong>,</p>
          
          <p>Te confirmamos que hemos recibido tu donación destinada a ayudar a <strong>${notification.patient.name}</strong>, de ${notification.patient.age} años.</p>
          
          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Detalles de tu donación:</h3>
            <ul>
              <li><strong>Monto:</strong> ${notification.donation.amount}</li>
              <li><strong>Fecha:</strong> ${notification.donation.date}</li>
              <li><strong>Método de pago:</strong> ${notification.donation.paymentMethod}</li>
              <li><strong>ID de transacción:</strong> ${notification.donation.transactionId}</li>
            </ul>
          </div>
          
          <p>Tu generosidad hace una diferencia real en la vida de ${notification.patient.name}. Gracias por ser parte de nuestra misión.</p>
          
          <p>Con gratitud,<br>El equipo de Fundación CADEP</p>
        </div>
        
        <footer style="background-color: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>Fundación CADEP - Guatemala<br>
          Este es un correo automático, por favor no responder.</p>
        </footer>
      </div>
    `;
  }

  // Generar contenido HTML para confirmación de donación general
  static generateGeneralDonationConfirmationHTML(notification) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <header style="background-color: #2196F3; color: white; padding: 20px; text-align: center;">
          <h1>¡Gracias por tu donación!</h1>
          <p>Fundación CADEP</p>
        </header>
        
        <div style="padding: 20px; background-color: #f8f9fa;">
          <p>Estimado/a <strong>${notification.recipient.name}</strong>,</p>
          
          <p>Te confirmamos que hemos recibido tu donación general para apoyar nuestra misión de ayudar a niños con discapacidad.</p>
          
          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Detalles de tu donación:</h3>
            <ul>
              <li><strong>Monto:</strong> ${notification.donation.amount}</li>
              <li><strong>Fecha:</strong> ${notification.donation.date}</li>
              <li><strong>Método de pago:</strong> ${notification.donation.paymentMethod}</li>
              <li><strong>ID de transacción:</strong> ${notification.donation.transactionId}</li>
            </ul>
          </div>
          
          <p>Tu contribución nos permite continuar brindando terapias y apoyo a los niños que más lo necesitan.</p>
          
          <p>Con gratitud,<br>El equipo de Fundación CADEP</p>
        </div>
        
        <footer style="background-color: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>Fundación CADEP - Guatemala<br>
          Este es un correo automático, por favor no responder.</p>
        </footer>
      </div>
    `;
  }

  // === MÉTODOS AUXILIARES ===

  // Simular envío de email
  static async simulateEmailSending() {
    const delay = Math.floor(Math.random() * 2000) + 500; // 0.5-2.5 segundos
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  // Generar ID de mensaje de email
  static generateMessageId() {
    return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  // Obtener configuración de notificaciones
  static getNotificationSettings() {
    return {
      emailEnabled: true,
      smsEnabled: false, // Para futuras implementaciones
      pushEnabled: false, // Para futuras implementaciones
      templates: {
        donation_confirmation: 'Confirmación de donación',
        payment_failure: 'Fallo en el pago',
        monthly_summary: 'Resumen mensual de donaciones',
        new_donation_alert: 'Nueva donación recibida',
        high_value_donation_alert: 'Donación de alto valor recibida'
      },
      retryPolicy: {
        maxRetries: 3,
        retryDelay: 5000 // 5 segundos
      }
    };
  }

  // Validar dirección de email
  static isValidEmailAddress(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Log de notificación para debugging
  static logNotification(notification, result) {
    console.log('📋 Log de notificación:', {
      type: notification.type,
      recipient: notification.recipient.email,
      success: result.success,
      messageId: result.messageId || 'N/A',
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = NotificationService;