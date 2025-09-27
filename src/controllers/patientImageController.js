const { processAndSaveImage, deleteImageFiles, fileExists, getFileInfo } = require('../../config/localStorage');
const Patient = require('../models/Patient');
const { pool } = require('../../config/database');

class PatientImageController {

  // Subir foto de perfil del paciente
  static async uploadProfileImage(req, res) {
    try {
      const { id: patientId } = req.params;

      // Validar que el paciente existe
      const patient = await Patient.getById(parseInt(patientId));
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }

      console.log(`📸 Subiendo imagen de perfil para paciente: ${patientId}`);

      // Procesar y guardar la imagen
      const imageResult = await processAndSaveImage(
        req.file.buffer,
        req.file.originalname,
        patientId,
        'profile'
      );

      // Obtener imagen anterior si existe
      const previousImage = patient.photo ? JSON.parse(patient.photo) : null;

      // Actualizar la base de datos con la nueva información de imagen
      const imageData = JSON.stringify({
        type: 'profile',
        originalName: imageResult.originalName,
        variations: imageResult.variations,
        metadata: imageResult.metadata,
        uploadedAt: new Date().toISOString()
      });

      const [updateResult] = await pool.execute(`
        UPDATE patients 
        SET photo_patient = ?, updatedate_patient = NOW() 
        WHERE id_patient = ?
      `, [imageData, patientId]);

      if (updateResult.affectedRows === 0) {
        // Si no se pudo actualizar, eliminar archivos creados
        await deleteImageFiles(imageResult);
        
        return res.status(500).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo actualizar la foto del paciente'
        });
      }

      // Eliminar imagen anterior si existía
      if (previousImage) {
        try {
          await deleteImageFiles(previousImage);
          console.log('🗑️ Imagen anterior eliminada');
        } catch (deleteError) {
          console.warn('⚠️ No se pudo eliminar la imagen anterior:', deleteError.message);
        }
      }

      console.log(`✅ Imagen de perfil actualizada para paciente ${patientId}`);

      return res.status(200).json({
        success: true,
        message: 'Imagen de perfil actualizada exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          image: {
            type: 'profile',
            originalName: imageResult.originalName,
            variations: imageResult.variations,
            metadata: {
              originalDimensions: `${imageResult.metadata.originalWidth}x${imageResult.metadata.originalHeight}`,
              format: imageResult.metadata.format,
              fileSize: `${(imageResult.metadata.size / 1024).toFixed(1)}KB`,
              uploadDate: imageResult.metadata.uploadDate
            }
          }
        }
      });

    } catch (error) {
      console.error('Error subiendo imagen de perfil:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al subir la imagen de perfil'
      });
    }
  }

  // Subir múltiples imágenes para galería del paciente
  static async uploadGalleryImages(req, res) {
    try {
      const { id: patientId } = req.params;

      // Validar que el paciente existe
      const patient = await Patient.getById(parseInt(patientId));
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }

      console.log(`📸 Subiendo ${req.files.length} imágenes de galería para paciente: ${patientId}`);

      const uploadResults = [];
      const uploadPromises = req.files.map(async (file, index) => {
        try {
          const result = await processAndSaveImage(
            file.buffer,
            file.originalname,
            patientId,
            `gallery_${index + 1}`
          );
          uploadResults.push(result);
          return result;
        } catch (error) {
          console.error(`Error procesando imagen ${index + 1}:`, error);
          throw new Error(`Error procesando imagen ${index + 1}: ${file.originalname}`);
        }
      });

      await Promise.all(uploadPromises);

      // Obtener galería actual
      const [galleryResult] = await pool.execute(`
        SELECT gallery_patient FROM patients WHERE id_patient = ?
      `, [patientId]);

      let currentGallery = [];
      if (galleryResult[0].gallery_patient) {
        try {
          currentGallery = JSON.parse(galleryResult[0].gallery_patient);
        } catch {
          currentGallery = [];
        }
      }

      // Agregar nuevas imágenes a la galería
      const newGalleryItems = uploadResults.map(result => ({
        id: `gallery_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'gallery',
        originalName: result.originalName,
        variations: result.variations,
        metadata: result.metadata,
        uploadedAt: new Date().toISOString()
      }));

      const updatedGallery = [...currentGallery, ...newGalleryItems];

      // Actualizar la base de datos
      const [updateResult] = await pool.execute(`
        UPDATE patients 
        SET gallery_patient = ?, updatedate_patient = NOW() 
        WHERE id_patient = ?
      `, [JSON.stringify(updatedGallery), patientId]);

      if (updateResult.affectedRows === 0) {
        // Si no se pudo actualizar, eliminar archivos creados
        for (const result of uploadResults) {
          await deleteImageFiles(result);
        }
        
        return res.status(500).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo actualizar la galería del paciente'
        });
      }

      console.log(`✅ ${uploadResults.length} imágenes agregadas a la galería del paciente ${patientId}`);

      return res.status(200).json({
        success: true,
        message: `${uploadResults.length} imágenes agregadas a la galería exitosamente`,
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          imagesAdded: newGalleryItems.length,
          totalGalleryImages: updatedGallery.length,
          newImages: newGalleryItems.map(item => ({
            id: item.id,
            originalName: item.originalName,
            variations: item.variations,
            uploadedAt: item.uploadedAt
          }))
        }
      });

    } catch (error) {
      console.error('Error subiendo imágenes de galería:', error);

      // Limpiar archivos si algo salió mal
      if (uploadResults && uploadResults.length > 0) {
        for (const result of uploadResults) {
          try {
            await deleteImageFiles(result);
          } catch (cleanupError) {
            console.warn('Error limpiando archivos:', cleanupError.message);
          }
        }
      }

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al subir las imágenes de galería'
      });
    }
  }

  // Obtener información de la imagen actual del paciente
  static async getPatientImages(req, res) {
    try {
      const { id: patientId } = req.params;

      const patient = await Patient.getById(parseInt(patientId));
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }

      const response = {
        success: true,
        message: 'Imágenes del paciente obtenidas exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          profileImage: null,
          gallery: [],
          totalImages: 0
        }
      };

      // Procesar foto de perfil
      if (patient.photo) {
        try {
          const photoData = JSON.parse(patient.photo);
          
          // Verificar que los archivos existen
          const existenceChecks = await Promise.all(
            Object.entries(photoData.variations).map(async ([size, variation]) => {
              const exists = await fileExists(variation.path);
              return { size, exists, variation };
            })
          );

          const availableVariations = {};
          for (const { size, exists, variation } of existenceChecks) {
            if (exists) {
              availableVariations[size] = variation;
            }
          }

          if (Object.keys(availableVariations).length > 0) {
            response.data.profileImage = {
              type: photoData.type,
              originalName: photoData.originalName,
              variations: availableVariations,
              metadata: photoData.metadata,
              uploadedAt: photoData.uploadedAt
            };
            response.data.totalImages++;
          }
        } catch (parseError) {
          console.warn('Error parseando foto de perfil:', parseError.message);
        }
      }

      // Procesar galería
      const [galleryResult] = await pool.execute(`
        SELECT gallery_patient FROM patients WHERE id_patient = ?
      `, [patientId]);

      if (galleryResult[0].gallery_patient) {
        try {
          const galleryData = JSON.parse(galleryResult[0].gallery_patient);
          
          for (const galleryItem of galleryData) {
            // Verificar existencia de archivos
            const existenceChecks = await Promise.all(
              Object.entries(galleryItem.variations).map(async ([size, variation]) => {
                const exists = await fileExists(variation.path);
                return { size, exists, variation };
              })
            );

            const availableVariations = {};
            for (const { size, exists, variation } of existenceChecks) {
              if (exists) {
                availableVariations[size] = variation;
              }
            }

            if (Object.keys(availableVariations).length > 0) {
              response.data.gallery.push({
                id: galleryItem.id,
                type: galleryItem.type,
                originalName: galleryItem.originalName,
                variations: availableVariations,
                metadata: galleryItem.metadata,
                uploadedAt: galleryItem.uploadedAt
              });
              response.data.totalImages++;
            }
          }
        } catch (parseError) {
          console.warn('Error parseando galería:', parseError.message);
        }
      }

      console.log(`📋 Imágenes del paciente ${patientId} obtenidas: ${response.data.totalImages} imágenes`);

      return res.status(200).json(response);

    } catch (error) {
      console.error('Error obteniendo imágenes del paciente:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener las imágenes del paciente'
      });
    }
  }

  // Eliminar foto de perfil del paciente
  static async deleteProfileImage(req, res) {
    try {
      const { id: patientId } = req.params;

      const patient = await Patient.getById(parseInt(patientId));
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }

      if (!patient.photo) {
        return res.status(404).json({
          success: false,
          error: 'Sin imagen',
          message: 'El paciente no tiene una foto de perfil'
        });
      }

      console.log(`🗑️ Eliminando imagen de perfil del paciente: ${patientId}`);

      // Parsear datos de la imagen actual
      const imageData = JSON.parse(patient.photo);

      // Eliminar archivos físicos
      await deleteImageFiles(imageData);

      // Actualizar base de datos
      const [updateResult] = await pool.execute(`
        UPDATE patients 
        SET photo_patient = NULL, updatedate_patient = NOW() 
        WHERE id_patient = ?
      `, [patientId]);

      if (updateResult.affectedRows === 0) {
        return res.status(500).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo eliminar la foto del paciente'
        });
      }

      console.log(`✅ Imagen de perfil eliminada del paciente ${patientId}`);

      return res.status(200).json({
        success: true,
        message: 'Imagen de perfil eliminada exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          deletedImage: {
            originalName: imageData.originalName,
            variationsDeleted: Object.keys(imageData.variations).length
          }
        }
      });

    } catch (error) {
      console.error('Error eliminando imagen de perfil:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al eliminar la imagen de perfil'
      });
    }
  }

  // Eliminar imagen específica de la galería
  static async deleteGalleryImage(req, res) {
    try {
      const { id: patientId, imageId } = req.params;

      const patient = await Patient.getById(parseInt(patientId));
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Paciente no encontrado',
          message: `No se encontró un paciente con ID ${patientId}`
        });
      }

      // Obtener galería actual
      const [galleryResult] = await pool.execute(`
        SELECT gallery_patient FROM patients WHERE id_patient = ?
      `, [patientId]);

      if (!galleryResult[0].gallery_patient) {
        return res.status(404).json({
          success: false,
          error: 'Galería vacía',
          message: 'El paciente no tiene imágenes en la galería'
        });
      }

      const galleryData = JSON.parse(galleryResult[0].gallery_patient);
      const imageIndex = galleryData.findIndex(item => item.id === imageId);

      if (imageIndex === -1) {
        return res.status(404).json({
          success: false,
          error: 'Imagen no encontrada',
          message: `No se encontró la imagen con ID ${imageId}`
        });
      }

      console.log(`🗑️ Eliminando imagen de galería: ${imageId} del paciente: ${patientId}`);

      const imageToDelete = galleryData[imageIndex];

      // Eliminar archivos físicos
      await deleteImageFiles(imageToDelete);

      // Remover de la galería
      galleryData.splice(imageIndex, 1);

      // Actualizar base de datos
      const [updateResult] = await pool.execute(`
        UPDATE patients 
        SET gallery_patient = ?, updatedate_patient = NOW() 
        WHERE id_patient = ?
      `, [JSON.stringify(galleryData), patientId]);

      if (updateResult.affectedRows === 0) {
        return res.status(500).json({
          success: false,
          error: 'Error actualizando',
          message: 'No se pudo eliminar la imagen de la galería'
        });
      }

      console.log(`✅ Imagen de galería eliminada: ${imageId}`);

      return res.status(200).json({
        success: true,
        message: 'Imagen de galería eliminada exitosamente',
        data: {
          patientId: parseInt(patientId),
          patientName: patient.fullName,
          deletedImageId: imageId,
          remainingImages: galleryData.length,
          deletedImage: {
            originalName: imageToDelete.originalName,
            variationsDeleted: Object.keys(imageToDelete.variations).length
          }
        }
      });

    } catch (error) {
      console.error('Error eliminando imagen de galería:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al eliminar la imagen de galería'
      });
    }
  }

  // Obtener estadísticas de imágenes
  static async getImageStats(req, res) {
    try {
      const { getStorageStats } = require('../../config/localStorage');

      // Obtener estadísticas del sistema de archivos
      const storageStats = await getStorageStats();

      // Obtener estadísticas de la base de datos
      const [dbStats] = await pool.execute(`
        SELECT 
          COUNT(*) as total_patients,
          SUM(CASE WHEN photo_patient IS NOT NULL THEN 1 ELSE 0 END) as patients_with_profile_photo,
          SUM(CASE WHEN gallery_patient IS NOT NULL AND gallery_patient != '[]' THEN 1 ELSE 0 END) as patients_with_gallery,
          
          -- Estadísticas por área
          COUNT(CASE WHEN pa.id_area_patientarea = a.id_area THEN 1 END) as patients_by_area
        FROM patients p
        LEFT JOIN patientareas pa ON p.id_patient = pa.id_patient_patientarea
        LEFT JOIN areas a ON pa.id_area_patientarea = a.id_area
      `);

      // Calcular estadísticas adicionales
      const stats = {
        storage: {
          totalFiles: storageStats.totalFiles,
          totalSize: `${(storageStats.totalSize / (1024 * 1024)).toFixed(2)} MB`,
          totalSizeBytes: storageStats.totalSize,
          byCategory: {
            profiles: {
              count: storageStats.byCategory.profiles.count,
              size: `${(storageStats.byCategory.profiles.size / (1024 * 1024)).toFixed(2)} MB`
            },
            thumbnails: {
              count: storageStats.byCategory.thumbnails.count,
              size: `${(storageStats.byCategory.thumbnails.size / (1024 * 1024)).toFixed(2)} MB`
            },
            gallery: {
              count: storageStats.byCategory.gallery.count,
              size: `${(storageStats.byCategory.gallery.size / (1024 * 1024)).toFixed(2)} MB`
            }
          }
        },
        patients: {
          total: dbStats[0].total_patients,
          withProfilePhoto: dbStats[0].patients_with_profile_photo,
          withGallery: dbStats[0].patients_with_gallery,
          profilePhotoPercentage: dbStats[0].total_patients > 0 ? 
            ((dbStats[0].patients_with_profile_photo / dbStats[0].total_patients) * 100).toFixed(1) + '%' : '0%',
          galleryPercentage: dbStats[0].total_patients > 0 ? 
            ((dbStats[0].patients_with_gallery / dbStats[0].total_patients) * 100).toFixed(1) + '%' : '0%'
        },
        calculatedAt: new Date().toISOString()
      };

      console.log('📊 Estadísticas de imágenes calculadas');

      return res.status(200).json({
        success: true,
        message: 'Estadísticas de imágenes obtenidas exitosamente',
        data: stats
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas de imágenes:', error);

      return res.status(500).json({
        success: false,
        error: 'Error interno',
        message: 'Error al obtener estadísticas de imágenes'
      });
    }
  }
}

module.exports = PatientImageController;