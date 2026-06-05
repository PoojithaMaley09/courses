'use client';

import { YouTubeVideo } from '@/types/course';

interface YouTubeEmbedProps {
  video: YouTubeVideo;
}

export default function YouTubeEmbed({ video }: YouTubeEmbedProps) {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden">
      <div className="aspect-video">
        <iframe
          src={`https://www.youtube.com/embed/${video.videoId}`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
      <div className="p-4">
        <h4 className="font-medium text-gray-900 text-sm line-clamp-2">{video.title}</h4>
        <p className="text-gray-400 text-xs mt-1">{video.channelTitle}</p>
      </div>
    </div>
  );
}
