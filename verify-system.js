#!/usr/bin/env node

// Script de verificación completa del sistema CADEP
const http = require('http');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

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
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
};

// 1. Verificar estructura de archivos
function verifyFileStructure() {
  log('\n📁 VERIFICANDO ESTRUCTURA DE ARCHIVOS', 'cyan');
  log('=' .repeat(45), 'cyan');
  
  const requiredFiles = [
    // Configuración
    'src/config/database.js',
    'src/config/config.js',
    // Modelos
    'src/models/Patient.js',
    'src/models/Donor.js',
    'src/models/Donation.js',
    'src/models/Branch.js',
    'src/models/Location.js',
    'src/models/Area.js',
    // Controladores
    'src/controllers/donationController.js',
    // Rutas
    'src/routes/patients.js',
    'src/routes/branches.js',
    'src/routes/locations.js',
    'src/routes/areas.js',
    'src/routes/donations.js',
    // Middleware
    'src/middleware/validation.js',
    'src/middleware/errorHandler.js',
    // Utilidades
    'src/utils/helpers.js',
    'src/utils/paymentProcessor.js',
    'src/utils/notificationService.js',
    // Aplicación principal
    'src/app.js',
    // Scripts
    'test-api.js',
    'test-donations.js',
    'donation-examples.js',
    'setup.js',
    'example-data.sql',
    // Configuración
    'package.json',
    'README.md'
  ];

  let missing = 0;
  let present = 0;

  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      log(`✅ ${file}`, 'green');
      present++;
    } else {
      log(`❌ ${file} - FALTANTE`, 'red');
      missing++;
    }
  });

  log(`\n📊 Archivos: ${present} presentes, ${missing} faltantes`, missing === 0 ? 'green' : 'yellow');
  return missing === 0;
}

// 2. Verificar conexión al servidor
async function verifyServerConnection() {
  log('\n🌐 VERIFICANDO CONEXIÓN AL SERVIDOR', 'cyan');
  log('=' .repeat(40), 'cyan');

  try {
    const result = await makeRequest('GET', '/health');
    
    if (result.status === 200 && result.data.status === 'healthy') {
      log('✅ Servidor respondiendo correctamente', 'green');
      log(`📊 Uptime: ${Math.floor(result.data.uptime)} segundos`, 'blue');
      log(`💾 Base de datos: ${result.data.database || 'conectada'}`, 'blue');
      log(`🌱 Ambiente: ${result.data.environment || 'development'}`, 'blue');
      return true;
    } else {
      log('❌ Servidor responde pero con errores', 'red');
      return false;
    }
  } catch (error) {
    log('❌ No se puede conectar al servidor', 'red');
    log(`Error: ${error.message}`, 'red');
    return false;
  }
}

// 3. Verificar endpoints principales
async function verifyMainEndpoints() {
  log('\n🔗 VERIFICANDO ENDPOINTS PRINCIPALES', 'cyan');
  log('=' .repeat(40), 'cyan');

  const endpoints = [
    { path: '/', name: 'Info de la API' },
    { path: '/api/patients', name: 'Lista de pacientes' },
    { path: '/api/branches', name: 'Lista de sucursales' },
    { path: '/api/locations/departments', name: 'Departamentos' },
    { path: '/api/areas', name: 'Áreas de atención' },
    { path: '/api/donations', name: 'Lista de donaciones' },
    { path: '/api/donations/stats', name: 'Estadísticas de donaciones' },
    { path: '/api/donations/payment-methods', name: 'Métodos de pago' }
  ];

  let working = 0;
  let failing = 0;

  for (const endpoint of endpoints) {
    try {
      const result = await makeRequest('GET', endpoint.path);
      
      if (result.status === 200) {
        log(`✅ ${endpoint.name}`, 'green');
        working++;
      } else {
        log(`❌ ${endpoint.name} (${result.status})`, 'red');
        failing++;
      }
    } catch (error) {
      log(`❌ ${endpoint.name} (Error)`, 'red');
      failing++;
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  log(`\n📊 Endpoints: ${working} funcionando, ${failing} fallando`, failing === 0 ? 'green' : 'yellow');
  return failing === 0;
}

// 4. Verificar sistema de donaciones
async function verifyDonationSystem() {
  log('\n💰 VERIFICANDO SISTEMA DE DONACIONES', 'cyan');
  log('=' .repeat(42), 'cyan');

  const tests = [
    {
      name: 'Métodos de pago disponibles',
      method: 'GET',
      path: '/api/donations/payment-methods'
    },
    {
      name: 'Información del sistema',
      method: 'GET',
      path: '/api/donations/info/summary'
    },
    {
      name: 'Validación de datos (inválidos)',
      method: 'POST',
      path: '/api/donations/validate',
      data: {
        donorData: { email: 'invalid' },
        amount: 1,
        paymentMethod: 'Invalid'
      },
      expectedStatus: 400
    },
    {
      name: 'Donación simulada',
      method: 'POST',
      path: '/api/donations/simulate',
      data: { amount: 50 },
      expectedStatus: 201
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const result = await makeRequest(test.method, test.path, test.data);
      const expectedStatus = test.expectedStatus || 200;
      
      if (result.status === expectedStatus) {
        log(`✅ ${test.name}`, 'green');
        passed++;
      } else {
        log(`❌ ${test.name} (Status ${result.status})`, 'red');
        failed++;
      }
    } catch (error) {
      log(`❌ ${test.name} (Error: ${error.message})`, 'red');
      failed++;
    }
    
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  log(`\n📊 Pruebas de donaciones: ${passed} exitosas, ${failed} fallidas`, failed === 0 ? 'green' : 'yellow');
  return failed === 0;
}

// 5. Verificar datos de ejemplo
async function verifyExampleData() {
  log('\n📊 VERIFICANDO DATOS DE EJEMPLO', 'cyan');
  log('=' .repeat(35), 'cyan');

  try {
    // Verificar pacientes
    const patients = await makeRequest('GET', '/api/patients?limit=5');
    const patientsCount = patients.data?.data?.length || 0;
    log(`👶 Pacientes de ejemplo: ${patientsCount}`, patientsCount > 0 ? 'green' : 'yellow');

    // Verificar donaciones
    const donations = await makeRequest('GET', '/api/donations?limit=5');
    const donationsCount = donations.data?.data?.length || 0;
    log(`💰 Donaciones de ejemplo: ${donationsCount}`, donationsCount > 0 ? 'green' : 'yellow');

    // Verificar estadísticas
    const stats = await makeRequest('GET', '/api/donations/stats');
    if (stats.status === 200) {
      const totalAmount = stats.data?.data?.general?.totalAmount || 0;
      const totalDonations = stats.data?.data?.general?.totalDonations || 0;
      log(`📈 Total recaudado: $${totalAmount.toFixed(2)}`, totalAmount > 0 ? 'green' : 'yellow');
      log(`📊 Total donaciones: ${totalDonations}`, totalDonations > 0 ? 'green' : 'yellow');
    }

    return patientsCount > 0 && donationsCount > 0;
  } catch (error) {
    log(`❌ Error verificando datos: ${error.message}`, 'red');
    return false;
  }
}

// 6. Generar reporte final
function generateFinalReport(results) {
  log('\n' + '=' .repeat(60), 'cyan');
  log('📋 REPORTE FINAL DEL SISTEMA CADEP', 'cyan');
  log('=' .repeat(60), 'cyan');

  const checks = [
    { name: 'Estructura de archivos', passed: results.fileStructure },
    { name: 'Conexión al servidor', passed: results.serverConnection },
    { name: 'Endpoints principales', passed: results.mainEndpoints },
    { name: 'Sistema de donaciones', passed: results.donationSystem },
    { name: 'Datos de ejemplo', passed: results.exampleData }
  ];

  let totalPassed = 0;
  let totalChecks = checks.length;

  checks.forEach(check => {
    if (check.passed) {
      log(`✅ ${check.name}`, 'green');
      totalPassed++;
    } else {
      log(`❌ ${check.name}`, 'red');
    }
  });

  const successRate = ((totalPassed / totalChecks) * 100).toFixed(1);
  
  log(`\n📊 PUNTUACIÓN TOTAL: ${totalPassed}/${totalChecks} (${successRate}%)`, 
      totalPassed === totalChecks ? 'green' : 'yellow');

  if (totalPassed === totalChecks) {
    log('\n🎉 ¡SISTEMA COMPLETAMENTE FUNCIONAL!', 'green');
    log('🚀 Tu API CADEP está lista para usar en producción.', 'green');
    log('\n💡 PRÓXIMOS PASOS:', 'bright');
    log('   • npm run examples - Ejecutar ejemplos prácticos');
    log('   • npm run test:donations:all - Pruebas completas de donaciones');
    log('   • Integrar con el frontend de tu aplicación');
    log('   • Configurar servidor de email real para notificaciones');
  } else if (totalPassed >= totalChecks * 0.8) {
    log('\n⚠️  SISTEMA MAYORMENTE FUNCIONAL', 'yellow');
    log('🔧 Algunos componentes necesitan atención.', 'yellow');
    log('\n💡 RECOMENDACIONES:', 'bright');
    log('   • Revisa los componentes marcados como fallidos');
    log('   • Ejecuta npm run setup para reconfigurar');
    log('   • Verifica que la base de datos tenga datos de ejemplo');
  } else {
    log('\n❌ SISTEMA REQUIERE ATENCIÓN', 'red');
    log('🛠️  Varios componentes críticos no funcionan.', 'red');
    log('\n💡 ACCIONES REQUERIDAS:', 'bright');
    log('   • Ejecuta npm install para instalar dependencias');
    log('   • Verifica que el servidor esté ejecutándose (npm run dev)');
    log('   • Ejecuta npm run db:example para cargar datos');
    log('   • Revisa los logs del servidor para errores');
  }

  // Información adicional
  log('\n📚 RECURSOS DISPONIBLES:', 'bright');
  log('   • README.md - Documentación completa');
  log('   • donation-examples.js - Ejemplos prácticos');
  log('   • test-donations.js - Suite de pruebas');
  log('   • setup.js - Configurador automático');
  
  log('\n📞 ENDPOINTS CLAVE:', 'bright');
  log(`   • http://localhost:3000/ - Información de la API`);
  log(`   • http://localhost:3000/api/patients - Pacientes`);
  log(`   • http://localhost:3000/api/donations - Donaciones`);
  log(`   • http://localhost:3000/health - Estado del sistema`);
}

// Función principal
async function runCompleteVerification() {
  log('🔍 VERIFICACIÓN COMPLETA DEL SISTEMA CADEP', 'cyan');
  log('=' .repeat(50), 'cyan');
  log('📅 Día 3 - Sistema de Donaciones Completado', 'bright');
  log(`⏰ ${new Date().toISOString()}`, 'blue');

  const results = {
    fileStructure: false,
    serverConnection: false,
    mainEndpoints: false,
    donationSystem: false,
    exampleData: false
  };

  // Ejecutar todas las verificaciones
  results.fileStructure = verifyFileStructure();
  results.serverConnection = await verifyServerConnection();
  
  if (results.serverConnection) {
    results.mainEndpoints = await verifyMainEndpoints();
    results.donationSystem = await verifyDonationSystem();
    results.exampleData = await verifyExampleData();
  } else {
    log('\n⚠️  Saltando verificaciones de endpoints (servidor no disponible)', 'yellow');
  }

  // Generar reporte final
  generateFinalReport(results);
}

// Manejo de argumentos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  log(`
🔍 Script de Verificación Completa - Sistema CADEP

Uso:
  node verify-system.js        # Ejecutar verificación completa
  node verify-system.js --help # Mostrar esta ayuda

Este script verifica:
  ✅ Estructura de archivos del proyecto
  ✅ Conexión al servidor y base de datos
  ✅ Funcionamiento de endpoints principales
  ✅ Sistema de donaciones completo
  ✅ Presencia de datos de ejemplo
  ✅ Genera reporte final con recomendaciones

Requisitos:
  - Servidor ejecutándose: npm run dev
  - Base de datos configurada y conectada
  - Datos de ejemplo cargados (opcional)
`, 'bright');
  process.exit(0);
}

// Ejecutar verificación
runCompleteVerification().catch(error => {
  log('\n❌ ERROR FATAL EN VERIFICACIÓN:', 'red');
  log(error.message, 'red');
  process.exit(1);
});