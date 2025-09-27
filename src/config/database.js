// src/config/database.js

const mysql = require('mysql2/promise');
const config = require('./config'); // ¡Importamos la configuración centralizada!

// Usamos el objeto 'db' del archivo de configuración
const pool = mysql.createPool({
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  port: config.db.port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// La función para probar la conexión se queda igual, pero ahora es más confiable
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexión a la base de datos establecida correctamente.');
    console.log(`📊 Base de datos: ${config.db.name}`);
    connection.release();
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:', error.message);
    // relanzamos el error para que el catch de startServer() lo maneje
    throw error;
  }
};

module.exports = {
  pool,
  testConnection
};