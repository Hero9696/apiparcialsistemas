// Sistema simulado de procesamiento de pagos para CADEP
const { generateSimpleToken } = require('./helpers');

// Tipos de error de pago simulados
const PaymentErrors = {
  CARD_DECLINED: 'card_declined',
  INSUFFICIENT_FUNDS: 'insufficient_funds',
  EXPIRED_CARD: 'expired_card',
  INVALID_CARD: 'invalid_card',
  PROCESSING_ERROR: 'processing_error',
  NETWORK_ERROR: 'network_error'
};

// Simulador de respuestas de diferentes procesadores de pago
class PaymentProcessor {
  
  // Procesar pago con tarjeta de crédito/débito
  static async processCardPayment(paymentData) {
    const { amount, currency, cardNumber, expiryDate, cvv, cardholderName } = paymentData;
    
    // Simular tiempo de procesamiento
    await this.simulateProcessingTime(1000, 3000);
    
    // Validar datos básicos de tarjeta
    const cardValidation = this.validateCard(cardNumber, expiryDate, cvv);
    if (!cardValidation.valid) {
      return {
        success: false,
        error: PaymentErrors.INVALID_CARD,
        message: cardValidation.message,
        timestamp: new Date().toISOString()
      };
    }
    
    // Simular diferentes escenarios de pago
    const scenario = this.getPaymentScenario(cardNumber, amount);
    
    if (scenario.success) {
      return {
        success: true,
        transactionId: this.generateTransactionId('CC'),
        authorizationCode: this.generateAuthCode(),
        processorResponse: 'APPROVED',
        amount: amount,
        currency: currency,
        cardLast4: cardNumber.slice(-4),
        cardBrand: this.detectCardBrand(cardNumber),
        processedAt: new Date().toISOString(),
        fees: this.calculateFees(amount, 'Credit Card')
      };
    } else {
      return {
        success: false,
        error: scenario.error,
        message: scenario.message,
        transactionId: this.generateTransactionId('CC'),
        timestamp: new Date().toISOString()
      };
    }
  }

  // Procesar pago con PayPal
  static async processPayPalPayment(paymentData) {
    const { amount, currency, email, paypalToken } = paymentData;
    
    await this.simulateProcessingTime(800, 2000);
    
    // Validar email
    if (!email || !this.isValidEmail(email)) {
      return {
        success: false,
        error: PaymentErrors.INVALID_CARD,
        message: 'Email de PayPal inválido',
        timestamp: new Date().toISOString()
      };
    }
    
    // Simular escenarios de PayPal
    const scenario = this.getPayPalScenario(email, amount);
    
    if (scenario.success) {
      return {
        success: true,
        transactionId: this.generateTransactionId('PP'),
        paypalTransactionId: `PAYPAL-${generateSimpleToken(16)}`,
        processorResponse: 'COMPLETED',
        amount: amount,
        currency: currency,
        payerEmail: email,
        processedAt: new Date().toISOString(),
        fees: this.calculateFees(amount, 'PayPal')
      };
    } else {
      return {
        success: false,
        error: scenario.error,
        message: scenario.message,
        transactionId: this.generateTransactionId('PP'),
        timestamp: new Date().toISOString()
      };
    }
  }

  // Procesar transferencia bancaria
  static async processBankTransfer(paymentData) {
    const { amount, currency, bankAccount, routingNumber, accountHolder } = paymentData;
    
    await this.simulateProcessingTime(2000, 5000);
    
    // Las transferencias bancarias tienen menor tasa de fallo
    const successRate = 0.95;
    const isSuccessful = Math.random() < successRate;
    
    if (isSuccessful) {
      return {
        success: true,
        transactionId: this.generateTransactionId('BT'),
        bankReference: `BNK-${generateSimpleToken(12)}`,
        processorResponse: 'PENDING', // Las transferencias suelen quedar pendientes
        amount: amount,
        currency: currency,
        bankAccount: `****${bankAccount.slice(-4)}`,
        accountHolder: accountHolder,
        estimatedCompletion: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        processedAt: new Date().toISOString(),
        fees: this.calculateFees(amount, 'Bank Transfer')
      };
    } else {
      return {
        success: false,
        error: PaymentErrors.PROCESSING_ERROR,
        message: 'Error en el procesamiento de la transferencia bancaria',
        transactionId: this.generateTransactionId('BT'),
        timestamp: new Date().toISOString()
      };
    }
  }

  // Procesar pago móvil (simulado)
  static async processMobilePayment(paymentData) {
    const { amount, currency, phoneNumber, pin } = paymentData;
    
    await this.simulateProcessingTime(500, 1500);
    
    // Validar número de teléfono guatemalteco
    const phoneRegex = /^(\+502\s?)?[2-7]\d{3}[-\s]?\d{4}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return {
        success: false,
        error: PaymentErrors.INVALID_CARD,
        message: 'Número de teléfono guatemalteco inválido',
        timestamp: new Date().toISOString()
      };
    }
    
    const scenario = this.getMobilePaymentScenario(amount);
    
    if (scenario.success) {
      return {
        success: true,
        transactionId: this.generateTransactionId('MP'),
        mobileReference: `MOB-${generateSimpleToken(10)}`,
        processorResponse: 'APPROVED',
        amount: amount,
        currency: currency,
        phoneNumber: phoneNumber,
        processedAt: new Date().toISOString(),
        fees: this.calculateFees(amount, 'Mobile Payment')
      };
    } else {
      return {
        success: false,
        error: scenario.error,
        message: scenario.message,
        transactionId: this.generateTransactionId('MP'),
        timestamp: new Date().toISOString()
      };
    }
  }

  // Función principal para procesar cualquier tipo de pago
  static async processPayment(paymentMethod, paymentData) {
    try {
      console.log(`🔄 Procesando pago via ${paymentMethod}:`, {
        amount: paymentData.amount,
        currency: paymentData.currency,
        timestamp: new Date().toISOString()
      });

      let result;
      
      switch (paymentMethod) {
        case 'Credit Card':
        case 'Debit Card':
          result = await this.processCardPayment(paymentData);
          break;
        case 'PayPal':
          result = await this.processPayPalPayment(paymentData);
          break;
        case 'Bank Transfer':
        case 'Wire Transfer':
          result = await this.processBankTransfer(paymentData);
          break;
        case 'Mobile Payment':
          result = await this.processMobilePayment(paymentData);
          break;
        default:
          result = {
            success: false,
            error: PaymentErrors.PROCESSING_ERROR,
            message: `Método de pago no soportado: ${paymentMethod}`,
            timestamp: new Date().toISOString()
          };
      }

      console.log(`${result.success ? '✅' : '❌'} Resultado del pago:`, {
        success: result.success,
        transactionId: result.transactionId,
        ...(result.error && { error: result.error })
      });

      return result;
    } catch (error) {
      console.error('❌ Error en procesamiento de pago:', error);
      return {
        success: false,
        error: PaymentErrors.PROCESSING_ERROR,
        message: 'Error interno en el procesamiento del pago',
        timestamp: new Date().toISOString()
      };
    }
  }

  // === MÉTODOS AUXILIARES ===

  // Simular tiempo de procesamiento
  static async simulateProcessingTime(min = 1000, max = 3000) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  // Generar ID de transacción
  static generateTransactionId(prefix = 'TXN') {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Generar código de autorización
  static generateAuthCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Validar tarjeta
  static validateCard(cardNumber, expiryDate, cvv) {
    // Remover espacios y guiones
    const cleanCard = cardNumber.replace(/[\s-]/g, '');
    
    // Validar longitud
    if (cleanCard.length < 13 || cleanCard.length > 19) {
      return { valid: false, message: 'Número de tarjeta inválido' };
    }
    
    // Validar que solo tenga números
    if (!/^\d+$/.test(cleanCard)) {
      return { valid: false, message: 'El número de tarjeta debe contener solo números' };
    }
    
    // Validar fecha de expiración (MM/YY)
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(expiryDate)) {
      return { valid: false, message: 'Fecha de expiración inválida (MM/YY)' };
    }
    
    // Validar CVV
    if (!/^\d{3,4}$/.test(cvv)) {
      return { valid: false, message: 'CVV inválido' };
    }
    
    // Verificar si la tarjeta ha expirado
    const [month, year] = expiryDate.split('/');
    const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
    const now = new Date();
    
    if (expiry < now) {
      return { valid: false, message: 'La tarjeta ha expirado' };
    }
    
    return { valid: true };
  }

  // Detectar marca de tarjeta
  static detectCardBrand(cardNumber) {
    const cleanCard = cardNumber.replace(/[\s-]/g, '');
    
    if (cleanCard.startsWith('4')) return 'Visa';
    if (cleanCard.startsWith('5') || cleanCard.startsWith('2')) return 'Mastercard';
    if (cleanCard.startsWith('3')) return 'American Express';
    if (cleanCard.startsWith('6')) return 'Discover';
    
    return 'Unknown';
  }

  // Simular escenarios de pago con tarjeta
  static getPaymentScenario(cardNumber, amount) {
    // Números de tarjeta especiales para testing
    const testCards = {
      '4000000000000002': { success: false, error: PaymentErrors.CARD_DECLINED, message: 'Tarjeta declinada' },
      '4000000000000119': { success: false, error: PaymentErrors.PROCESSING_ERROR, message: 'Error de procesamiento' },
      '4000000000000127': { success: false, error: PaymentErrors.INSUFFICIENT_FUNDS, message: 'Fondos insuficientes' }
    };
    
    const cleanCard = cardNumber.replace(/[\s-]/g, '');
    
    // Verificar tarjetas de test
    if (testCards[cleanCard]) {
      return testCards[cleanCard];
    }
    
    // Simulación de tasa de éxito (95% de éxito para tarjetas normales)
    const successRate = amount > 1000 ? 0.90 : 0.95; // Mayor riesgo en montos altos
    const isSuccessful = Math.random() < successRate;
    
    if (isSuccessful) {
      return { success: true };
    } else {
      const errors = [
        { error: PaymentErrors.CARD_DECLINED, message: 'Tarjeta declinada por el banco emisor' },
        { error: PaymentErrors.INSUFFICIENT_FUNDS, message: 'Fondos insuficientes' },
        { error: PaymentErrors.PROCESSING_ERROR, message: 'Error temporal en el procesamiento' }
      ];
      
      return { success: false, ...errors[Math.floor(Math.random() * errors.length)] };
    }
  }

  // Simular escenarios de PayPal
  static getPayPalScenario(email, amount) {
    // Emails de test
    if (email === 'declined@example.com') {
      return { success: false, error: PaymentErrors.CARD_DECLINED, message: 'Cuenta de PayPal suspendida' };
    }
    
    const successRate = 0.96; // PayPal suele tener alta tasa de éxito
    const isSuccessful = Math.random() < successRate;
    
    if (isSuccessful) {
      return { success: true };
    } else {
      return { 
        success: false, 
        error: PaymentErrors.PROCESSING_ERROR, 
        message: 'Error de comunicación con PayPal' 
      };
    }
  }

  // Simular escenarios de pago móvil
  static getMobilePaymentScenario(amount) {
    const successRate = amount > 500 ? 0.85 : 0.92; // Menor tasa de éxito para montos altos
    const isSuccessful = Math.random() < successRate;
    
    if (isSuccessful) {
      return { success: true };
    } else {
      const errors = [
        { error: PaymentErrors.INSUFFICIENT_FUNDS, message: 'Saldo insuficiente en cuenta móvil' },
        { error: PaymentErrors.NETWORK_ERROR, message: 'Error de red con operador móvil' },
        { error: PaymentErrors.PROCESSING_ERROR, message: 'Servicio temporalmente no disponible' }
      ];
      
      return { success: false, ...errors[Math.floor(Math.random() * errors.length)] };
    }
  }

  // Calcular comisiones por método de pago
  static calculateFees(amount, paymentMethod) {
    const feeRates = {
      'Credit Card': 0.035, // 3.5%
      'Debit Card': 0.025,  // 2.5%
      'PayPal': 0.039,      // 3.9%
      'Bank Transfer': 5.00, // Fee fijo de $5
      'Wire Transfer': 15.00, // Fee fijo de $15
      'Mobile Payment': 0.02  // 2%
    };
    
    const rate = feeRates[paymentMethod] || 0.03;
    
    // Si es porcentaje (menor a 1), calcular porcentaje; si no, fee fijo
    const fee = rate < 1 ? amount * rate : rate;
    
    return {
      feeAmount: parseFloat(fee.toFixed(2)),
      feeRate: rate < 1 ? `${(rate * 100).toFixed(1)}%` : `$${rate} fixed`,
      netAmount: parseFloat((amount - fee).toFixed(2))
    };
  }

  // Validar email
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Obtener métodos de pago disponibles
  static getAvailablePaymentMethods() {
    return [
      {
        id: 'credit_card',
        name: 'Credit Card',
        description: 'Visa, Mastercard, American Express',
        processingTime: '1-3 segundos',
        fees: '3.5%'
      },
      {
        id: 'debit_card',
        name: 'Debit Card',
        description: 'Tarjetas de débito',
        processingTime: '1-3 segundos',
        fees: '2.5%'
      },
      {
        id: 'paypal',
        name: 'PayPal',
        description: 'Pagos con cuenta PayPal',
        processingTime: '1-2 segundos',
        fees: '3.9%'
      },
      {
        id: 'bank_transfer',
        name: 'Bank Transfer',
        description: 'Transferencia bancaria',
        processingTime: '1-3 días hábiles',
        fees: '$5.00 fijo'
      },
      {
        id: 'mobile_payment',
        name: 'Mobile Payment',
        description: 'Pagos móviles (Guatemala)',
        processingTime: '30 segundos',
        fees: '2.0%'
      }
    ];
  }
}

module.exports = {
  PaymentProcessor,
  PaymentErrors
};