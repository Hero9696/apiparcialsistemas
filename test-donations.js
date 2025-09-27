#!/usr/bin/env node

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
            data: jsonData,
            path: path
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: responseData,
            path: path,
            parseError: true
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject({
        path: path,
        error: error.message
      });
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject({
        path: path,
        error: 'Timeout después de 10 segundos'
      });
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
};

// Datos de prueba para donaciones
const testDonationData = {
  donorData: {
    email: 'test.donor@example.com',
    title: 'Sr.',
    firstName: 'Juan',
    lastName: 'Prueba',
    country: 'Guatemala',
    zipCode: '01001',
    state: 'Guatemala',
    address: 'Zona 10, Edificio Test 123',
    city: 'Guatemala',
    phone: '2234-5678'
  },
  amount: 50,
  currency: 'USD',
  paymentMethod: 'Credit Card',
  notes: 'Donación de prueba automática',
  paymentData: {
    cardNumber: '4111111111111111',
    expiryDate: '12/25',
    cvv: '123',
    cardholderName: 'JUAN PRUEBA'
  }
};

// Lista de pruebas para donaciones
const donationTests = [
  // Tests básicos GET
  { method: 'GET', path: '/api/donations', name: 'Listar todas las donaciones' },
  { method: 'GET', path: '/api/donations/stats', name: 'Estadísticas de donaciones' },
  { method: 'GET', path: '/api/donations/recent', name: 'Donaciones recientes' },
  { method: 'GET', path: '/api/donations/payment-methods', name: 'Métodos de pago disponibles' },
  { method: 'GET', path: '/api/donations/info/summary', name: 'Información del sistema' },
  { method: 'GET', path: '/api/donations/info/fees', name: 'Información de comisiones' },
  
  // Tests con filtros
  { method: 'GET', path: '/api/donations?donorType=S', name: 'Filtrar por donadores simples' },
  { method: 'GET', path: '/api/donations?paymentMethod=Credit Card', name: 'Filtrar por método de pago' },
  { method: 'GET', path: '/api/donations?minAmount=50&maxAmount=200', name: 'Filtrar por rango de monto' },
  { method: 'GET', path: '/api/donations?generalOnly=true', name: 'Solo donaciones generales' },
  { method: 'GET', path: '/api/donations?patientOnly=true', name: 'Solo donaciones a pacientes' },
  
  // Tests específicos
  { method: 'GET', path: '/api/donations/1', name: 'Obtener donación específica' },
  { method: 'GET', path: '/api/donations/patient/1', name: 'Donaciones del paciente 1' },
  
  // Tests de validación
  { 
    method: 'POST', 
    path: '/api/donations/validate', 
    name: 'Validar datos de donación',
    data: testDonationData
  },
];

// Función principal de prueba
async function runDonationTests() {
  console.log('💰 PRUEBAS DEL SISTEMA DE DONACIONES - DÍA 3');
  console.log('=' .repeat(60));
  console.log(`📡 Base URL: ${BASE_URL}`);
  console.log(`🎯 Total de pruebas: ${donationTests.length}`);
  console.log('=' .repeat(60));
  
  let passed = 0;
  let failed = 0;
  let warnings = 0;
  
  for (let i = 0; i < donationTests.length; i++) {
    const test = donationTests[i];
    const testNumber = String(i + 1).padStart(2, '0');
    
    try {
      process.stdout.write(`[${testNumber}/${donationTests.length}] ${test.name}... `);
      
      const result = await makeRequest(test.method, test.path, test.data);
      
      if (result.parseError) {
        console.log('⚠️  ADVERTENCIA (respuesta no es JSON)');
        warnings++;
      } else if (result.status === 200 || result.status === 201) {
        if (result.data && result.data.success === true) {
          console.log('✅ PASS');
          passed++;
        } else if (result.data && result.data.success === false) {
          console.log('❌ FAIL (success: false)');
          console.log(`    Error: ${result.data.message || 'Sin mensaje'}`);
          failed++;
        } else {
          console.log('✅ PASS (200/201 OK)');
          passed++;
        }
      } else if (result.status === 404) {
        console.log('❌ FAIL (404 - Endpoint no encontrado)');
        failed++;
      } else if (result.status >= 500) {
        console.log('❌ FAIL (500 - Error del servidor)');
        failed++;
      } else {
        console.log(`⚠️  ADVERTENCIA (Status ${result.status})`);
        warnings++;
      }
      
    } catch (error) {
      console.log('❌ FAIL (Error de conexión)');
      console.log(`    Error: ${error.error}`);
      failed++;
    }
    
    // Pausa entre requests
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('📊 RESUMEN DE PRUEBAS DE DONACIONES');
  console.log('=' .repeat(60));
  console.log(`✅ Exitosas: ${passed}`);
  console.log(`❌ Fallidas: ${failed}`);
  console.log(`⚠️  Advertencias: ${warnings}`);
  console.log(`📊 Total: ${passed + failed + warnings}`);
  
  const successRate = ((passed / donationTests.length) * 100).toFixed(1);
  console.log(`🎯 Tasa de éxito: ${successRate}%`);
  
  if (failed === 0) {
    console.log('\n🎉 ¡TODAS LAS PRUEBAS DE DONACIONES PASARON!');
    console.log('💰 El sistema de donaciones está funcionando correctamente.');
  } else {
    console.log(`\n⚠️  ${failed} pruebas fallaron. Revisa los endpoints que fallaron.`);
  }
}

// Función para probar una donación completa
async function testFullDonation() {
  console.log('\n💳 PRUEBA DE DONACIÓN COMPLETA');
  console.log('-' .repeat(40));
  
  try {
    console.log('🔄 Procesando donación de prueba...');
    
    const result = await makeRequest('POST', '/api/donations', testDonationData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN PROCESADA EXITOSAMENTE!');
      console.log(`💰 Monto: $${result.data.data.donation.amount}`);
      console.log(`🆔 ID de transacción: ${result.data.data.donation.transactionId}`);
      console.log(`👤 Donador: ${result.data.data.donor.name}`);
      console.log(`📧 Notificaciones enviadas: ${result.data.data.notifications.sent}`);
      return true;
    } else {
      console.log('❌ DONACIÓN FALLÓ');
      console.log(`Status: ${result.status}`);
      console.log(`Error: ${result.data.message || 'Error desconocido'}`);
      return false;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN COMPLETA');
    console.log(`Error: ${error.error}`);
    return false;
  }
}

// Función para probar donación simulada
async function testSimulatedDonation() {
  console.log('\n🎲 PRUEBA DE DONACIÓN SIMULADA');
  console.log('-' .repeat(40));
  
  try {
    console.log('🔄 Procesando donación simulada...');
    
    const simulatedData = {
      amount: 100,
      patientId: 1 // Donación al primer paciente
    };
    
    const result = await makeRequest('POST', '/api/donations/simulate', simulatedData);
    
    if (result.status === 201 && result.data.success) {
      console.log('✅ ¡DONACIÓN SIMULADA EXITOSA!');
      console.log(`💰 Monto: $${result.data.data.donation.amount}`);
      console.log(`👶 Para paciente: ${result.data.data.donation.patient?.name || 'N/A'}`);
      return true;
    } else {
      console.log('❌ DONACIÓN SIMULADA FALLÓ');
      console.log(`Status: ${result.status}`);
      console.log(`Error: ${result.data.message || 'Error desconocido'}`);
      return false;
    }
  } catch (error) {
    console.log('❌ ERROR EN DONACIÓN SIMULADA');
    console.log(`Error: ${error.error}`);
    return false;
  }
}

// Función principal
async function main() {
  if (process.argv.includes('--full')) {
    await testFullDonation();
    return;
  }
  
  if (process.argv.includes('--simulate')) {
    await testSimulatedDonation();
    return;
  }
  
  if (process.argv.includes('--all')) {
    await runDonationTests();
    await testFullDonation();
    await testSimulatedDonation();
    return;
  }
  
  // Por defecto, ejecutar todas las pruebas básicas
  await runDonationTests();
  
  console.log('\n💡 COMANDOS ADICIONALES:');
  console.log('  node test-donations.js --full      # Probar donación completa');
  console.log('  node test-donations.js --simulate  # Probar donación simulada');
  console.log('  node test-donations.js --all       # Ejecutar todas las pruebas');
}

// Manejo de argumentos de ayuda
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
💰 Script de pruebas para el sistema de donaciones CADEP

Uso:
  node test-donations.js              # Ejecutar pruebas básicas de endpoints
  node test-donations.js --full       # Probar procesamiento completo de donación
  node test-donations.js --simulate   # Probar donación simulada
  node test-donations.js --all        # Ejecutar todas las pruebas
  node test-donations.js --help       # Mostrar esta ayuda

Requisitos:
  - Servidor ejecutándose en http://localhost:3000
  - Base de datos conectada y con datos de ejemplo
  - Sistema de donaciones activado

Para instalar datos de ejemplo:
  mysql -u tu_usuario -p db_cadep < example-data.sql
`);
  process.exit(0);
}

// Ejecutar
main().catch(error => {
  console.error('\n❌ Error fatal durante las pruebas:', error);
  process.exit(1);
});