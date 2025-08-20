import React, { useState, useRef, useEffect, useCallback } from 'react';
import CloseIcon from './icons/CloseIcon.tsx';
import CameraIcon from './icons/CameraIcon.tsx';

interface CameraSearchViewProps {
  onClose: () => void;
  onSearch: (base64ImageData: string) => Promise<void>;
}

const CameraSearchView: React.FC<CameraSearchViewProps> = ({ onClose, onSearch }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      // Prioritize environment camera
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("امکان دسترسی به دوربین وجود ندارد. لطفاً دسترسی لازم را به برنامه بدهید.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsProcessing(true);
    setError(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const base64Data = dataUrl.split(',')[1];
      
      await onSearch(base64Data);
    } else {
      setError("خطا در پردازش تصویر.");
    }
    
    // If the search fails and the component is still mounted, reset processing state
    setIsProcessing(false);
  }, [onSearch]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center animate-fade-in">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Overlay and UI */}
      <div className="absolute inset-0 bg-black bg-opacity-20 flex flex-col justify-between p-6">
        {/* Header */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="p-3 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
            aria-label="بستن"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Instructions and Capture Button */}
        <div className="flex flex-col items-center">
          <p className="text-white bg-black/50 px-4 py-2 rounded-full mb-6 text-center">
            قطعه مورد نظر را در کادر قرار دهید و عکس بگیرید
          </p>
          <button
            onClick={handleCapture}
            disabled={isProcessing || !!error}
            className="w-20 h-20 bg-white rounded-full border-4 border-white/50 flex items-center justify-center ring-4 ring-blue-500 hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="گرفتن عکس"
          >
            <CameraIcon className="w-8 h-8 text-blue-600" />
          </button>
        </div>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-6">
            <div className="bg-red-100 text-red-800 p-4 rounded-lg shadow-lg text-center max-w-sm">
                <p className="font-bold">خطا</p>
                <p className="my-2">{error}</p>
                 <button onClick={startCamera} className="mt-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">تلاش مجدد</button>
            </div>
        </div>
      )}

      {/* Processing Loader */}
      {isProcessing && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-white text-lg font-semibold">در حال پردازش و شناسایی قطعه...</p>
        </div>
      )}
    </div>
  );
};

export default CameraSearchView;
