import React, { useState } from 'react';
import { Video } from '../types';
import { extractThumbnailUrl } from '../services/storageService';
import { Play, XCircle, Link, Check } from 'lucide-react';

interface VideoCardProps {
  video: Video;
}

const getThumbnailUrl = (video: Video) => {
  if (video.thumbnailUrl) return video.thumbnailUrl;
  const extracted = extractThumbnailUrl(video.driveUrl) || extractThumbnailUrl(video.embedUrl);
  if (extracted) return extracted;
  return `https://picsum.photos/seed/${video.id}/600/338`;
};

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(video.driveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const thumbnailUrl = getThumbnailUrl(video);

  return (
    <div className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-sky-100">
      {/* Thumbnail / Player Area */}
      <div className="aspect-video w-full bg-black relative overflow-hidden">
        {isPlaying ? (
          <div className="w-full h-full relative">
             <iframe
              src={video.embedUrl}
              className="absolute top-0 left-0 w-full h-full"
              frameBorder="0"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              title={video.title}
            />
            <button 
              onClick={() => setIsPlaying(false)}
              className="absolute top-2 right-2 z-10 text-white/70 hover:text-white bg-black/40 hover:bg-black/80 rounded-full p-1 transition-all"
              title="Đóng video"
            >
              <XCircle size={18} />
            </button>
          </div>
        ) : (
          <div 
            className="w-full h-full relative cursor-pointer group"
            onClick={() => setIsPlaying(true)}
          >
            <img 
              src={imgError ? `https://picsum.photos/seed/${video.id}/600/338` : thumbnailUrl} 
              alt={video.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            {/* Play Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
              <div className="bg-sky-500/90 hover:bg-sky-500 rounded-full p-3 shadow-lg transform transition-transform scale-100 group-hover:scale-110">
                <Play className="w-6 h-6 text-white fill-current ml-1" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 bg-white flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-800 truncate" title={video.title}>
            {video.title}
          </h3>
          <p className="text-xs text-gray-500 truncate mt-0.5">{video.description || 'Không có mô tả'}</p>
        </div>

        {/* Actions */}
        <button 
          onClick={handleCopyLink}
          className={`p-2 rounded-full transition-colors shrink-0 ${
            copied ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-sky-600 hover:bg-sky-50'
          }`}
          title={copied ? "Đã sao chép" : "Sao chép link"}
        >
          {copied ? <Check size={16} /> : <Link size={16} />}
        </button>
      </div>
    </div>
  );
};

export default VideoCard;