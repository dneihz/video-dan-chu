import React, { useEffect } from 'react';
import { Video } from '../types';
import { X } from 'lucide-react';

interface VideoModalProps {
  video: Video | null;
  onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ video, onClose }) => {
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-gray-900 rounded-xl overflow-hidden shadow-2xl border border-gray-700">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-gray-900">
          <h2 className="text-xl font-bold text-white truncate">{video.title}</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1"
          >
            <X size={28} />
          </button>
        </div>

        {/* Player Container */}
        <div className="relative pt-[56.25%] bg-black">
          <iframe
            src={video.embedUrl}
            className="absolute top-0 left-0 w-full h-full"
            frameBorder="0"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
            title={video.title}
          />
        </div>

        {/* Footer/Description */}
        <div className="p-6 bg-gray-900">
          <p className="text-gray-300 leading-relaxed">{video.description}</p>
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
