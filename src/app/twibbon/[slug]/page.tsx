'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { use } from 'react';
import Link from 'next/link';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import './twibbon.css';
import { onCampaignBySlugChange, type TwibbonCampaign } from '@/services/twibbon-service';
import { onAuthStateChanged, User } from 'firebase/auth';
import { sedasaAuth } from '@/lib/firebase';

interface TwibbonPageProps {
  params: Promise<{ slug: string }>;
}

export default function TwibbonPage({ params }: TwibbonPageProps) {
  const { slug } = use(params);
  
  const [campaign, setCampaign] = useState<TwibbonCampaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState<HTMLImageElement | null>(null);
  const [pendingImageSrc, setPendingImageSrc] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Check auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(sedasaAuth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch campaign data from Firebase using real-time listener
  useEffect(() => {
    setIsLoading(true);
    
    // Set up real-time listener for campaign by slug
    const unsubscribe = onCampaignBySlugChange(slug, (data) => {
      if (data) {
        setCampaign(data);
        setError(null);
        // Pre-load frame image
        if (data.frameData) {
          const img = new Image();
          img.onload = () => setFrameLoaded(img);
          img.onerror = () => console.error('Failed to load frame image');
          img.src = data.frameData;
        }
      } else {
        setCampaign(null);
        setError('Kampanye tidak ditemukan');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [slug]);

  // Cleanup cropper on unmount
  useEffect(() => {
    return () => {
      if (cropperRef.current) {
        cropperRef.current.destroy();
        cropperRef.current = null;
      }
    };
  }, []);

  // Initialize Cropper
  const initCropper = useCallback((imageSrc: string) => {
    if (!imageRef.current || !campaign) return;

    // Destroy existing cropper
    if (cropperRef.current) {
      cropperRef.current.destroy();
      cropperRef.current = null;
    }

    const img = imageRef.current;
    img.src = imageSrc;
    
    img.onload = () => {
      cropperRef.current = new Cropper(img, {
        dragMode: 'move',
        aspectRatio: 1,
        autoCropArea: 0.8, // Initial crop area 80% of image
        restore: false,
        guides: false,
        center: false,
        highlight: false,
        cropBoxMovable: false,
        cropBoxResizable: false,
        toggleDragModeOnDblclick: false,
        viewMode: 0, // No restrictions - image can move freely
        background: false,
        modal: true, // Show dark overlay outside crop area
        ready() {
          const cropper = cropperRef.current;
          if (!cropper) return;

          // Get container data
          const containerData = cropper.getContainerData();
          
          // Fixed crop box size - 500x500 or fit container
          const cropSize = Math.min(containerData.width, containerData.height, 500);
          
          // Center the crop box
          cropper.setCropBoxData({
            left: (containerData.width - cropSize) / 2,
            top: (containerData.height - cropSize) / 2,
            width: cropSize,
            height: cropSize,
          });

          // Apply frame as overlay on crop-box
          const cropBox = document.querySelector('.cropper-crop-box');
          if (cropBox && campaign?.frameData) {
            // Remove any existing overlay
            const existing = cropBox.querySelector('.frame-overlay');
            if (existing) existing.remove();

            // Create frame overlay element
            const frameOverlay = document.createElement('div');
            frameOverlay.className = 'frame-overlay';
            frameOverlay.style.cssText = `
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background-image: url('${campaign.frameData}');
              background-size: 100% 100%;
              background-repeat: no-repeat;
              pointer-events: none;
              z-index: 100;
            `;
            cropBox.appendChild(frameOverlay);
          }
        },
      });
    };
  }, [campaign]);

  // Initialize cropper when image ref is ready and there's a pending image
  useEffect(() => {
    if (hasImage && pendingImageSrc && imageRef.current && campaign) {
      // Small delay to ensure DOM is fully rendered
      const timeoutId = setTimeout(() => {
        if (imageRef.current) {
          initCropper(pendingImageSrc);
          setPendingImageSrc(null); // Clear pending state
        }
      }, 50);
      return () => clearTimeout(timeoutId);
    }
  }, [hasImage, pendingImageSrc, campaign, initCropper]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
      alert('Format file harus PNG atau JPG!');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setResultImage(null);
      setHasImage(true);
      setPendingImageSrc(reader.result as string); // Store pending image, useEffect will handle init
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = () => {
    if (!cropperRef.current || !campaign) return;

    setIsProcessing(true);

    try {
      // Get cropped canvas from Cropper.js
      const croppedCanvas = cropperRef.current.getCroppedCanvas({
        width: 1080,
        height: 1080,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
      });

      // Create final canvas
      const canvas = canvasRef.current;
      if (!canvas) {
        setIsProcessing(false);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      canvas.width = 1080;
      canvas.height = 1080;

      // Step 1: Draw cropped user image
      ctx.drawImage(croppedCanvas, 0, 0, 1080, 1080);

      // Step 2: Draw frame overlay on top
      if (frameLoaded) {
        // Frame is already pre-loaded
        ctx.drawImage(frameLoaded, 0, 0, 1080, 1080);
        const result = canvas.toDataURL('image/png');
        setResultImage(result);
        setIsProcessing(false);
      } else if (campaign.frameData) {
        // Fallback: load frame now
        const frameImg = new Image();
        frameImg.onload = () => {
          ctx.drawImage(frameImg, 0, 0, 1080, 1080);
          const result = canvas.toDataURL('image/png');
          setResultImage(result);
          setIsProcessing(false);
        };
        frameImg.onerror = () => {
          // If frame fails, still output the cropped image
          const result = canvas.toDataURL('image/png');
          setResultImage(result);
          setIsProcessing(false);
        };
        frameImg.src = campaign.frameData;
      } else {
        // No frame
        const result = canvas.toDataURL('image/png');
        setResultImage(result);
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Error processing:', err);
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;

    const link = document.createElement('a');
    link.download = `twibbon-${slug}-${Date.now()}.png`;
    link.href = resultImage;
    link.click();
  };

  const handleReset = () => {
    setResultImage(null);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link berhasil disalin!');
    } catch {
      alert('Gagal menyalin link');
    }
  };

  // Loading state
  if (isLoading || isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <div className="text-center">
          <div className="spinner"></div>
          <p className="text-gray-500 mt-4">Memuat kampanye...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <div className="text-center">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-gray-500 text-lg mb-4">{error || 'Kampanye tidak ditemukan'}</p>
          <Link href="/twibbon" className="text-[#00509D] hover:underline font-medium">
            ← Kembali ke daftar twibbon
          </Link>
        </div>
      </div>
    );
  }

  // Inactive campaign fallback page for non-logged-in users
  if (!campaign.isActive && !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#00509D] to-[#003d7a] text-white px-4">
        <div className="text-center max-w-md">
          <svg className="w-24 h-24 mx-auto mb-6 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          
          <h1 className="text-3xl font-bold mb-3">Event Telah Berakhir</h1>
          
          <p className="text-lg text-white/80 mb-8">
            Kampanye twibbon ini tidak lagi tersedia. Silakan hubungi panitia untuk informasi lebih lanjut.
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-8 border border-white/20">
            <p className="text-white/90 text-sm">
              📧 Hubungi panitia untuk akses lebih lanjut atau informasi mengenai event mendatang.
            </p>
          </div>

          <div className="space-y-3">
            <Link
              href="/twibbon"
              className="block w-full px-6 py-3 bg-[#FDC500] text-[#00509D] font-semibold rounded-lg hover:bg-[#e6b200] transition-colors"
            >
              Lihat Kampanye Lain
            </Link>
            <Link
              href="/"
              className="block w-full px-6 py-3 text-white border-2 border-white rounded-lg hover:bg-white/10 transition-colors"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <div className="text-center">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-gray-500 text-lg mb-4">{error || 'Kampanye tidak ditemukan'}</p>
          <Link href="/twibbon" className="text-[#00509D] hover:underline font-medium">
            ← Kembali ke daftar twibbon
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      {/* Processing Overlay */}
      {isProcessing && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="spinner"></div>
            <p className="text-gray-700 font-medium">Memproses gambar...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#00509D] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-[#1F2937]">Sedasa BBPJB</span>
          </Link>
          <Link href="/twibbon" className="text-[#00509D] hover:underline text-sm font-medium">
            Lihat Semua Twibbon
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-8">
        <div className="max-w-xl mx-auto px-4">
          {/* Hero Section */}
          <div className="twibbon-hero">
            <h1>{campaign.title}</h1>
            <p>{campaign.description}</p>
            
            {/* Share Button */}
            <button onClick={handleCopyLink} className="btn-share mt-4">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Bagikan Link
            </button>
          </div>

          {/* Main Card */}
          <div className="twibbon-card">
            {/* Preview Area */}
            <div className="twibbon-preview" ref={containerRef}>
              {/* Show result if available */}
              {resultImage ? (
                <div className="result-preview">
                  <img src={resultImage} alt="Hasil Twibbon" />
                </div>
              ) : !hasImage ? (
                // Empty state - show frame only
                <div className="frame-placeholder">
                  {campaign.frameData ? (
                    <img 
                      src={campaign.frameData} 
                      alt="Frame Preview"
                      loading="lazy"
                    />
                  ) : (
                    <div className="empty-state">
                      <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p>Upload foto untuk memulai</p>
                    </div>
                  )}
                </div>
              ) : (
                // Cropper area - hidden img element
                <div className="cropper-area">
                  <img 
                    ref={imageRef}
                    alt="Upload"
                  />
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="twibbon-controls">
              {resultImage ? (
                // Result mode - show download buttons
                <div className="result-buttons">
                  <button onClick={handleReset} className="btn-secondary">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
                    </svg>
                    Ulang
                  </button>
                  <button onClick={handleDownload} className="btn-download-main">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                </div>
              ) : (
                // Upload/Edit mode
                <>
                  <div className="upload-row">
                    <input
                      type="file"
                      id="twibbon-file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleFileChange}
                      className="custom-file-input"
                    />
                    <button 
                      onClick={handleProcess}
                      disabled={!hasImage}
                      className="btn-primary"
                    >
                      Proses
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  </div>
                  <p className="help-text">
                    {hasImage ? 'Geser foto untuk mengatur posisi, lalu klik Proses' : 'Upload JPG/PNG, maks 10MB'}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Hidden Canvas for processing */}
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {/* Footer Info */}
          <div className="twibbon-footer">
            <p>
              dibuat dengan <Link href="/">Sedasa BBPJB</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
