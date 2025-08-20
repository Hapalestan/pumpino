import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { useScanner } from '../context/ScannerContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';

interface CheckScannerViewProps {
  onClose: () => void;
}

const CheckScannerView: React.FC<CheckScannerViewProps> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { setScannedData } = useScanner();

  const startCamera = useCallback(async () => {
    try {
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
  }, [startCamera, stream]);

  const handleCaptureAndScan = useCallback(async () => {
    if (!videoRef.current) return;
    setIsProcessing(true);
    setError(null);

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        setError("خطا در پردازش تصویر.");
        setIsProcessing(false);
        return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64Data = dataUrl.split(',')[1];
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `You are an expert OCR system for Iranian bank checks (چک صیادی). Analyze the provided image and extract the following information. Respond ONLY with a valid JSON object in the format specified below. Do not add any extra text, explanation, or markdown formatting.\n\nThe شناسه صیاد (Sayad ID) is the unique check number.\nThe تاریخ سررسید (due date) should be in 'YYYY-MM-DD' format.\nThe مبلغ (amount) is the numerical value.\nThe نام بانک (bank name) is at the top of the check.\n\nIf you cannot confidently extract a piece of information, set its value to null.\n\nJSON Format:\n{\n  "amount": number | null,\n  "bankName": string | null,\n  "checkNumber": string | null,\n  "dueDate": "YYYY-MM-DD" | null\n}`;

        const imagePart = { inlineData: { mimeType: 'image/jpeg', data: base64Data } };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        const jsonString = response.text.trim().replace(/```json|```/g, '');
        const parsedData = JSON.parse(jsonString);

        setScannedData(parsedData);
        onClose();

    } catch (e) {
        console.error("Error scanning check:", e);
        setError("خطا در تحلیل اطلاعات چک. لطفاً با نور بهتر و زاویه صاف‌تر دوباره امتحان کنید.");
        setIsProcessing(false);
    }

  }, [onClose, setScannedData]);

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center animate-fade-in">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/30" />
      
      {/* Target Rectangle */}
      <div className="absolute w-[90%] h-[40%] max-w-2xl max-h-64 border-4 border-dashed border-white/70 rounded-lg" />
      
      <div className="absolute inset-0 flex flex-col justify-between p-6 z-10">
        <div className="flex justify-between items-start">
            <div className="bg-black/50 text-white p-3 rounded-lg">
                <p className="font-bold">اسکن چک صیادی</p>
                <p className="text-sm">چک را داخل کادر مشخص شده قرار دهید.</p>
            </div>
            <button onClick={onClose} className="p-3 bg-black/50 rounded-full text-white hover:bg-black/70"><CloseIcon className="w-6 h-6" /></button>
        </div>

        <div className="flex flex-col items-center">
          <button
            onClick={handleCaptureAndScan}
            disabled={isProcessing || !!error}
            className="w-20 h-20 bg-white rounded-full border-4 border-white/50 ring-4 ring-blue-500 hover:scale-105 transition-transform disabled:opacity-50"
            aria-label="اسکن چک"
          />
        </div>
      </div>
      
      {/* Error/Processing Overlay */}
      {(error || isProcessing) && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-6 text-center z-20">
            {isProcessing && <>
                <div className="w-16 h-16 border-4 border-white border-t-blue-500 rounded-full animate-spin"></div>
                <p className="text-white text-lg font-semibold mt-4">در حال پردازش و استخراج اطلاعات...</p>
            </>}
            {error && !isProcessing && <div className="bg-red-100 text-red-800 p-4 rounded-lg shadow-lg">
                <p className="font-bold">خطا</p>
                <p className="my-2">{error}</p>
                <button onClick={() => setError(null)} className="mt-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">متوجه شدم</button>
            </div>}
        </div>
      )}
    </div>
  );
};

export default CheckScannerView;