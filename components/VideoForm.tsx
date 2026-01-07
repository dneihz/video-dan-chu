import React, { useState, useEffect } from 'react';
import { Video } from '../types';
import { parseDriveUrl, extractThumbnailUrl, generateUUID } from '../services/storageService';
import { generateVideoDescription } from '../services/geminiService';
import { X, Sparkles, Loader2, Save } from 'lucide-react';

interface VideoFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (video: Video) => void;
  editingVideo?: Video | null;
}

const VideoForm: React.FC<VideoFormProps> = ({ isOpen, onClose, onSave, editingVideo }) => {
  const [title, setTitle] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // Reset or populate form when opening
  useEffect(() => {
    if (isOpen) {
      if (editingVideo) {
        setTitle(editingVideo.title);
        setDriveUrl(editingVideo.driveUrl);
        setDescription(editingVideo.description);
      } else {
        setTitle('');
        setDriveUrl('');
        setDescription('');
      }
      setError('');
    }
  }, [isOpen, editingVideo]);

  const handleGenerateDescription = async () => {
    if (!title) {
      setError('Vui lòng nhập tiêu đề trước để tạo mô tả.');
      return;
    }
    setIsGenerating(true);
    setError('');
    try {
      const generated = await generateVideoDescription(title);
      setDescription(generated);
    } catch (err) {
      setError('Không thể tạo mô tả. Kiểm tra lại API Key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Drive URL
    const embed = parseDriveUrl(driveUrl);
    const finalEmbedUrl = embed || driveUrl; 

    if (!title || !driveUrl) {
      setError('Tiêu đề và Đường dẫn Drive là bắt buộc.');
      return;
    }

    // Extract thumbnail immediately
    const thumbUrl = extractThumbnailUrl(driveUrl) || extractThumbnailUrl(finalEmbedUrl);

    // Use generateUUID() instead of crypto.randomUUID() for better local/http support
    const newId = editingVideo ? editingVideo.id : generateUUID();

    const videoData: Video = {
      id: newId,
      userId: editingVideo ? editingVideo.userId : '',
      title,
      description,
      driveUrl,
      embedUrl: finalEmbedUrl,
      thumbnailUrl: thumbUrl || undefined, // Save the extracted thumbnail
      createdAt: editingVideo ? editingVideo.createdAt : Date.now(),
    };

    onSave(videoData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">
            {editingVideo ? 'Chỉnh Sửa Video' : 'Thêm Video Mới'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tiêu đề Video</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
              placeholder="VD: Demo Dự Án 2024"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Link Google Drive</label>
            <input
              type="text"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
              placeholder="https://drive.google.com/file/d/..."
            />
            <p className="text-xs text-gray-500 mt-1.5">Hãy chắc chắn rằng quyền truy cập file là "Bất kỳ ai có liên kết".</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-semibold text-gray-700">Mô tả</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={isGenerating || !title}
                className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-md hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                Tạo bằng AI
              </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none placeholder-gray-400"
              placeholder="Nhập mô tả cho video..."
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
            >
              <Save size={18} />
              Lưu Video
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VideoForm;