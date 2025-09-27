#!/usr/bin/env node

// Ejemplos prácticos del sistema de donaciones CADEP
const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Función para hacer requests HTTP
const makeRequest = (method, path, data = null) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(responseData);
          resolve({
            status: res.statusCode,
            data: jsonData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: responseData,
            parseError: true
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
};

// Ejemplo 1: Donación general con tarjeta de crédito
async function exampleGeneralDonationCreditCard() {
  console.log('\n💳 EJEMPLO 1: Donación General con Tarjeta de Crédito');
  console.log('=' .repeat(55));
  
  const donationData = {
    donorData: {
      email: 'ana.martinez@email.com',
      firstName: 'Ana',
      lastName: 'Martínez',
      country: 'Guatemala',
      zipCode: '01001',
      state: 'Guatemala',
      address: 'Zona 9, Edificio Plaza 456',
      city: 'Guatemala',
      phone: '2345-6789'
    },
    amount: 150,
    currency: 'USD',
    paymentMethod: 'Credit Card',
    notes: 'Donación mensual para apoyar a la fundación CADEP',
    paymentData: {
      cardNumber: '4111111111111111',
      expiryDate: '06/26',
      cvv: '456',
      cardholderName: 'ANA MARTINEZ'
    }
  };

  try {
    console.log('🔄 Procesando donación general de $150...');
    
    const result = await makeRequest('POST', '/api/donations', donationData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN PROCESADA EXITOSAMENTE!');
      console.log(`💰 Monto: $${result.data.data.donation.amount} ${result.data.data.donation.currency}`);
      console.log(`🆔 Transaction ID: ${result.data.data.donation.transactionId}`);
      console.log(`👤 Donador: ${result.data.data.donor.name}`);
      console.log(`💳 Método: ${result.data.data.donation.paymentMethod}`);
      console.log(`📧 Email: ${result.data.data.donor.email}`);
      console.log(`📊 Comisiones: $${result.data.data.payment.fees?.feeAmount || 'N/A'}`);
      console.log(`📬 Notificaciones: ${result.data.data.notifications.sent} enviadas`);
      return result.data.data.donation.id;
    } else {
      console.log('❌ DONACIÓN FALLÓ');
      console.log(`Error: ${result.data.message}`);
      return null;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN:', error.message);
    return null;
  }
}

// Ejemplo 2: Donación específica para paciente con PayPal
async function examplePatientDonationPayPal() {
  console.log('\n🎯 EJEMPLO 2: Donación Específica para Paciente con PayPal');
  console.log('=' .repeat(55));
  
  const donationData = {
    donorData: {
      email: 'carlos.lopez@email.com',
      firstName: 'Carlos',
      lastName: 'López',
      country: 'Guatemala',
      zipCode: '02001',
      state: 'Quetzaltenango',
      address: 'Centro, Casa 789',
      city: 'Quetzaltenango',
      phone: '7765-4321'
    },
    amount: 75,
    currency: 'USD',
    paymentMethod: 'PayPal',
    notes: 'Para las terapias de María. ¡Que se recupere pronto!',
    patientId: 1, // Donación específica para María González
    paymentData: {
      email: 'carlos.lopez@paypal.com'
    }
  };

  try {
    console.log('🔄 Procesando donación para paciente específico...');
    
    const result = await makeRequest('POST', '/api/donations', donationData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN A PACIENTE PROCESADA EXITOSAMENTE!');
      console.log(`💰 Monto: $${result.data.data.donation.amount} ${result.data.data.donation.currency}`);
      console.log(`👶 Paciente: ${result.data.data.donation.patient.name}`);
      console.log(`👤 Donador: ${result.data.data.donor.name}`);
      console.log(`💳 Método: PayPal (${result.data.data.donor.email})`);
      console.log(`💌 Nota: "${donationData.notes}"`);
      console.log(`📬 Notificaciones: ${result.data.data.notifications.sent} enviadas`);
      return result.data.data.donation.id;
    } else {
      console.log('❌ DONACIÓN FALLÓ');
      console.log(`Error: ${result.data.message}`);
      return null;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN:', error.message);
    return null;
  }
}

// Ejemplo 3: Donación con transferencia bancaria (alto valor)
async function exampleHighValueBankTransfer() {
  console.log('\n🏦 EJEMPLO 3: Donación de Alto Valor con Transferencia Bancaria');
  console.log('=' .repeat(60));
  
  const donationData = {
    donorData: {
      email: 'benefactor@empresaguatemala.com',
      title: 'Dra.',
      firstName: 'María Elena',
      lastName: 'Vásquez Herrera',
      country: 'Guatemala',
      zipCode: '01014',
      state: 'Guatemala',
      address: 'Zona 14, Torre Empresarial',
      city: 'Guatemala',
      phone: '2456-7890',
      mobile: '5555-1234'
    },
    amount: 500,
    currency: 'USD',
    paymentMethod: 'Bank Transfer',
    notes: 'Donación anual de la empresa. Para equipamiento médico especializado.',
    paymentData: {
      bankAccount: '1234567890',
      routingNumber: '123456789',
      accountHolder: 'MARIA ELENA VASQUEZ HERRERA'
    }
  };

  try {
    console.log('🔄 Procesando donación de alto valor ($500)...');
    
    const result = await makeRequest('POST', '/api/donations', donationData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN DE ALTO VALOR PROCESADA!');
      console.log(`💰 Monto: $${result.data.data.donation.amount} ${result.data.data.donation.currency}`);
      console.log(`👤 Donador: ${result.data.data.donor.name}`);
      console.log(`🏦 Método: Transferencia Bancaria`);
      console.log(`⏳ Estado: ${result.data.data.payment.processorResponse}`);
      console.log(`📧 Email: ${result.data.data.donor.email}`);
      console.log(`📬 Notificaciones especiales: Se enviará alerta de alto valor`);
      return result.data.data.donation.id;
    } else {
      console.log('❌ DONACIÓN DE ALTO VALOR FALLÓ');
      console.log(`Error: ${result.data.message}`);
      return null;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN DE ALTO VALOR:', error.message);
    return null;
  }
}

// Ejemplo 4: Validación de datos antes de procesar
async function exampleValidationFlow() {
  console.log('\n🔍 EJEMPLO 4: Flujo de Validación de Datos');
  console.log('=' .repeat(45));
  
  const invalidData = {
    donorData: {
      email: 'email-invalido', // Email inválido
      firstName: 'A', // Muy corto
      lastName: '', // Vacío
      country: 'Guatemala',
      zipCode: '01001',
      state: 'Guatemala',
      address: 'Test',
      city: 'Guatemala'
    },
    amount: 2, // Menor al mínimo
    paymentMethod: 'Método Inválido', // No existe
    paymentData: {
      cardNumber: '123' // Muy corto
    }
  };

  try {
    console.log('🔄 Validando datos inválidos...');
    
    const result = await makeRequest('POST', '/api/donations/validate', invalidData);
    
    if (result.status === 400 && !result.data.success) {
      console.log('✅ VALIDACIÓN FUNCIONANDO CORRECTAMENTE');
      console.log(`❌ Errores encontrados: ${result.data.details.length}`);
      console.log('📋 Lista de errores:');
      result.data.details.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    } else {
      console.log('⚠️  VALIDACIÓN NO DETECTÓ ERRORES (Inesperado)');
    }
  } catch (error) {
    console.log('❌ ERROR EN VALIDACIÓN:', error.message);
  }

  // Ahora probar con datos válidos
  const validData = {
    donorData: {
      email: 'valido@example.com',
      firstName: 'Juan Carlos',
      lastName: 'Pérez González',
      country: 'Guatemala',
      zipCode: '01001',
      state: 'Guatemala',
      address: 'Zona 10, Casa 123',
      city: 'Guatemala'
    },
    amount: 100,
    currency: 'USD',
    paymentMethod: 'Credit Card',
    paymentData: {
      cardNumber: '4111111111111111',
      expiryDate: '12/25',
      cvv: '123',
      cardholderName: 'JUAN CARLOS PEREZ'
    }
  };

  try {
    console.log('\n🔄 Validando datos correctos...');
    
    const result = await makeRequest('POST', '/api/donations/validate', validData);
    
    if (result.status === 200 && result.data.success) {
      console.log('✅ DATOS VÁLIDOS CONFIRMADOS');
      console.log(`💰 Monto validado: $${result.data.data.validatedAmount}`);
    } else {
      console.log('❌ DATOS VÁLIDOS RECHAZADOS (Error en validación)');
    }
  } catch (error) {
    console.log('❌ ERROR EN VALIDACIÓN DE DATOS CORRECTOS:', error.message);
  }
}

// Ejemplo 5: Consultar estadísticas y reportes
async function exampleStatisticsAndReports() {
  console.log('\n📊 EJEMPLO 5: Estadísticas y Reportes de Donaciones');
  console.log('=' .repeat(50));
  
  try {
    // Estadísticas generales
    console.log('🔄 Obteniendo estadísticas generales...');
    const stats = await makeRequest('GET', '/api/donations/stats');
    
    if (stats.status === 200 && stats.data.success) {
      const general = stats.data.data.general;
      console.log('📈 ESTADÍSTICAS GENERALES:');
      console.log(`   💰 Total recaudado: $${general.totalAmount.toFixed(2)}`);
      console.log(`   📊 Total donaciones: ${general.totalDonations}`);
      console.log(`   📐 Promedio por donación: $${general.averageAmount.toFixed(2)}`);
      console.log(`   👥 Donadores únicos: ${general.uniqueDonors}`);
      console.log(`   🔄 Últimos 30 días: ${general.recentActivity.last30Days}`);
      
      if (general.byDestination) {
        console.log(`   🎯 Donaciones generales: $${general.byDestination.general.amount.toFixed(2)} (${general.byDestination.general.count})`);
        console.log(`   👶 Donaciones a pacientes: $${general.byDestination.patients.amount.toFixed(2)} (${general.byDestination.patients.count})`);
      }
    }

    // Donaciones recientes
    console.log('\n🔄 Obteniendo donaciones recientes...');
    const recent = await makeRequest('GET', '/api/donations/recent?limit=3');
    
    if (recent.status === 200 && recent.data.success) {
      console.log('🕒 DONACIONES RECIENTES:');
      recent.data.data.forEach((donation, index) => {
        console.log(`   ${index + 1}. $${donation.amount} ${donation.currency} - ${donation.donorName || 'Anónimo'}`);
        console.log(`      ${donation.paymentMethod} - ${new Date(donation.createdAt).toLocaleDateString()}`);
        if (donation.patientName) {
          console.log(`      👶 Para: ${donation.patientName}`);
        }
      });
    }

    // Métodos de pago disponibles
    console.log('\n🔄 Consultando métodos de pago...');
    const methods = await makeRequest('GET', '/api/donations/payment-methods');
    
    if (methods.status === 200 && methods.data.success) {
      console.log('💳 MÉTODOS DE PAGO DISPONIBLES:');
      methods.data.data.forEach((method, index) => {
        console.log(`   ${index + 1}. ${method.name} - ${method.fees} - ${method.processingTime}`);
        console.log(`      ${method.description}`);
      });
    }

  } catch (error) {
    console.log('❌ ERROR EN ESTADÍSTICAS:', error.message);
  }
}

// Ejemplo 6: Donación simulada rápida
async function exampleSimulatedDonation() {
  console.log('\n🎲 EJEMPLO 6: Donación Simulada para Testing');
  console.log('=' .repeat(45));
  
  try {
    console.log('🔄 Creando donación simulada...');
    
    const simulatedData = {
      amount: 25,
      patientId: 2 // Para Ana Lucía
    };
    
    const result = await makeRequest('POST', '/api/donations/simulate', simulatedData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN SIMULADA EXITOSA!');
      console.log(`💰 Monto: $${result.data.data.donation.amount}`);
      console.log(`👶 Beneficiario: ${result.data.data.donation.patient?.name || 'Donación general'}`);
      console.log(`👤 Donador simulado: ${result.data.data.donor.name}`);
      console.log(`🆔 Transaction ID: ${result.data.data.donation.transactionId}`);
      console.log('ℹ️  Esta donación usa datos ficticios para testing');
      return result.data.data.donation.id;
    } else {
      console.log('❌ DONACIÓN SIMULADA FALLÓ');
      console.log(`Error: ${result.data.message}`);
      return null;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN SIMULADA:', error.message);
    return null;
  }
}

// Función principal
async function runAllExamples() {
  console.log('💰 EJEMPLOS PRÁCTICOS DEL SISTEMA DE DONACIONES CADEP');
  console.log('=' .repeat(60));
  console.log('🎯 Estos ejemplos muestran diferentes casos de uso del sistema');
  console.log('📡 Asegúrate de que el servidor esté ejecutándose en puerto 3000');
  console.log('=' .repeat(60));

  const donationIds = [];

  // Ejecutar todos los ejemplos
  const id1 = await exampleGeneralDonationCreditCard();
  if (id1) donationIds.push(id1);

  await new Promise(resolve => setTimeout(resolve, 1000)); // Pausa entre ejemplos

  const id2 = await examplePatientDonationPayPal();
  if (id2) donationIds.push(id2);

  await new Promise(resolve => setTimeout(resolve, 1000));

  const id3 = await exampleHighValueBankTransfer();
  if (id3) donationIds.push(id3);

  await new Promise(resolve => setTimeout(resolve, 1000));

  await exampleValidationFlow();

  await new Promise(resolve => setTimeout(resolve, 1000));

  await exampleStatisticsAndReports();

  await new Promise(resolve => setTimeout(resolve, 1000));

  const id6 = await exampleSimulatedDonation();
  if (id6) donationIds.push(id6);

  // Resumen final
  console.log('\n' + '=' .repeat(60));
  console.log('🎉 EJEMPLOS COMPLETADOS');
  console.log('=' .repeat(60));
  console.log(`✅ Donaciones procesadas exitosamente: ${donationIds.length}`);
  if (donationIds.length > 0) {
    console.log('🆔 IDs de donaciones creadas:');
    donationIds.forEach((id, index) => {
      console.log(`   ${index + 1}. Donación ID: ${id}`);
    });
  }
  
  console.log('\n💡 PRÓXIMOS PASOS:');
  console.log('   • Consulta las donaciones: GET /api/donations');
  console.log('   • Ve estadísticas actualizadas: GET /api/donations/stats');
  console.log('   • Revisa los logs del servidor para ver las notificaciones');
  console.log('   • Prueba diferentes filtros y búsquedas');
}

// Ejecutar ejemplos según argumentos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
💰 Ejemplos Prácticos del Sistema de Donaciones CADEP

Uso:
  node donation-examples.js              # Ejecutar todos los ejemplos
  node donation-examples.js --basic      # Solo ejemplos básicos (1-3)
  node donation-examples.js --advanced   # Solo ejemplos avanzados (4-6)
  node donation-examples.js --help       # Mostrar esta ayuda

Los ejemplos incluyen:
  1. Donación general con tarjeta de crédito
  2. Donación específica para paciente con PayPal  
  3. Donación de alto valor con transferencia bancaria
  4. Flujo completo de validación de datos
  5. Consulta de estadísticas y reportes
  6. Donación simulada para testing

Requisitos:
  - Servidor CADEP ejecutándose en http://localhost:3000
  - Base de datos conectada y con datos de ejemplo
  - Sistema de donaciones activado
`);
  process.exit(0);
} else if (process.argv.includes('--basic')) {
  (async () => {
    console.log('🔰 EJECUTANDO EJEMPLOS BÁSICOS (1-3)');
    await exampleGeneralDonationCreditCard();
    await new Promise(resolve => setTimeout(resolve, 1000));
    await examplePatientDonationPayPal();
    await new Promise(resolve => setTimeout(resolve, 1000));
    await exampleHighValueBankTransfer();
  })();
} else if (process.argv.includes('--advanced')) {
  (async () => {
    console.log('🚀 EJECUTANDO EJEMPLOS AVANZADOS (4-6)');
    await exampleValidationFlow();
    await new Promise(resolve => setTimeout(resolve, 1000));
    await exampleStatisticsAndReports();
    await new Promise(resolve => setTimeout(resolve, 1000));
    await exampleSimulatedDonation();
  })();
} else {
  // Ejecutar todos los ejemplos por defecto
  runAllExamples().catch(error => {
    console.error('\n❌ Error fatal en ejemplos:', error);
    process.exit(1);
  });
}