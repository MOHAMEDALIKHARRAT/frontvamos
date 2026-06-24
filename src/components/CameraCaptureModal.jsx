import React, { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, X, RotateCw } from 'lucide-react';
import './CameraCaptureModal.css';

const CameraCaptureModal = ({ isOpen, onClose, onCapture }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [cameraError, setCameraError] = useState(null);
    const [isCameraActive, setIsCameraActive] = useState(false);

    const startCamera = useCallback(async () => {
        try {
            setCameraError(null);
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user', // Front camera by default for profile photos
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });

            streamRef.current = mediaStream;
            setStream(mediaStream);
            setIsCameraActive(true);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error('Erreur caméra:', err);
            setCameraError('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
            setStream(null);
            setIsCameraActive(false);
        }
    }, []);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            if (!context) return;

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Flip horizontally if using front camera (optional, but good for UX)
            // context.translate(canvas.width, 0);
            // context.scale(-1, 1);

            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);
            onCapture(photoDataUrl);
            handleClose();
        }
    };

    const handleClose = () => {
        stopCamera();
        onClose();
    };

    // Start camera when modal opens
    React.useEffect(() => {
        if (isOpen) {
            startCamera();
        }

        return () => {
            stopCamera();
        };
    }, [isOpen]); // Only run when isOpen changes

    if (!isOpen) return null;

    return (
        <div className="camera-modal-overlay">
            <div className="camera-modal-content">
                <div className="camera-modal-header">
                    <h3>Prendre une photo</h3>
                    <Button onClick={handleClose} variant="ghost" size="sm" className="close-button">
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                <div className="camera-preview-container">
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
                            muted
                        />
                    )}
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>

                {!cameraError && isCameraActive && (
                    <div className="camera-controls">
                        <Button onClick={handleCapture} className="take-photo-btn">
                            <Camera className="w-4 h-4 mr-2" />
                            Prendre la photo
                        </Button>
                        <Button onClick={handleClose} variant="outline">
                            Annuler
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CameraCaptureModal;
