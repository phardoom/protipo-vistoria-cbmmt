import { useState, useCallback } from 'react';
import type { CameraCaptureOptions } from '../types';

export const useCamera = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capturePhoto = useCallback(async (options: CameraCaptureOptions = {}): Promise<string> => {
    return new Promise((resolve, reject) => {
      setIsLoading(true);
      setError(null);

      // Verificar se o navegador suporta getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const error = 'Câmera não é suportada por este navegador';
        setError(error);
        setIsLoading(false);
        reject(new Error(error));
        return;
      }

      // Solicitar acesso à câmera
      navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Câmera traseira
          width: options.maxWidth || 1280,
          height: options.maxHeight || 720,
        } 
      })
        .then((stream) => {
          // Criar elemento de vídeo temporário
          const video = document.createElement('video');
          video.srcObject = stream;
          video.play();

          // Aguardar o vídeo carregar
          video.addEventListener('loadedmetadata', () => {
            // Criar canvas para capturar a foto
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
              stream.getTracks().forEach(track => track.stop());
              const error = 'Erro ao criar contexto do canvas';
              setError(error);
              setIsLoading(false);
              reject(new Error(error));
              return;
            }

            // Definir dimensões do canvas
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Desenhar o frame atual no canvas
            context.drawImage(video, 0, 0);

            // Converter para base64
            const quality = options.quality || 0.8;
            const base64 = canvas.toDataURL('image/jpeg', quality);

            // Parar o stream
            stream.getTracks().forEach(track => track.stop());

            setIsLoading(false);
            resolve(base64);
          });

          video.addEventListener('error', () => {
            stream.getTracks().forEach(track => track.stop());
            const error = 'Erro ao carregar vídeo da câmera';
            setError(error);
            setIsLoading(false);
            reject(new Error(error));
          });
        })
        .catch((err) => {
          let errorMessage = 'Erro ao acessar câmera';
          
          if (err.name === 'NotAllowedError') {
            errorMessage = 'Permissão de câmera negada';
          } else if (err.name === 'NotFoundError') {
            errorMessage = 'Câmera não encontrada';
          } else if (err.name === 'NotReadableError') {
            errorMessage = 'Câmera está sendo usada por outro aplicativo';
          }
          
          setError(errorMessage);
          setIsLoading(false);
          reject(new Error(errorMessage));
        });
    });
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    capturePhoto,
    clearError,
  };
};
