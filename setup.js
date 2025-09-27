#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Función para hacer preguntas
const question = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
};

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

// Configuración por defecto
const defaultConfig = {
  PORT: '3000',
  NODE_ENV: 'development',
  DB_HOST: 'localhost',
  DB_PORT: '3306',
  DB_USER: 'root',
  DB_PASSWORD: '',
  DB_NAME: 'db_cadep',
  JWT_SECRET: '',
  CORS_ORIGIN: 'http://localhost:5173',
  RATE_LIMIT_WINDOW_MS: '900000',
  RATE_LIMIT_MAX_REQUESTS: '100'
};

// Generar JWT secret aleatorio
const generateJwtSecret = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let secret = '';
  for (let i = 0; i < 64; i++) {
    secret += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return secret;
};

// Verificar si un archivo existe
const fileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
};

// Crear archivo .env
const createEnvFile = (config) => {
  const envContent = `# Configuración del servidor CADEP API
# Generado automáticamente el ${new Date().toISOString()}

# Configuración del servidor
PORT=${config.PORT}
NODE_ENV=${config.NODE_ENV}

# Configuración de la base de datos MariaDB/MySQL
DB_HOST=${config.DB_HOST}
DB_PORT=${config.DB_PORT}
DB_USER=${config.DB_USER}
DB_PASSWORD=${config.DB_PASSWORD}
DB_NAME=${config.DB_NAME}

# JWT Secret (mantén esto secreto en producción)
JWT_SECRET=${config.JWT_SECRET}

# CORS Configuration
CORS_ORIGIN=${config.CORS_ORIGIN}

# Rate Limiting
RATE_LIMIT_WINDOW_MS=${config.RATE_LIMIT_WINDOW_MS}
RATE_LIMIT_MAX_REQUESTS=${config.RATE_LIMIT_MAX_REQUESTS}

# ¡IMPORTANTE!
# - Cambia DB_USER y DB_PASSWORD por tus credenciales reales
# - En producción, usa un JWT_SECRET más seguro y único
# - Configura CORS_ORIGIN para tu dominio en producción
`;

  fs.writeFileSync('.env', envContent);
};

// Función principal de setup
const runSetup = async () => {
  log('\n🚀 CONFIGURADOR AUTOMÁTICO - API CADEP', 'cyan');
  log('=' .repeat(50), 'cyan');
  
  log('\nEste script te ayudará a configurar la API de CADEP paso a paso.', 'bright');
  log('Presiona ENTER para usar los valores por defecto.\n', 'yellow');
  
  // Verificar si ya existe .env
  if (fileExists('.env')) {
    log('⚠️  Ya existe un archivo .env', 'yellow');
    const overwrite = await question('¿Quieres sobrescribirlo? (s/N): ');
    if (overwrite.toLowerCase() !== 's' && overwrite.toLowerCase() !== 'si') {
      log('Configuración cancelada.', 'yellow');
      rl.close();
      return;
    }
  }
  
  const config = { ...defaultConfig };
  
  // Configuración del servidor
  log('\n📡 CONFIGURACIÓN DEL SERVIDOR', 'green');
  log('-' .repeat(30), 'green');
  
  const port = await question(`Puerto del servidor [${config.PORT}]: `);
  if (port.trim()) config.PORT = port.trim();
  
  const nodeEnv = await question(`Ambiente [${config.NODE_ENV}]: `);
  if (nodeEnv.trim()) config.NODE_ENV = nodeEnv.trim();
  
  // Configuración de base de datos
  log('\n💾 CONFIGURACIÓN DE BASE DE DATOS', 'green');
  log('-' .repeat(35), 'green');
  
  const dbHost = await question(`Host de MariaDB [${config.DB_HOST}]: `);
  if (dbHost.trim()) config.DB_HOST = dbHost.trim();
  
  const dbPort = await question(`Puerto de MariaDB [${config.DB_PORT}]: `);
  if (dbPort.trim()) config.DB_PORT = dbPort.trim();
  
  const dbUser = await question(`Usuario de MariaDB [${config.DB_USER}]: `);
  if (dbUser.trim()) config.DB_USER = dbUser.trim();
  
  const dbPassword = await question(`Contraseña de MariaDB: `);
  if (dbPassword.trim()) config.DB_PASSWORD = dbPassword.trim();
  
  const dbName = await question(`Nombre de la base de datos [${config.DB_NAME}]: `);
  if (dbName.trim()) config.DB_NAME = dbName.trim();
  
  // JWT Secret
  log('\n🔐 CONFIGURACIÓN DE SEGURIDAD', 'green');
  log('-' .repeat(30), 'green');
  
  const customJwt = await question('¿Quieres ingresar tu propio JWT Secret? (s/N): ');
  if (customJwt.toLowerCase() === 's' || customJwt.toLowerCase() === 'si') {
    const jwtSecret = await question('JWT Secret (mínimo 32 caracteres): ');
    if (jwtSecret.trim().length >= 32) {
      config.JWT_SECRET = jwtSecret.trim();
    } else {
      log('JWT Secret muy corto, generando uno automáticamente...', 'yellow');
      config.JWT_SECRET = generateJwtSecret();
    }
  } else {
    config.JWT_SECRET = generateJwtSecret();
  }
  
  // CORS
  const corsOrigin = await question(`Origen CORS [${config.CORS_ORIGIN}]: `);
  if (corsOrigin.trim()) config.CORS_ORIGIN = corsOrigin.trim();
  
  // Crear archivo .env
  try {
    createEnvFile(config);
    log('\n✅ Archivo .env creado exitosamente!', 'green');
  } catch (error) {
    log('\n❌ Error al crear archivo .env:', 'red');
    log(error.message, 'red');
    rl.close();
    return;
  }
  
  // Verificar package.json
  log('\n📦 VERIFICACIÓN DE DEPENDENCIAS', 'green');
  log('-' .repeat(32), 'green');
  
  if (!fileExists('package.json')) {
    log('❌ No se encontró package.json. Ejecuta: npm init -y', 'red');
  } else {
    log('✅ package.json encontrado', 'green');
  }
  
  if (!fileExists('node_modules')) {
    log('⚠️  Las dependencias no están instaladas', 'yellow');
    log('   Ejecuta: npm install', 'yellow');
  } else {
    log('✅ node_modules encontrado', 'green');
  }
  
  // Verificar archivos del proyecto
  log('\n📁 VERIFICACIÓN DE ARCHIVOS', 'green');
  log('-' .repeat(28), 'green');
  
  const requiredFiles = [
    'src/app.js',
    'src/config/database.js',
    'src/config/config.js',
    'src/models/Patient.js',
    'src/routes/patients.js',
    'example-data.sql'
  ];
  
  let missingFiles = 0;
  
  requiredFiles.forEach(file => {
    if (fileExists(file)) {
      log(`✅ ${file}`, 'green');
    } else {
      log(`❌ ${file} - FALTANTE`, 'red');
      missingFiles++;
    }
  });
  
  // Instrucciones finales
  log('\n🎯 PRÓXIMOS PASOS', 'cyan');
  log('=' .repeat(15), 'cyan');
  
  if (missingFiles > 0) {
    log('❌ Faltan archivos del proyecto. Asegúrate de haber creado toda la estructura.', 'red');
  }
  
  log('\n1. Instala las dependencias (si no lo has hecho):');
  log('   npm install', 'bright');
  
  log('\n2. Crea la base de datos y tablas:');
  log(`   mysql -u ${config.DB_USER} -p -e "CREATE DATABASE IF NOT EXISTS ${config.DB_NAME};"`, 'bright');
  log(`   mysql -u ${config.DB_USER} -p ${config.DB_NAME} < base\\ de\\ datos\\ cadep\\ 1.6\\ \\(4\\).sql`, 'bright');
  
  log('\n3. (Opcional) Inserta datos de ejemplo:');
  log(`   mysql -u ${config.DB_USER} -p ${config.DB_NAME} < example-data.sql`, 'bright');
  
  log('\n4. Inicia el servidor:');
  log('   npm run dev', 'bright');
  
  log('\n5. Prueba la API:');
  log(`   curl http://localhost:${config.PORT}/health`, 'bright');
  log('   node test-api.js', 'bright');
  
  log('\n🎉 ¡Configuración completada!', 'green');
  log(`📚 Consulta el README.md para más información.`, 'cyan');
  log(`🌐 Tu API estará en: http://localhost:${config.PORT}`, 'cyan');
  
  rl.close();
};

// Manejo de argumentos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  log('\n🚀 Configurador Automático - API CADEP\n', 'cyan');
  log('Uso:', 'bright');
  log('  node setup.js          # Ejecutar configuración interactiva');
  log('  node setup.js --help   # Mostrar esta ayuda\n');
  log('Este script creará un archivo .env con la configuración de tu API.', 'yellow');
  process.exit(0);
}

// Ejecutar setup
runSetup().catch(error => {
  log('\n❌ Error durante la configuración:', 'red');
  log(error.message, 'red');
  process.exit(1);
});