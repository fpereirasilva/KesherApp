"use client";

import { useState, useRef } from 'react';
import { Camera, Trash2, Star, Upload, Check } from 'lucide-react';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';

interface Photo {
  id: string;
  url: string;
  order: number;
  isMain: boolean;
}

const MOCK_PHOTOS: Photo[] = [
  { id: '1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop', order: 0, isMain: true },
  { id: '2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop', order: 1, isMain: false },
  { id: '3', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop', order: 2, isMain: false },
];

export default function PhotosPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>(TEST_MODE ? MOCK_PHOTOS : []);
  const [newPhotos, setNewPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalPhotos = photos.length + newPhotos.length;
  const maxPhotos = 6;
  const minPhotos = 3;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remaining = maxPhotos - totalPhotos;
    const toAdd = Array.from(files).slice(0, remaining);

    // Validate file size (max 5MB each)
    const validFiles = toAdd.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        setNotification({ type: 'error', message: `${file.name} excede o limite de 5MB` });
        return false;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setNotification({ type: 'error', message: `${file.name} não é um formato válido (JPG, PNG, WebP)` });
        return false;
      }
      return true;
    });

    const newEntries = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setNewPhotos(prev => [...prev, ...newEntries]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeExistingPhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const removeNewPhoto = (index: number) => {
    setNewPhotos(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const setMainPhoto = (id: string) => {
    setPhotos(prev => prev.map(p => ({ ...p, isMain: p.id === id })));
  };

  const handleSave = async () => {
    if (totalPhotos < minPhotos) {
      setNotification({ type: 'error', message: `Mínimo de ${minPhotos} fotos obrigatórias` });
      return;
    }

    setUploading(true);

    try {
      if (TEST_MODE) {
        // Simulate upload
        const uploadedPhotos = newPhotos.map((p, i) => ({
          id: `new-${Date.now()}-${i}`,
          url: p.preview,
          order: photos.length + i,
          isMain: false,
        }));
        setPhotos(prev => [...prev, ...uploadedPhotos]);
        setNewPhotos([]);
        setNotification({ type: 'success', message: 'Fotos salvas com sucesso!' });
        setUploading(false);
        return;
      }

      if (!user) return;

      // Upload new photos to Supabase Storage
      for (let i = 0; i < newPhotos.length; i++) {
        const photo = newPhotos[i];
        const ext = photo.file.name.split('.').pop();
        const path = `${user.id}/photo_${photos.length + i}_${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('profile-photos')
          .upload(path, photo.file, { cacheControl: '3600', upsert: true });

        if (uploadError) throw uploadError;
      }

      // Update photo count in profile
      await supabase
        .from('profiles')
        .update({ photos_count: totalPhotos })
        .eq('user_id', user.id);

      setNewPhotos([]);
      setNotification({ type: 'success', message: 'Fotos salvas com sucesso!' });
    } catch (error) {
      console.error('Error uploading photos:', error);
      setNotification({ type: 'error', message: 'Erro ao salvar fotos. Tente novamente.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-full bg-gray-50">
      {/* Notification */}
      {notification && (
        <div className={`max-w-3xl mx-auto px-4 mt-4`}>
          <div className={`p-4 rounded-lg flex items-center gap-3 ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <Check className="w-5 h-5" />
            <p className="text-sm">{notification.message}</p>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800">
          <p className="font-semibold">📸 Mínimo {minPhotos} fotos, máximo {maxPhotos}</p>
          <p className="mt-1 text-blue-700">A foto marcada com ★ será sua foto principal no perfil.</p>
        </div>

        {/* Current Photos */}
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          Fotos atuais ({photos.length})
        </h2>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 group">
              <img src={photo.url} alt="" className="w-full h-full object-cover" />
              {photo.isMain && (
                <div className="absolute top-1 left-1 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" fill="white" />
                  Principal
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                {!photo.isMain && (
                  <button
                    onClick={() => setMainPhoto(photo.id)}
                    className="p-2 bg-yellow-500 rounded-full text-white hover:bg-yellow-600"
                    title="Definir como principal"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => removeExistingPhoto(photo.id)}
                  className="p-2 bg-red-500 rounded-full text-white hover:bg-red-600"
                  title="Remover"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* New Photos to Upload */}
        {newPhotos.length > 0 && (
          <>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Novas fotos ({newPhotos.length})
            </h2>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {newPhotos.map((photo, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden border-2 border-blue-300 group">
                  <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                  <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                    Nova
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <button
                      onClick={() => removeNewPhoto(index)}
                      className="p-2 bg-red-500 rounded-full text-white hover:bg-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Add Photo Button */}
        {totalPhotos < maxPhotos && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center gap-2 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition mb-6"
          >
            <Upload className="w-8 h-8" />
            <span className="font-medium">Adicionar Foto</span>
            <span className="text-xs">{totalPhotos}/{maxPhotos} fotos</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Save Button */}
        {newPhotos.length > 0 && (
          <button
            onClick={handleSave}
            disabled={uploading || totalPhotos < minPhotos}
            className={`w-full py-4 rounded-lg font-semibold transition ${
              uploading || totalPhotos < minPhotos
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
            }`}
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Enviando...
              </span>
            ) : (
              `Salvar Fotos (${totalPhotos})`
            )}
          </button>
        )}
      </div>
    </div>
  );
}
