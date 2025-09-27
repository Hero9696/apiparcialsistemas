const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// Configuración
const API_BASE_URL = 'http://localhost:3000/api';
const PATIENT_ID = 1; // ID del paciente para prueba
const TEST_IMAGE_PATH = path.join(__dirname, 'test-image.jpg'); // Ruta de imagen de prueba

// Crear imagen de prueba si no existe
const createTestImage = async () => {
  if (!fs.existsSync(TEST_IMAGE_PATH)) {
    console.log('⚠️ No se encontró imagen de prueba en:', TEST_IMAGE_PATH);
    console.log('📝 Por favor, coloca una imagen llamada "test-image.jpg" en la raíz del proyecto');
    console.log('💡 O cambia la variable TEST_IMAGE_PATH para apuntar a una imagen existente');
    return false;
  }
  return true;
};

// Función para subir imagen de perfil
const uploadProfileImage = async (patientId, imagePath) => {
  try {
    console.log(`📤 Subiendo imagen de perfil para paciente ${patientId}...`);

    const form = new FormData();
    form.append('image', fs.createReadStream(imagePath));

    const response = await axios.post(
      `${API_BASE_URL}/patients/${patientId}/images/profile`,
      form,
      {
        headers: {
          ...form.getHeaders()
        },
        timeout: 30000 // 30 segundos
      }
    );

    console.log('✅ Imagen de perfil subida exitosamente:');
    console.log('📋 Respuesta:', JSON.stringify(response.data, null, 2));
    
    return response.data;

  } catch (error) {
    console.error('❌ Error subiendo imagen de perfil:');
    if (error.response) {
      console.error('📄 Respuesta del servidor:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('🔗 Error de conexión:', error.message);
    }
    throw error;
  }
};

// Función para subir imágenes a galería
const uploadGalleryImages = async (patientId, imagePaths) => {
  try {
    console.log(`📤 Subiendo ${imagePaths.length} imágenes a galería para paciente ${patientId}...`);

    const form = new FormData();
    
    imagePaths.forEach((imagePath, index) => {
      form.append('images', fs.createReadStream(imagePath));
    });

    const response = await axios.post(
      `${API_BASE_URL}/patients/${patientId}/images/gallery`,
      form,
      {
        headers: {
          ...form.getHeaders()
        },
        timeout: 60000 // 60 segundos para múltiples archivos
      }
    );

    console.log('✅ Imágenes de galería subidas exitosamente:');
    console.log('📋 Respuesta:', JSON.stringify(response.data, null, 2));
    
    return response.data;

  } catch (error) {
    console.error('❌ Error subiendo imágenes de galería:');
    if (error.response) {
      console.error('📄 Respuesta del servidor:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('🔗 Error de conexión:', error.message);
    }
    throw error;
  }
};

// Función para obtener imágenes del paciente
const getPatientImages = async (patientId) => {
  try {
    console.log(`📋 Obteniendo imágenes del paciente ${patientId}...`);

    const response = await axios.get(`${API_BASE_URL}/patients/${patientId}/images`);

    console.log('✅ Imágenes del paciente obtenidas:');
    console.log('📋 Respuesta:', JSON.stringify(response.data, null, 2));
    
    return response.data;

  } catch (error) {
    console.error('❌ Error obteniendo imágenes:');
    if (error.response) {
      console.error('📄 Respuesta del servidor:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('🔗 Error de conexión:', error.message);
    }
    throw error;
  }
};

// Función para obtener estadísticas del sistema
const getImageStats = async () => {
  try {
    console.log('📊 Obteniendo estadísticas del sistema de imágenes...');

    const response = await axios.get(`${API_BASE_URL}/patients/images/stats`);

    console.log('✅ Estadísticas obtenidas:');
    console.log('📋 Respuesta:', JSON.stringify(response.data, null, 2));
    
    return response.data;

  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:');
    if (error.response) {
      console.error('📄 Respuesta del servidor:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('🔗 Error de conexión:', error.message);
    }
    throw error;
  }
};

// Función para probar la conectividad
const testConnection = async () => {
  try {
    console.log('🔗 Probando conectividad con la API...');
    
    const response = await axios.get(`${API_BASE_URL}/patients/images/test`);
    
    console.log('✅ Conexión exitosa:');
    console.log('📋 Información del sistema:', JSON.stringify(response.data, null, 2));
    
    return true;

  } catch (error) {
    console.error('❌ Error de conectividad:');
    if (error.response) {
      console.error('📄 Respuesta del servidor:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('🔗 Error de conexión:', error.message);
      console.log('💡 Asegúrate de que el servidor esté corriendo en:', API_BASE_URL);
    }
    return false;
  }
};

// Función principal para ejecutar todas las pruebas
const runTests = async () => {
  console.log('🚀 Iniciando pruebas del sistema de imágenes...\n');

  try {
    // 1. Probar conectividad
    console.log('1️⃣ === PRUEBA DE CONECTIVIDAD ===');
    const isConnected = await testConnection();
    if (!isConnected) {
      console.log('❌ No se pudo conectar con la API. Terminando pruebas.');
      return;
    }
    console.log('\n');

    // 2. Verificar imagen de prueba
    console.log('2️⃣ === VERIFICACIÓN DE IMAGEN DE PRUEBA ===');
    const hasTestImage = await createTestImage();
    if (!hasTestImage) {
      console.log('❌ No se encontró imagen de prueba. Terminando pruebas.');
      return;
    }
    console.log('✅ Imagen de prueba encontrada\n');

    // 3. Subir imagen de perfil
    console.log('3️⃣ === SUBIDA DE IMAGEN DE PERFIL ===');
    await uploadProfileImage(PATIENT_ID, TEST_IMAGE_PATH);
    console.log('\n');

    // 4. Obtener imágenes del paciente
    console.log('4️⃣ === OBTENER IMÁGENES DEL PACIENTE ===');
    await getPatientImages(PATIENT_ID);
    console.log('\n');

    // 5. Subir imágenes a galería (usando la misma imagen varias veces para prueba)
    console.log('5️⃣ === SUBIDA DE IMÁGENES A GALERÍA ===');
    await uploadGalleryImages(PATIENT_ID, [TEST_IMAGE_PATH, TEST_IMAGE_PATH]);
    console.log('\n');

    // 6. Obtener imágenes actualizadas
    console.log('6️⃣ === OBTENER IMÁGENES ACTUALIZADAS ===');
    await getPatientImages(PATIENT_ID);
    console.log('\n');

    // 7. Obtener estadísticas del sistema
    console.log('7️⃣ === ESTADÍSTICAS DEL SISTEMA ===');
    await getImageStats();
    console.log('\n');

    console.log('🎉 ¡Todas las pruebas completadas exitosamente!');
    console.log('💡 Las imágenes se han guardado en: public/uploads/patients/');
    console.log('🌐 Puedes acceder a ellas vía: http://localhost:3000/uploads/patients/profiles/[filename]');

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error.message);
  }
};

// Ejecutar si se llama directamente
if (require.main === module) {
  runTests().then(() => {
    process.exit(0);
  }).catch(error => {
    console.error('💥 Error fatal:', error.message);
    process.exit(1);
  });
}

module.exports = {
  uploadProfileImage,
  uploadGalleryImages,
  getPatientImages,
  getImageStats,
  testConnection
};