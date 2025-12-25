import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

// CONFIGURACIÓN: Cambia esta ruta según tu USB
// En Android, las rutas USB suelen ser algo como:
// 'file:///storage/[USB-ID]/DCIM/' o similar
// IMPORTANTE: expo-file-system espera un URI con esquema (file://)
const USB_PATH = 'file:///storage/0000-0000/DCIM/100MEDIA/'; // Ajusta esta ruta

export default function App() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      setHasPermission(status === 'granted');
      
      if (status === 'granted') {
        loadPhotos();
      } else {
        Alert.alert(
          'Permisos necesarios',
          'Necesitamos permisos para acceder a tus fotos y guardarlas.'
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  const loadPhotos = async () => {
    setLoading(true);
    try {
      // Intenta leer el directorio USB
      const files = await FileSystem.readDirectoryAsync(USB_PATH);

      // Filtra solo imágenes (jpg, jpeg, png, gif)
      const imageFiles = files.filter((file) =>
        /\.(jpg|jpeg|png|gif)$/i.test(file)
      );

      // Obtiene info de cada archivo para poder ordenar por fecha de modificación
      const filesWithInfo = await Promise.all(
        imageFiles.map(async (file) => {
          const uri = USB_PATH + file;
          const info = await FileSystem.getInfoAsync(uri, { size: false });
          return {
            name: file,
            uri,
            // mtime puede venir en milisegundos o ser undefined, usamos 0 como fallback
            mtime: info.modificationTime ?? 0,
          };
        })
      );

      // Ordena de más nuevo a más antiguo
      filesWithInfo.sort((a, b) => (b.mtime || 0) - (a.mtime || 0));

      // Crea la lista de fotos con su ruta completa y ordenadas
      const photoList = filesWithInfo.map((file, index) => ({
        id: index.toString(),
        name: file.name,
        uri: file.uri,
      }));
      
      setPhotos(photoList);
      
      if (photoList.length === 0) {
        Alert.alert(
          'Sin fotos',
          'No se encontraron fotos en la ruta USB especificada.'
        );
      }
    } catch (error) {
      //console.error('Error loading photos:', error);
      Alert.alert(
        'Error',
        `Ana, si no enchufas el USB no vamos a nigún lado.
Enchufalo y dale a actulizar. =)`
        /*`No se pudo acceder a la ruta USB. Verifica que:\n
1. El USB esté conectado
2. La ruta sea correcta: ${USB_PATH}
3. Tengas los permisos necesarios\n
Error: ${error.message}`*/
      );
    } finally {
      setLoading(false);
    }
  };

  const savePhotoToGallery = async (photo) => {
    if (!hasPermission) {
      Alert.alert('Error', 'No hay permisos para guardar fotos');
      return;
    }

    try {
      setLoading(true);
      
      // Copia el archivo a un directorio temporal
      const filename = photo.name;
      const destPath = FileSystem.documentDirectory + filename;
      
      await FileSystem.copyAsync({
        from: photo.uri,
        to: destPath
      });
      
      // Guarda en la galería
      const asset = await MediaLibrary.createAssetAsync(destPath);
      await MediaLibrary.createAlbumAsync('USB Photos', asset, false);
      
      Alert.alert(
        '¡Éxito!',
        `La foto "${filename}" se guardó en tu galería.`
      );
    } catch (error) {
      console.error('Error saving photo:', error);
      Alert.alert(
        'Error',
        `No se pudo guardar la foto: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const renderPhoto = ({ item }) => (
    <TouchableOpacity
      style={styles.photoContainer}
      onPress={() => setSelectedPhoto(item)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.uri }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <Text style={styles.photoName} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  if (loading && photos.length === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando fotos...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ExpoStatusBar style="dark" />
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Fotos USB</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadPhotos}
          disabled={loading}
        >
          <Text style={styles.refreshButtonText}>
            {loading ? 'Cargando...' : '🔄 Actualizar'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Photo Grid */}
      {photos.length > 0 ? (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={item => item.id}
          numColumns={3}
          contentContainerStyle={styles.photoGrid}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📁</Text>
          <Text style={styles.emptyTitle}>Sin fotos</Text>
          <Text style={styles.emptySubtitle}>
            Conecta un USB y presiona actualizar
          </Text>
        </View>
      )}

      {/* Modal para vista detallada */}
      {selectedPhoto && (
        <View style={styles.modal}>
          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setSelectedPhoto(null)}
          >
            <Text style={styles.modalCloseText}>✕</Text>
          </TouchableOpacity>
          
          <Image
            source={{ uri: selectedPhoto.uri }}
            style={styles.fullImage}
            resizeMode="contain"
          />
          
          <View style={styles.modalActions}>
            <Text style={styles.modalPhotoName} numberOfLines={2}>
              {selectedPhoto.name}
            </Text>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => {
                savePhotoToGallery(selectedPhoto);
                setSelectedPhoto(null);
              }}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? 'Guardando...' : '💾 Guardar en galería'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');
const photoSize = (width - 48) / 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  photoGrid: {
    padding: 12,
  },
  photoContainer: {
    width: photoSize,
    margin: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnail: {
    width: '100%',
    height: photoSize,
    backgroundColor: '#e0e0e0',
  },
  photoName: {
    padding: 8,
    fontSize: 10,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  modalCloseText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '300',
  },
  fullImage: {
    width: '100%',
    height: '70%',
  },
  modalActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 20,
  },
  modalPhotoName: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
