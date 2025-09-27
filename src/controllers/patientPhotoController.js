const { pool } = require('../config/database');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

class PatientPhotoController {

  // Subir foto simple del paciente (solo guarda el path)
  static async uploadPhoto(req, res) {
    try {
      const { id: patientId } = req.params;

      // Validar que el paciente existe (consulta simple)
      const [patientExists] = await pool.execute(
        'SELECT id_patient, photo_url_patient FROM patients WHERE id_patient = ?',
        [parseInt(patientId)]
      );
      
      if (!patientExists || patientExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }
      
      const patient = patientExists[0];

      console.log(`📸 Subiendo foto para paciente: ${patientId}`);

      // Generar nombre único para el archivo
      const timestamp = Date.now();
      const random = crypto.randomBytes(8).toString('hex');
      const extension = path.extname(req.file.originalname).toLowerCase();
      const fileName = `patient_${patientId}_${timestamp}_${random}${extension}`;

      // Definir la ruta donde se guardará la imagen
      const uploadsDir = path.join(__dirname, '../../public/uploads/patients');
      const filePath = path.join(uploadsDir, fileName);

      // Crear directorio si no existe
      try {
        await fs.access(uploadsDir);
      } catch {
        await fs.mkdir(uploadsDir, { recursive: true });
        console.log(`📁 Directorio creado: ${uploadsDir}`);
      }

      // Guardar el archivo
      await fs.writeFile(filePath, req.file.buffer);

      // Crear el path relativo para guardar en la base de datos
      const relativePath = `/uploads/patients/${fileName}`;

      // Obtener la foto anterior si existe para eliminarla
      const previousPhotoPath = patient.photo_url_patient;

      // Actualizar la base de datos con el nuevo path
      const [updateResult] = await pool.execute(
        'UPDATE patients SET photo_url_patient = ? WHERE id_patient = ?',
        [relativePath, parseInt(patientId)]
      );

      if (updateResult.affectedRows === 0) {
        // Si no se pudo actualizar, eliminar el archivo creado
        try {
          await fs.unlink(filePath);
        } catch (deleteError) {
          console.warn('⚠️ No se pudo eliminar archivo temporal:', deleteError.message);
        }
        
        return res.status(500).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo actualizar la foto del paciente'
        });
      }

      // Eliminar foto anterior si existía
      if (previousPhotoPath) {
        try {
          const previousFilePath = path.join(__dirname, '../../public', previousPhotoPath);
          await fs.unlink(previousFilePath);
          console.log('🗑️ Foto anterior eliminada');
        } catch (deleteError) {
          console.warn('⚠️ No se pudo eliminar la foto anterior:', deleteError.message);
        }
      }

      console.log(`✅ Foto actualizada para paciente ${patientId}: ${relativePath}`);

      return res.status(200).json({
        success: true,
        message: 'Foto actualizada exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          photoUrl: relativePath,
          fileName: fileName,
          originalName: req.file.originalname,
          fileSize: `${(req.file.size / 1024).toFixed(1)}KB`,
          uploadDate: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Error subiendo foto:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al subir la foto del paciente'
      });
    }
  }

  // Obtener foto del paciente
  static async getPhoto(req, res) {
    try {
      const { id: patientId } = req.params;

      // Consulta simple para obtener la foto del paciente
      const [patientExists] = await pool.execute(
        'SELECT id_patient, photo_url_patient FROM patients WHERE id_patient = ?',
        [parseInt(patientId)]
      );
      
      if (!patientExists || patientExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }
      
      const patient = patientExists[0];

      if (!patient.photo_url_patient) {
        return res.status(404).json({
          success: false,
          error: 'Sin foto',
          message: 'El paciente no tiene foto asignada'
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          patientId: parseInt(patientId),
          photoUrl: patient.photo_url_patient,
          fullUrl: `http://localhost:3000${patient.photo_url_patient}`
        }
      });

    } catch (error) {
      console.error('Error obteniendo foto:', error);
      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener la foto del paciente'
      });
    }
  }

  // Eliminar foto del paciente
  static async deletePhoto(req, res) {
    try {
      const { id: patientId } = req.params;

      // Consulta simple para obtener la foto del paciente
      const [patientExists] = await pool.execute(
        'SELECT id_patient, photo_url_patient FROM patients WHERE id_patient = ?',
        [parseInt(patientId)]
      );
      
      if (!patientExists || patientExists.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }
      
      const patient = patientExists[0];

      if (!patient.photo_url_patient) {
        return res.status(404).json({
          success: false,
          error: 'Sin foto',
          message: 'El paciente no tiene foto para eliminar'
        });
      }

      // Eliminar archivo físico
      try {
        const filePath = path.join(__dirname, '../../public', patient.photo_url_patient);
        await fs.unlink(filePath);
        console.log('🗑️ Archivo de foto eliminado');
      } catch (deleteError) {
        console.warn('⚠️ No se pudo eliminar el archivo:', deleteError.message);
      }

      // Actualizar base de datos (poner NULL)
      const [updateResult] = await pool.execute(
        'UPDATE patients SET photo_url_patient = NULL WHERE id_patient = ?',
        [parseInt(patientId)]
      );

      if (updateResult.affectedRows === 0) {
        return res.status(500).json({
          success: false,
          error: 'Error eliminando',
          message: 'No se pudo eliminar la foto del paciente'
        });
      }

      console.log(`✅ Foto eliminada para paciente ${patientId}`);

      return res.status(200).json({
        success: true,
        message: 'Foto eliminada exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName
        }
      });

    } catch (error) {
      console.error('Error eliminando foto:', error);
      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al eliminar la foto del paciente'
      });
    }
  }
}

module.exports = PatientPhotoController;