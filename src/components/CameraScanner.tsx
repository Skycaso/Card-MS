import React, { useRef, useState, useEffect } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, Sparkles, Upload, Zap, AlertCircle, Layers, Check } from 'lucide-react';
import { OCRScanResult } from '../types';
import { SAMPLE_CARD_PRESETS } from '../lib/sampleData';

interface CameraScannerProps {
  onScanComplete: (result: OCRScanResult, cardImageUrl: string) => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onScanComplete }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Initialize camera
  const startCamera = async () => {
    setErrorMsg(null);
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setErrorMsg('無法開啟相機，請確認已授予相機使用權限，或直接選擇照片上傳。');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const switchCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [facingMode]);

  // Capture image from video canvas
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setPreviewImage(dataUrl);
      stopCamera();
      processCardOCR(dataUrl);
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setPreviewImage(dataUrl);
        stopCamera();
        processCardOCR(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Process AI OCR with Express server endpoint
  const processCardOCR = async (imageDataUrl: string) => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/scan-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageDataUrl,
          mimeType: 'image/jpeg',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'AI 名片辨識失敗');
      }

      onScanComplete(data.data as OCRScanResult, imageDataUrl);
    } catch (err: any) {
      console.error('Scan OCR error:', err);
      setErrorMsg(err.message || '辨識過程中發生錯誤，請重新試一次。');
    } finally {
      setIsProcessing(false);
    }
  };

  // Trigger sample preset
  const handleSelectPreset = (preset: (typeof SAMPLE_CARD_PRESETS)[0]) => {
    setPreviewImage(preset.imageUrl);
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onScanComplete(preset.data, preset.imageUrl);
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl text-slate-100">
      {/* Title */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini AI 高精準度名片 OCR 辨識</span>
        </div>
        <h2 className="text-2xl font-extrabold text-white">拍攝紙本名片自動掃描</h2>
        <p className="text-sm text-slate-400 mt-1">
          對準紙本名片拍攝或上傳相片，系統將自動解析姓名、公司、電話、Email 等資訊
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl flex items-center space-x-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Scanner Container */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-dashed border-slate-800 min-h-[340px] flex items-center justify-center p-4">
        {isProcessing ? (
          /* Processing State */
          <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
              <div className="absolute inset-3 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin" />
              <Sparkles className="w-8 h-8 text-blue-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Gemini AI 正在解析名片內容...</h3>
              <p className="text-xs text-slate-400 mt-1">正在分析姓名、公司、職稱與通訊方式</p>
            </div>
            {previewImage && (
              <img
                src={previewImage}
                alt="Scanned card preview"
                className="w-48 h-28 object-cover rounded-lg border border-slate-700 shadow-lg mt-2 opacity-80"
              />
            )}
          </div>
        ) : cameraActive ? (
          /* Live Camera Feed */
          <div className="relative w-full h-[380px] sm:h-[450px] bg-black flex items-center justify-center rounded-xl overflow-hidden">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />

            {/* Scanning viewfinder frame */}
            <div className="absolute inset-0 border-2 border-emerald-400/40 m-6 sm:m-12 rounded-xl pointer-events-none flex flex-col justify-between p-4 shadow-2xl">
              <div className="flex justify-between">
                <div className="w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl" />
                <div className="w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr" />
              </div>
              <p className="text-center text-xs font-semibold text-emerald-300 bg-slate-900/80 px-3 py-1 rounded-full self-center">
                請將名片水平放置於此框內
              </p>
              <div className="flex justify-between">
                <div className="w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl" />
                <div className="w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br" />
              </div>
            </div>

            {/* Camera Controls Overlay */}
            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center space-x-6 px-4">
              <button
                onClick={switchCamera}
                title="切換前後鏡頭"
                className="p-3 bg-slate-900/80 hover:bg-slate-800 text-slate-200 rounded-full border border-slate-700 backdrop-blur-md transition"
              >
                <RefreshCw className="w-5 h-5" />
              </button>

              <button
                onClick={capturePhoto}
                className="p-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full shadow-lg shadow-emerald-500/30 transition transform hover:scale-105 active:scale-95"
              >
                <Camera className="w-8 h-8" />
              </button>

              <button
                onClick={stopCamera}
                className="p-3 bg-slate-900/80 hover:bg-slate-800 text-slate-300 rounded-full border border-slate-700 text-xs px-4"
              >
                關閉相機
              </button>
            </div>
          </div>
        ) : (
          /* Default Action Area */
          <div className="flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="w-20 h-20 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner">
              <Camera className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">開啟相機拍照或選擇名片圖檔</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                支援格式 JPG、PNG、WEBP。亦可選擇下方提供之範例名片體驗快掃！
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={startCamera}
                className="flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm shadow-md shadow-emerald-600/20 transition cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>開啟相機拍攝</span>
              </button>

              <label className="flex items-center space-x-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-sm border border-slate-700 cursor-pointer transition">
                <Upload className="w-5 h-5 text-blue-400" />
                <span>選擇照片檔案</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Preset Demo Business Cards */}
      <div className="mt-8 pt-6 border-t border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h4 className="text-sm font-bold text-slate-200">快速測試（選擇範例名片）：</h4>
          </div>
          <span className="text-xs text-slate-400">點擊即可立即帶入並辨識</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SAMPLE_CARD_PRESETS.map((preset, i) => (
            <div
              key={i}
              onClick={() => handleSelectPreset(preset)}
              className="flex items-center space-x-3 p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/50 rounded-xl cursor-pointer transition group"
            >
              <img
                src={preset.imageUrl}
                alt={preset.name}
                className="w-16 h-12 object-cover rounded-md border border-slate-700 group-hover:scale-105 transition"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate group-hover:text-blue-300">
                  {preset.name}
                </p>
                <p className="text-xs text-slate-400 truncate">{preset.data.company}</p>
              </div>
              <div className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded text-xs font-semibold flex items-center space-x-1">
                <span>測試辨識</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
