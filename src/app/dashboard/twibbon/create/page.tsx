'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Textarea } from '@/components/ui';
import { generateSlug, createCampaign, validateImageSize, getMaxImageSizeMB } from '@/services/twibbon-service';
import Compressor from 'compressorjs';

const MAX_SIZE_2MB = 2 * 1024 * 1024; // 2MB in bytes

export default function CreateTwibbonPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [frameData, setFrameData] = useState<string | null>(null);
  const [framePreview, setFramePreview] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [imageSizeKB, setImageSizeKB] = useState<number | null>(null);
  const [showCompressionModal, setShowCompressionModal] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      new Compressor(file, {
        quality: 0.6,
        maxWidth: 1080,
        maxHeight: 1080,
        mimeType: 'image/png',
        convertSize: Infinity,
        success(result) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result as string;
            resolve(base64);
          };
          reader.onerror = () => {
            reject(new Error('Gagal membaca file yang sudah dikompresi'));
          };
          reader.readAsDataURL(result);
        },
        error(err) {
          reject(err);
        },
      });
    });
  };

  const handleFrameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPendingFile(file);

      // First, check if file size exceeds 2MB before reading
      if (file.size > MAX_SIZE_2MB) {
        setError(null);
        setImageSizeKB(Math.round(file.size / 1024));
        setShowCompressionModal(true);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const { valid, sizeKB } = validateImageSize(base64);
        setImageSizeKB(sizeKB);

        if (!valid) {
          setError(`Ukuran gambar terlalu besar (${sizeKB}KB). Maksimal ${getMaxImageSizeMB()}MB`);
          setPendingFile(null);
          return;
        }

        // Image is OK, set it directly
        setError(null);
        setFrameData(base64);
        setFramePreview(base64);
        setPendingFile(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCompressImage = async () => {
    if (!pendingFile) return;

    try {
      setIsCompressing(true);
      setError(null);

      const compressedBase64 = await compressImage(pendingFile);
      const { valid, sizeKB } = validateImageSize(compressedBase64);
      setImageSizeKB(sizeKB);

      if (!valid) {
        setError(`Gambar yang dikompres masih terlalu besar (${sizeKB}KB). Silakan gunakan gambar lain.`);
        return;
      }

      setFrameData(compressedBase64);
      setFramePreview(compressedBase64);
      setShowCompressionModal(false);
      setPendingFile(null);
    } catch (err) {
      console.error('Compression error:', err);
      setError(err instanceof Error ? err.message : 'Gagal mengompres gambar');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleCancelCompression = () => {
    setShowCompressionModal(false);
    setPendingFile(null);
    setError(null);
    setImageSizeKB(null);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setSlug(generateSlug(title));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!frameData) {
      setError('Silakan upload frame twibbon');
      return;
    }
    
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    
    try {
      await createCampaign({
        title: formData.get('title') as string,
        description: formData.get('description') as string || '',
        slug: slug,
        frameData: frameData,
        createdBy: 'admin',
      });
      
      router.push('/dashboard/twibbon');
    } catch (err) {
      console.error('Error creating campaign:', err);
      setError(err instanceof Error ? err.message : 'Gagal membuat kampanye');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Compression Confirmation Modal */}
      {showCompressionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Kompres Gambar</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-2">
                Ukuran gambar Anda (<strong>{imageSizeKB}KB</strong>) lebih besar dari 2MB.
              </p>
              <p className="text-gray-600 mb-6">
                Apakah Anda ingin mengompres gambar untuk performa lebih baik?
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-blue-800">
                  <strong>Catatan:</strong> Kompresi akan mengurangi kualitas sedikit demi menjaga ukuran file tetap kecil.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancelCompression}
                  disabled={isCompressing}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Batalkan
                </button>
                <button
                  onClick={handleCompressImage}
                  disabled={isCompressing}
                  className="flex-1 px-4 py-2 bg-[#00509D] text-white rounded-lg hover:bg-[#003d7a] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCompressing ? 'Mengompres...' : 'Kompres'}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1F2937]">Buat Campaign Twibbon</h1>
        <p className="text-gray-500">Upload frame dan atur campaign twibbon baru</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informasi Campaign</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Frame Upload */}
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-2">
                Frame Twibbon (PNG dengan transparansi)
              </label>
              <div className="flex items-start space-x-6">
                <div className="w-48 h-48 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 relative">
                  {framePreview ? (
                    <>
                      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImNoZWNrZXIiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZTVlN2ViIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNlNWU3ZWIiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjY2hlY2tlcikiLz48L3N2Zz4=')]"></div>
                      <img
                        src={framePreview}
                        alt="Frame Preview"
                        className="w-full h-full object-contain relative z-10"
                      />
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-xs text-gray-500">Drag & drop atau klik upload</p>
                    </div>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    id="frame"
                    accept="image/png"
                    onChange={handleFrameChange}
                    className="hidden"
                    required
                  />
                  <label
                    htmlFor="frame"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Upload Frame
                  </label>
                  <p className="text-xs text-gray-500 mt-3">
                    Format: PNG dengan transparansi<br />
                    Ukuran ideal: 1080x1080 px<br />
                    Max file size: {getMaxImageSizeMB()}MB
                  </p>
                  {imageSizeKB && (
                    <p className={`text-xs mt-2 ${error ? 'text-red-500' : 'text-green-600'}`}>
                      Ukuran: {imageSizeKB}KB
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Title */}
            <Input
              name="title"
              label="Judul Campaign"
              placeholder="Masukkan judul campaign"
              onChange={handleTitleChange}
              required
            />

            {/* Slug */}
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
                URL Slug
              </label>
              <div className="flex items-center">
                <span className="bg-gray-100 border border-r-0 border-gray-300 px-3 py-2 rounded-l-lg text-sm text-gray-500">
                  /twibbon/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 border border-gray-300 px-3 py-2 rounded-r-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  placeholder="url-slug"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                URL ini akan digunakan untuk mengakses twibbon secara publik
              </p>
            </div>

            {/* Description */}
            <Textarea
              name="description"
              label="Deskripsi"
              placeholder="Jelaskan campaign twibbon ini"
              rows={3}
            />

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.back()}
              >
                Batal
              </Button>
              <Button type="submit" isLoading={isLoading}>
                Simpan Campaign
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
