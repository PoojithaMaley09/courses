'use client';

import { useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { courseSystemBlueprint } from '@/data/course-system';
import { Icon } from './Icons';

interface VideoItem {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
}

export default function LanguageCourseGrid() {
  const languages = useMemo(() => courseSystemBlueprint.languages.sort(), []);
  const [loadingLanguage, setLoadingLanguage] = useState<string | null>(null);
  const [videosByLanguage, setVideosByLanguage] = useState<Record<string, VideoItem[]>>({});
  const { status } = useSession();
  const router = useRouter();

  const fetchVideos = async (language: string) => {
    if (status !== 'authenticated') {
      router.push('/auth/signin');
      return;
    }
    if (videosByLanguage[language]) return;
    setLoadingLanguage(language);
    try {
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `${language} programming course`, maxResults: 3 }),
      });
      const data = await response.json();
      setVideosByLanguage((prev) => ({
        ...prev,
        [language]: data.videos || [],
      }));
    } catch {
      setVideosByLanguage((prev) => ({
        ...prev,
        [language]: [],
      }));
    } finally {
      setLoadingLanguage(null);
    }
  };

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
        <Icon.Globe className="w-5 h-5 text-blue-600" />
        Language Courses (Video‑Integrated)
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        Select any language to preview relevant YouTube learning videos. These previews are fetched live via the YouTube API proxy.
      </p>

      <div className="grid md:grid-cols-3 gap-4">
        {languages.map((lang) => (
          <div key={lang} className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon.Code className="w-4 h-4 text-emerald-600" />
                <h3 className="font-medium text-gray-900">{lang}</h3>
              </div>
              <button
                onClick={() => fetchVideos(lang)}
                className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-gray-700"
                disabled={loadingLanguage === lang}
              >
                {loadingLanguage === lang ? 'Loading…' : 'Preview Videos'}
              </button>
            </div>

            {videosByLanguage[lang] && (
              <div className="space-y-2">
                {videosByLanguage[lang].length === 0 && (
                  <p className="text-xs text-gray-400">No videos found for this language.</p>
                )}
                {videosByLanguage[lang].map((video) => (
                  <a
                    key={video.videoId}
                    href={`https://www.youtube.com/watch?v=${video.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2 rounded bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-16 h-10 object-cover rounded"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-900 truncate flex items-center gap-1">
                        <Icon.PlayCircle className="w-3 h-3 text-red-600" /> {video.title}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">{video.channelTitle}</p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
