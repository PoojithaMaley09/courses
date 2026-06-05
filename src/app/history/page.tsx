'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@/components/Icons';
import { useToast } from '@/components/ui/ToastProvider';

interface HistoryItem {
  id: string;
  videoUrl: string;
  createdAt: string;
  lesson: {
    id: string;
    title: number;
    course: { id: string; topic: string; language: string } | null;
  } | null;
}

function getVideoId(url: string): string | null {
  const match = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/);
  return match?.[1] ?? null;
}

export default function HistoryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/history/list')
      .then((res) => res.json())
      .then((data) => setItems(data.items || []))
      .catch(() => {
        setError('Failed to load history.');
        showToast('Failed to load history', 'error');
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 flex items-center justify-between">
          <div>
            <Link href="/" className="text-gray-500 hover:text-gray-900 text-sm mb-2 inline-flex items-center gap-1.5">
              <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
            </Link>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Icon.Clock className="w-7 h-7 text-blue-600" /> Viewing History
            </h1>
            <p className="text-gray-500 mt-2">Your recently watched videos</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-12">
        {loading && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-gray-500 flex items-center gap-2">
            <Icon.Clock className="w-4 h-4" /> Loading history...
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600">
            {error}
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
            <Icon.Video className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-700 font-medium">No viewing history yet</p>
            <p className="text-gray-400 text-sm mt-1">Start learning from syllabus or generated courses to see activity here.</p>
            <Link
              href="/syllabus"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
            >
              <Icon.Upload className="w-4 h-4" /> Upload syllabus
            </Link>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-4">
            {items.map((item) => {
              const videoId = getVideoId(item.videoUrl);
              const thumbnail = videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : null;

              return (
                <a
                  key={item.id}
                  href={item.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors"
                >
                  <div className="flex flex-col md:flex-row gap-4">
                    {thumbnail && (
                      <Image
                        src={thumbnail}
                        alt="Video thumbnail"
                        width={320}
                        height={180}
                        className="w-full md:w-56 h-32 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 font-medium">{item.videoUrl}</p>
                      {item.lesson?.course && (
                        <p className="text-xs text-gray-400 mt-1">
                          {item.lesson.course.language} · {item.lesson.course.topic} · Lesson {item.lesson.title}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Watched on {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
