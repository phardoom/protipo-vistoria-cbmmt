import React, { useState, useRef } from 'react';
import { Camera, MapPin, X, Download, RotateCcw } from 'lucide-react';

interface PhotoEvidenceProps {
  onPhotoCapture: (photoData: {
    image: string;
    location: { lat: number; lng: number };
    timestamp: string;
    description?: string;
  }) => void;
  onClose: () => void;
}

export const PhotoEvidence: React.FC<PhotoEvidenceProps> = ({
  onPhotoCapture,
  onClose
}) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalização não suportada'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  const startCamera = async () => {
    try {
      setError(null);
      setIsCapturing(true);

      // Obter localização atual
      const currentLocation = await getCurrentLocation();
      setLocation(currentLocation);

      // Obter acesso à câmera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Câmera traseira por padrão
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Erro ao acessar câmera:', err);
      setError('Erro ao acessar a câmera. Verifique as permissões.');
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !location) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Configurar canvas com as dimensões do vídeo
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Desenhar o frame atual do vídeo
    ctx.drawImage(video, 0, 0);

    // Adicionar sobreposição com informações de localização
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, canvas.height - 120, 300, 110);

    // Texto branco para contraste
    ctx.fillStyle = 'white';
    ctx.font = '14px Arial';
    ctx.fillText('📍 Localização GPS:', 20, canvas.height - 100);
    ctx.fillText(`Lat: ${location.lat.toFixed(6)}`, 20, canvas.height - 80);
    ctx.fillText(`Lng: ${location.lng.toFixed(6)}`, 20, canvas.height - 60);
    
    // Data e hora
    const now = new Date();
    ctx.fillText(`📅 ${now.toLocaleString('pt-BR')}`, 20, canvas.height - 40);
    
    // Descrição se fornecida
    if (description.trim()) {
      ctx.fillText(`📝 ${description.trim()}`, 20, canvas.height - 20);
    }

    // Converter para base64
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedPhoto(imageData);
  };

  const confirmPhoto = () => {
    if (!capturedPhoto || !location) return;

    onPhotoCapture({
      image: capturedPhoto,
      location,
      timestamp: new Date().toISOString(),
      description: description.trim() || undefined
    });

    // Limpar estado
    setCapturedPhoto(null);
    setDescription('');
    setLocation(null);
    setIsCapturing(false);
    
    // Parar câmera
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
  };

  const cancelCapture = () => {
    setCapturedPhoto(null);
    setDescription('');
    setLocation(null);
    setIsCapturing(false);
    
    // Parar câmera
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Evidência Fotográfica
            </h3>
            <button
              onClick={cancelCapture}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {!isCapturing && !capturedPhoto && (
            <div className="text-center py-8">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                Capturar Evidência Fotográfica
              </h4>
              <p className="text-gray-600 mb-6">
                A foto será capturada com localização GPS sobreposta para comprovar a evidência.
              </p>
              <button
                onClick={startCamera}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
              >
                <Camera className="w-5 h-5" />
                <span>Iniciar Captura</span>
              </button>
            </div>
          )}

          {isCapturing && !capturedPhoto && (
            <div className="space-y-4">
              <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-64 object-cover"
                />
                <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  GPS: {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Obtendo...'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição (opcional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva o que está sendo fotografado..."
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={capturePhoto}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capturar Foto</span>
                </button>
                <button
                  onClick={cancelCapture}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {capturedPhoto && (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={capturedPhoto}
                  alt="Foto capturada"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  GPS Registrado
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-2">Informações da Evidência:</h5>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>📍 <strong>Localização:</strong> {location?.lat.toFixed(6)}, {location?.lng.toFixed(6)}</div>
                  <div>📅 <strong>Data/Hora:</strong> {new Date().toLocaleString('pt-BR')}</div>
                  {description.trim() && (
                    <div>📝 <strong>Descrição:</strong> {description}</div>
                  )}
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={confirmPhoto}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Confirmar Evidência</span>
                </button>
                <button
                  onClick={retakePhoto}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Refazer</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Canvas oculto para processamento */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};
