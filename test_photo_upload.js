const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Configuración
const BASE_URL = 'http://localhost:3000';
const PATIENT_ID = 1; // Cambia esto por un ID de paciente válido

// Función para crear una imagen de prueba simple
function createTestImage() {
    const testImagePath = path.join(__dirname, 'test-image.jpg');
    
    // Crear un archivo de imagen de prueba simple (1x1 pixel JPEG)
    const jpegHeader = Buffer.from([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
        0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
        0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
        0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
        0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
        0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
        0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x11, 0x08, 0x00, 0x01,
        0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
        0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0xFF, 0xC4,
        0x00, 0x14, 0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF, 0xDA, 0x00, 0x0C,
        0x03, 0x01, 0x00, 0x02, 0x11, 0x03, 0x11, 0x00, 0x3F, 0x00, 0xAA, 0xFF, 0xD9
    ]);
    
    fs.writeFileSync(testImagePath, jpegHeader);
    return testImagePath;
}

// Función para probar la subida de foto
async function testUploadPhoto() {
    try {
        console.log('🔄 Creando imagen de prueba...');
        const testImagePath = createTestImage();
        
        console.log('📤 Subiendo foto...');
        const formData = new FormData();
        formData.append('photo', fs.createReadStream(testImagePath));
        
        const response = await axios.post(
            `${BASE_URL}/api/patients/${PATIENT_ID}/photo`,
            formData,
            {
                headers: {
                    ...formData.getHeaders(),
                },
            }
        );
        
        console.log('✅ Foto subida exitosamente:');
        console.log(JSON.stringify(response.data, null, 2));
        
        // Limpiar archivo de prueba
        fs.unlinkSync(testImagePath);
        
        return response.data;
    } catch (error) {
        console.error('❌ Error al subir foto:', error.response?.data || error.message);
        throw error;
    }
}

// Función para probar la obtención de foto
async function testGetPhoto() {
    try {
        console.log('📥 Obteniendo información de la foto...');
        const response = await axios.get(`${BASE_URL}/api/patients/${PATIENT_ID}/photo`);
        
        console.log('✅ Información de foto obtenida:');
        console.log(JSON.stringify(response.data, null, 2));
        
        return response.data;
    } catch (error) {
        console.error('❌ Error al obtener foto:', error.response?.data || error.message);
        throw error;
    }
}

// Función para probar la eliminación de foto
async function testDeletePhoto() {
    try {
        console.log('🗑️ Eliminando foto...');
        const response = await axios.delete(`${BASE_URL}/api/patients/${PATIENT_ID}/photo`);
        
        console.log('✅ Foto eliminada exitosamente:');
        console.log(JSON.stringify(response.data, null, 2));
        
        return response.data;
    } catch (error) {
        console.error('❌ Error al eliminar foto:', error.response?.data || error.message);
        throw error;
    }
}

// Función principal de prueba
async function runTests() {
    console.log('🚀 Iniciando pruebas de funcionalidad de fotos...\n');
    
    try {
        // Probar endpoint de prueba
        console.log('1. Probando endpoint de prueba...');
        const testResponse = await axios.get(`${BASE_URL}/api/patients/photos/test`);
        console.log('✅ Endpoint de prueba:', testResponse.data.message);
        console.log('');
        
        // Probar subida de foto
        console.log('2. Probando subida de foto...');
        await testUploadPhoto();
        console.log('');
        
        // Probar obtención de foto
        console.log('3. Probando obtención de foto...');
        await testGetPhoto();
        console.log('');
        
        // Probar eliminación de foto
        console.log('4. Probando eliminación de foto...');
        await testDeletePhoto();
        console.log('');
        
        console.log('🎉 Todas las pruebas completadas exitosamente!');
        
    } catch (error) {
        console.error('💥 Error en las pruebas:', error.message);
        process.exit(1);
    }
}

// Ejecutar pruebas si el archivo se ejecuta directamente
if (require.main === module) {
    runTests();
}

module.exports = {
    testUploadPhoto,
    testGetPhoto,
    testDeletePhoto,
    runTests
};