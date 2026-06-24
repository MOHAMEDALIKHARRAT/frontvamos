import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Camera, X, Check, RotateCw, User } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import './Suivie.css';



export default function Suivie() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const { id } = useParams(); // Récupérer l'ID depuis l'URL
  const navigate = useNavigate();

  const [adherentInfo, setAdherentInfo] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [selectedImages, setSelectedImages] = useState({
    image1: '',
    image2: '',
    image3: ''
  });
  const [imageStatus, setImageStatus] = useState({
    image1: { uploaded: false, loading: false },
    image2: { uploaded: false, loading: false },
    image3: { uploaded: false, loading: false }
  });
  const isAutorised = localStorage.getItem('userRole') === 'admin' || localStorage.getItem('userRole') === 'coach' || localStorage.getItem('userRole') === 'recepcioniste';

  // États pour la caméra
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRefs = useRef({});
  const [stream, setStream] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [selectedImageField, setSelectedImageField] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Charger les informations de l'adhérent et ses images existantes
  useEffect(() => {
    if (id) {
      fetchAdherentData();
    } else {
      showMessage('Aucun adhérent sélectionné', 'error');
      navigate('/adherents'); // Rediriger vers la liste des adhérents
    }
  }, [id]);

  // Fonction pour charger les données de l'adhérent
  const fetchAdherentData = async () => {
    try {
      setIsLoading(true);

      // Récupérer les informations de l'adhérent
      const response = await axios.get(`${API_BASE_URL}/adherents/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const adherentData = response.data;

      setAdherentInfo({
        id: adherentData.id,
        nom: adherentData.nom,
        prenom: adherentData.prenom,
        email: adherentData.email,
        phone: adherentData.phone
      });

      // Charger les images existantes
      setSelectedImages({
        image1: adherentData.image1 || '',
        image2: adherentData.image2 || '',
        image3: adherentData.image3 || ''
      });

      // Mettre à jour le statut des images
      setImageStatus({
        image1: { uploaded: !!adherentData.image1, loading: false },
        image2: { uploaded: !!adherentData.image2, loading: false },
        image3: { uploaded: !!adherentData.image3, loading: false }
      });

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      showMessage('Erreur lors du chargement des données de l\'adhérent', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour afficher des messages
  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  // Fonction pour réinitialiser toutes les images
  const resetAllImages = () => {
    setSelectedImages({
      image1: '',
      image2: '',
      image3: ''
    });
    setImageStatus({
      image1: { uploaded: false, loading: false },
      image2: { uploaded: false, loading: false },
      image3: { uploaded: false, loading: false }
    });
    showMessage('Toutes les images ont été réinitialisées', 'success');
  };

  // Fonctions pour la caméra
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Utiliser la caméra arrière
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      setStream(mediaStream);
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // Attendre que la vidéo soit prête
        await new Promise(resolve => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              resolve();
            };
          }
        });
      }
    } catch (err) {
      console.error('Erreur caméra:', err);
      setCameraError('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
      showMessage('Impossible d\'accéder à la caméra', 'error');
    }
  }, []);

  const takePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current && selectedImageField) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      // Définir la taille du canvas selon la vidéo
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Dessiner l'image de la vidéo sur le canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convertir en JPEG avec une bonne qualité
      const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);

      // Mettre à jour l'image sélectionnée
      setSelectedImages(prev => ({
        ...prev,
        [selectedImageField]: photoDataUrl
      }));

      // Marquer comme non uploadé
      setImageStatus(prev => ({
        ...prev,
        [selectedImageField]: { ...prev[selectedImageField], uploaded: false }
      }));

      // Fermer la caméra
      stopCamera();
      setShowCameraModal(false);

      const photoNumber = selectedImageField.replace('image', '');
      showMessage(`Photo ${photoNumber} prise avec succès`, 'success');
    }
  }, [selectedImageField]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      setStream(null);
      setIsCameraActive(false);
    }
  }, [stream]);

  const openCamera = (field) => {
    setSelectedImageField(field);
    setShowCameraModal(true);
    // Démarrer la caméra après un léger délai pour que le modal soit visible
    setTimeout(() => {
      startCamera();
    }, 100);
  };

  const closeCamera = () => {
    stopCamera();
    setShowCameraModal(false);
    setCameraError(null);
    setSelectedImageField(null);
  };

  // Fonction pour compresser l'image
  const compressImage = (base64String, maxWidth = 1024, quality = 0.7) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = base64String;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Redimensionner si trop large
        if (width > maxWidth) {
          const ratio = maxWidth / width;
          height = Math.floor(height * ratio);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convertir en JPEG avec qualité réduite
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };

      img.onerror = () => {
        reject(new Error('Erreur de chargement de l\'image'));
      };
    });
  };

  // Gérer la sélection d'un fichier depuis l'appareil
  const handleFileSelect = (field, file) => {
    if (!file) {
      showMessage("Aucun fichier sélectionné", 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      setSelectedImages(prev => ({ ...prev, [field]: result }));
      setImageStatus(prev => ({ ...prev, [field]: { uploaded: false, loading: false } }));
      showMessage(`Image sélectionnée pour ${field.replace('image', 'Photo ')}`, 'success');
    };
    reader.onerror = () => {
      showMessage('Erreur lors de la lecture du fichier', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Fonction pour uploader une image spécifique
  const uploadImage = async (field) => {
    const imageData = selectedImages[field];
    if (!imageData) {
      showMessage(`Veuillez prendre une photo pour ${field}`, 'error');
      return;
    }

    try {
      // Mettre à jour le statut de chargement
      setImageStatus(prev => ({
        ...prev,
        [field]: { ...prev[field], loading: true }
      }));

      // Compresser l'image si elle est en base64
      let imageToUpload = imageData;
      if (imageData.startsWith('data:image')) {
        try {
          imageToUpload = await compressImage(imageData, 1024, 0.75);
        } catch (compressError) {
          console.warn('Échec de la compression, utilisation de l\'image originale');
          imageToUpload = imageData;
        }
      }

      // Envoyer l'image au backend
      const endpoint = `${API_BASE_URL}/adherents/${id}/${field}`;
      const response = await axios.patch(endpoint, { image: imageToUpload }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        setImageStatus(prev => ({
          ...prev,
          [field]: { uploaded: true, loading: false }
        }));

        const photoNumber = field.replace('image', '');
        showMessage(`Photo ${photoNumber} uploadée avec succès !`, 'success');
      }
    } catch (error) {
      console.error(`Erreur lors de l'upload de ${field}:`, error);

      let errorMessage = `Erreur lors de l'upload de ${field}`;
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 413) {
        errorMessage = 'L\'image est trop volumineuse';
      }

      showMessage(errorMessage, 'error');

      setImageStatus(prev => ({
        ...prev,
        [field]: { ...prev[field], loading: false }
      }));
    }
  };

  // Fonction pour uploader toutes les images
  const uploadAllImages = async () => {
    const imagesToUpload = [];
    if (selectedImages.image1) imagesToUpload.push('image1');
    if (selectedImages.image2) imagesToUpload.push('image2');
    if (selectedImages.image3) imagesToUpload.push('image3');

    if (imagesToUpload.length === 0) {
      showMessage('Aucune image à uploader', 'error');
      return;
    }

    try {
      showMessage('Upload en cours...', 'success');

      for (const field of imagesToUpload) {
        await uploadImage(field);
        // Petit délai entre chaque upload
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      showMessage('Toutes les photos ont été uploadées avec succès !', 'success');
    } catch (error) {
      console.error('Erreur lors de l\'upload multiple:', error);
    }
  };

  // Fonction pour réinitialiser une image
  const resetImage = async (field) => {
    try {
      // Supprimer l'image du backend
      const response = await axios.delete(`${API_BASE_URL}/adherents/${id}/images/${field}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        // Mettre à jour l'état local
        setSelectedImages(prev => ({
          ...prev,
          [field]: ''
        }));
        setImageStatus(prev => ({
          ...prev,
          [field]: { uploaded: false, loading: false }
        }));

        const photoNumber = field.replace('image', '');
        showMessage(`Photo ${photoNumber} supprimée avec succès`, 'success');
      }
    } catch (error) {
      console.error(`Erreur lors de la suppression de ${field}:`, error);
      showMessage(`Erreur lors de la suppression de ${field}`, 'error');
    }
  };

  // Fonction pour voir une image en grand
  const viewImage = (imageUrl) => {
    if (imageUrl) {
      window.open(imageUrl, '_blank');
    }
  };

  // Rendu d'une carte photo individuelle
  const renderPhotoCard = (field, title) => {
    const imageUrl = selectedImages[field];
    const status = imageStatus[field];

    return (
      <div className="photo-card">
        <h3>{title}</h3>
        <div className="photo-preview-container">
          {imageUrl ? (
            <>
              <img
                src={imageUrl}
                alt={title}
                className="photo-preview"
                onClick={() => viewImage(imageUrl)}
                style={{ cursor: 'pointer' }}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=Image+Erreur';
                }}
              />
              {status.uploaded && (
                <div className="upload-badge success">
                  <Check className="badge-icon" />
                  Sauvegardée
                </div>
              )}
              {status.loading && (
                <div className="upload-badge loading">
                  Chargement...
                </div>
              )}
            </>
          ) : (
            <div className="photo-placeholder">
              <Camera className="placeholder-icon" />
              <span>{title}</span>
            </div>
          )}
        </div>
        {isAutorised && (
          <div className="photo-controls">
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              ref={(el) => { fileInputRefs.current[field] = el; }}
              onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) handleFileSelect(field, f);
                e.target.value = null;
              }}
            />

            <Button
              onClick={() => fileInputRefs.current[field]?.click()}
              variant="outline"
              className="photo-button import-button"
              disabled={status.loading || isLoading}
            >
              Importer
            </Button>

            <Button
              onClick={() => openCamera(field)}
              variant="outline"
              className="photo-button camera-button"
              disabled={status.loading || isLoading}
            >
              <Camera className="button-icon" />
              {imageUrl ? 'Reprendre' : 'Prendre'}
            </Button>

            {imageUrl && (
              <>
                <Button
                  onClick={() => uploadImage(field)}
                  disabled={status.loading || status.uploaded || isLoading}
                  className="photo-button upload-button"
                >
                  {status.loading ? 'En cours...' : status.uploaded ? 'Sauvegardée' : 'Sauvegarder'}
                </Button>
                <Button
                  onClick={() => resetImage(field)}
                  variant="ghost"
                  className="photo-button reset-button"
                  disabled={status.loading || isLoading}
                >
                  <RotateCw className="button-icon" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  if (!id) {
    return (
      <div className="suivie-container">
        <div className="no-adherent-selected">
          <h2>Aucun adhérent sélectionné</h2>
          <p>Veuillez sélectionner un adhérent pour accéder à cette page.</p>
          <Button onClick={() => navigate('/adherents')}>
            Retour à la liste des adhérents
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading && !adherentInfo) {
    return (
      <div className="suivie-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="suivie-container">
      <h1 className="suivie-title">
        <Camera className="suivie-icon" />
        Suivi Photos
      </h1>

      {/* Message d'information */}
      {message && (
        <div className={`message ${messageType === 'error' ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      {/* Informations de l'adhérent */}
      <div className="adherent-info-card">
        <div className="adherent-info-header">
          <User className="info-icon" />
          <div>
            <h2>{adherentInfo?.prenom} {adherentInfo?.nom}</h2>
            <div className="adherent-details">
              {adherentInfo?.email && <p><strong>Email :</strong> {adherentInfo.email}</p>}
              {adherentInfo?.phone && <p><strong>Téléphone :</strong> {adherentInfo.phone}</p>}
            </div>
          </div>
        </div>
        <div className="adherent-actions">
          <Button
            onClick={() => navigate(`/adherents/${id}`)}
            variant="outline"
            className="profile-button"
          >
            Voir le profil complet
          </Button>
          <Button
            onClick={fetchAdherentData}
            variant="ghost"
            className="refresh-button"
            disabled={isLoading}
          >
            <RotateCw className="button-icon" />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Grille des photos */}
      <div className="photos-grid">
        {renderPhotoCard('image1', 'Photo 1')}
        {renderPhotoCard('image2', 'Photo 2')}
        {renderPhotoCard('image3', 'Photo 3')}
      </div>

      {/* Boutons d'action globaux */}
      {isAutorised && (
        <>
          <div className="global-actions">
            <Button
              onClick={uploadAllImages}
              disabled={(!selectedImages.image1 && !selectedImages.image2 && !selectedImages.image3) || isLoading}
              className="upload-all-button"
            >
              Sauvegarder toutes les photos
            </Button>
            <Button
              onClick={resetAllImages}
              variant="outline"
              className="reset-all-button"
              disabled={isLoading}
            >
              <RotateCw className="button-icon" />
              Tout réinitialiser
            </Button>
            <Button
              onClick={() => navigate('/adherents')}
              variant="ghost"
              className="back-button"
            >
              Retour à la liste
            </Button>
          </div>


          {/* Instructions */}
          <div className="instructions">
            <h3>Instructions :</h3>
            <ul>
              <li>Cliquez sur "Prendre" pour ouvrir la caméra</li>
              <li>Cliquez sur "Sauvegarder" pour enregistrer la photo</li>
              <li>Cliquez sur la photo pour la voir en grand</li>
              <li>Cliquez sur l'icône ↻ pour supprimer une photo</li>
            </ul>
          </div>
        </>
      )}

      {/* Modal de la caméra */}
      {showCameraModal && (
        <div className="camera-modal">
          <div className="camera-modal-content">
            <div className="camera-modal-header">
              <h3>Prendre {selectedImageField?.replace('image', 'Photo ')}</h3>
              <Button
                onClick={closeCamera}
                variant="ghost"
                size="sm"
                className="close-button"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="camera-preview">
              {cameraError ? (
                <div className="camera-error">
                  <p>{cameraError}</p>
                  <Button onClick={startCamera} className="retry-button">
                    Réessayer
                  </Button>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="camera-video"
                />
              )}

              <canvas
                ref={canvasRef}
                style={{ display: 'none' }}
              />
            </div>

            {!cameraError && isCameraActive && (
              <div className="camera-controls">
                <Button
                  onClick={takePhoto}
                  className="take-photo-btn"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Prendre la photo
                </Button>
                <Button
                  onClick={closeCamera}
                  variant="outline"
                  className="cancel-photo-btn"
                >
                  Annuler
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}