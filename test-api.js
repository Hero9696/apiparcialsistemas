#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Función para hacer requests HTTP
const makeRequest = (path) => {
  return new Promise((resolve, reject) => {
    const req = http.get(`${BASE_URL}${path}`, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            data: jsonData,
            path: path
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: data,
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
    
    req.setTimeout(5000, () => {
      req.destroy();
      reject({
        path: path,
        error: 'Timeout después de 5 segundos'
      });
    });
  });
};

// Lista de endpoints para probar
const endpoints = [
  // Endpoints básicos
  { path: '/', name: 'Información de la API' },
  { path: '/health', name: 'Health check' },
  
  // Pacientes
  { path: '/api/patients', name: 'Lista de pacientes' },
  { path: '/api/patients/stats', name: 'Estadísticas de pacientes' },
  { path: '/api/patients/1', name: 'Detalles del paciente 1' },
  { path: '/api/patients/1/similar', name: 'Pacientes similares al paciente 1' },
  { path: '/api/patients/search?gender=Female', name: 'Búsqueda: solo niñas' },
  { path: '/api/patients/search?minAge=6&maxAge=8', name: 'Búsqueda: edad 6-8 años' },
  { path: '/api/patients/search?name=María', name: 'Búsqueda: por nombre María' },
  { path: '/api/patients/branch/1', name: 'Pacientes de sucursal 1' },
  
  // Sucursales
  { path: '/api/branches', name: 'Lista de sucursales' },
  { path: '/api/branches/1', name: 'Detalles de sucursal 1' },
  { path: '/api/branches/1/stats', name: 'Estadísticas de sucursal 1' },
  
  // Ubicaciones
  { path: '/api/locations/departments', name: 'Lista de departamentos' },
  { path: '/api/locations/municipalities', name: 'Lista de municipios' },
  { path: '/api/locations/departments/1/municipalities', name: 'Municipios del departamento 1' },
  { path: '/api/locations/stats', name: 'Estadísticas geográficas' },
  
  // Áreas
  { path: '/api/areas', name: 'Lista de áreas' },
  { path: '/api/areas/1', name: 'Detalles del área 1' },
  { path: '/api/areas/1/patients', name: 'Pacientes del área 1' },
  { path: '/api/areas/stats', name: 'Estadísticas por área' },
  
  // Donaciones
  { path: '/api/donations', name: 'Lista de donaciones' },
  { path: '/api/donations/stats', name: 'Estadísticas de donaciones' },
  { path: '/api/donations/recent', name: 'Donaciones recientes' },
  { path: '/api/donations/payment-methods', name: 'Métodos de pago disponibles' },
  { path: '/api/donations/1', name: 'Detalles de donación 1' },
  { path: '/api/donations/patient/1', name: 'Donaciones del paciente 1' },
  { path: '/api/donations/info/summary', name: 'Información del sistema de donaciones' },
  { path: '/api/donations/info/fees', name: 'Información sobre comisiones' }
];

// Función principal de prueba
async function runTests() {
  console.log('🧪 INICIANDO PRUEBAS DE LA API CADEP - DÍA 2-3');
  console.log('=' .repeat(60));
  console.log(`📡 Base URL: ${BASE_URL}`);
  console.log(`🎯 Total de endpoints a probar: ${endpoints.length}`);
  console.log('=' .repeat(60));
  
  let passed = 0;
  let failed = 0;
  let warnings = 0;
  
  for (let i = 0; i < endpoints.length; i++) {
    const endpoint = endpoints[i];
    const testNumber = String(i + 1).padStart(2, '0');
    
    try {
      process.stdout.write(`[${testNumber}/${endpoints.length}] ${endpoint.name}... `);
      
      const result = await makeRequest(endpoint.path);
      
      if (result.parseError) {
        console.log('⚠️  ADVERTENCIA (respuesta no es JSON)');
        warnings++;
      } else if (result.status === 200) {
        if (result.data && result.data.success === true) {
          console.log('✅ PASS');
          passed++;
        } else if (result.data && result.data.success === false) {
          console.log('❌ FAIL (success: false)');
          console.log(`    Error: ${result.data.message || 'Sin mensaje'}`);
          failed++;
        } else {
          console.log('✅ PASS (200 OK)');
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
    
    // Pequeña pausa entre requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Resumen final
  console.log('\n' + '=' .repeat(60));
  console.log('📊 RESUMEN DE PRUEBAS');
  console.log('=' .repeat(60));
  console.log(`✅ Exitosas: ${passed}`);
  console.log(`❌ Fallidas: ${failed}`);
  console.log(`⚠️  Advertencias: ${warnings}`);
  console.log(`📊 Total: ${passed + failed + warnings}`);
  
  const successRate = ((passed / endpoints.length) * 100).toFixed(1);
  console.log(`🎯 Tasa de éxito: ${successRate}%`);
  
  if (failed === 0) {
    console.log('\n🎉 ¡TODAS LAS PRUEBAS PASARON! La API está funcionando correctamente.');
  } else if (failed < 3) {
    console.log('\n⚠️  Hay algunos fallos menores. Revisa los endpoints que fallaron.');
  } else {
    console.log('\n❌ Hay varios fallos. Verifica que el servidor esté ejecutándose y la BD conectada.');
  }
  
  console.log('\n💡 Para probar manualmente usa: curl http://localhost:3000/api/patients');
  console.log('📚 Consulta el README.md para más ejemplos de uso.');
}

// Verificar argumentos de línea de comandos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
🧪 Script de pruebas para la API CADEP

Uso:
  node test-api.js          # Ejecutar todas las pruebas
  node test-api.js --help   # Mostrar esta ayuda

Requisitos:
  - Servidor ejecutándose en http://localhost:3000
  - Base de datos conectada y con datos de ejemplo

Para instalar datos de ejemplo:
  mysql -u tu_usuario -p db_cadep < example-data.sql
`);
  process.exit(0);
}

// Ejecutar las pruebas
runTests().catch(error => {
  console.error('\n❌ Error fatal durante las pruebas:', error);
  process.exit(1);
});