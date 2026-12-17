import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X, Upload, Check, UserCheck } from 'lucide-react';
import { soundFX } from '../utils/sound';

interface CameraCaptureModalProps {
  isOpen: boolean;
  playerName: string;
  initialPhoto?: string;
  onConfirmPhoto: (photoDataUrl: string) => void;
  onSkipPhoto?: () => void;
  onClose: () => void;
}

const TARGET_SIZE = 260;

/**
 * Cắt vuông chính giữa và nén ảnh về 260x260 JPEG (~15KB) để mượt 60fps & vừa LocalStorage
 */
function cropSquareFromSource(
  source: HTMLVideoElement | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  mirrorHorizontal: boolean
): string {
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const side = Math.min(srcWidth, srcHeight);
  const sx = (srcWidth - side) / 2;
  const sy = (srcHeight - side) / 2;

  if (mirrorHorizontal) {
    ctx.translate(TARGET_SIZE, 0);
    ctx.scale(-1, 1);
  }

  ctx.drawImage(source, sx, sy, side, side, 0, 0, TARGET_SIZE, TARGET_SIZE);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  playerName,
  initialPhoto,
  onConfirmPhoto,
  onSkipPhoto,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPhoto || null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStreamReady, setIsStreamReady] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsStreamReady(false);
  }, []);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopStream();
      setCameraError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Trình duyệt đang mở qua mạng nội bộ HTTP nên chặn luồng video trực tiếp. Bấm nút bên dưới để mở ngay Camera điện thoại!'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: mode,
            width: { ideal: 640 },
            height: { ideal: 640 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setIsStreamReady(true);
        }
      } catch {
        setCameraError(
          'Không thể mở trực tiếp webcam (do quyền truy cập hoặc kết nối HTTP). Bạn có thể bấm nút bên dưới để chụp bằng Camera gốc hoặc chọn ảnh!'
        );
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }
    setPreviewUrl(initialPhoto || null);
    if (!initialPhoto) {
      startCamera(facingMode);
    }
    return () => {
      stopStream();
    };
  }, [isOpen, initialPhoto, facingMode, startCamera, stopStream]);

  if (!isOpen) return null;

  const handleSnapFromVideo = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    soundFX.playFlip();
    const dataUrl = cropSquareFromSource(
      video,
      video.videoWidth,
      video.videoHeight,
      facingMode === 'user'
    );
    if (dataUrl) {
      stopStream();
      setPreviewUrl(dataUrl);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const dataUrl = cropSquareFromSource(img, img.width, img.height, false);
        if (dataUrl) {
          soundFX.playFlip();
          stopStream();
          setPreviewUrl(dataUrl);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRetake = () => {
    setPreviewUrl(null);
    startCamera(facingMode);
  };

  const handleSwitchCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
  };

  const handleConfirm = () => {
    if (!previewUrl) return;
    soundFX.playComplete();
    onConfirmPhoto(previewUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-fuchsia-500/40 bg-[#130b24] p-5 shadow-[0_0_50px_rgba(217,70,239,0.3)]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
              Chân dung bàn nhậu
            </p>
            <h3 className="text-lg font-extrabold text-white truncate max-w-[240px]">
              📸 {playerName || 'Thành viên mới'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hidden Native Camera / File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Square Viewfinder / Photo Preview */}
        <div className="relative mx-auto mt-4 aspect-square w-full max-w-[270px] overflow-hidden rounded-[2rem] border-2 border-fuchsia-500/45 bg-[#1b1033] shadow-[0_0_30px_rgba(217,70,239,0.25)]">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={playerName}
              className="h-full w-full object-cover animate-card-deal"
            />
          ) : cameraError ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center">
              <Camera className="w-10 h-10 text-fuchsia-400 mb-2.5" />
              <p className="text-xs leading-relaxed text-white/75">{cameraError}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                Mở Camera / Chọn Ảnh
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`h-full w-full object-cover ${
                  facingMode === 'user' ? '-scale-x-100' : ''
                }`}
              />
              {/* Portrait guide ring */}
              <div className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-white/30" />

              {/* Switch Front/Rear Camera button */}
              <button
                type="button"
                onClick={handleSwitchCamera}
                title="Đổi camera trước / sau"
                className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/55 p-2.5 text-white hover:bg-black/75 active:scale-95 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Action Controls */}
        <div className="mt-5 space-y-2.5">
          {previewUrl ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleRetake}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.07] hover:bg-white/15 py-3 text-xs font-bold text-white transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-cyan-300" />
                Chụp lại
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-black text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-95 transition cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Dùng ảnh này
              </button>
            </div>
          ) : (
            <>
              {!cameraError && (
                <button
                  type="button"
                  disabled={!isStreamReady}
                  onClick={handleSnapFromVideo}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 py-3.5 text-sm font-black text-white shadow-[0_0_24px_rgba(236,72,153,0.45)] hover:brightness-110 active:scale-95 disabled:opacity-45 transition cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  CHỤP ẢNH NGAY
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/12 py-2.5 text-xs font-bold text-white/80 transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-fuchsia-300" />
                Chọn ảnh từ thư viện / Camera máy
              </button>
            </>
          )}

          {onSkipPhoto && (
            <button
              type="button"
              onClick={onSkipPhoto}
              className="flex w-full items-center justify-center gap-1 pt-1 text-[11px] font-semibold text-white/45 hover:text-white/75 transition cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Thêm nhanh không cần ảnh (dùng icon)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
