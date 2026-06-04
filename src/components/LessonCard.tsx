'use client';

import { Lesson } from '@/types/course';
import YouTubeEmbed from './YouTubeEmbed';
import QuizComponent from './QuizComponent';
import { useState } from 'react';
import { Icon } from './Icons';

interface LessonCardProps {
  lesson: Lesson;
  lessonNumber: number;
  isActive: boolean;
  onToggle: () => void;
}

export default function LessonCard({ lesson, lessonNumber, isActive, onToggle }: LessonCardProps) {
  const [activeTab, setActiveTab] = useState<'content' | 'videos' | 'quiz'>('content');

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors">
      {/* Header - Always visible */}
      <button
        onClick={onToggle}
        className="w-full p-6 flex items-center justify-between hover:bg-zinc-800/50 transition-colors border-b border-zinc-800"
      >
        <div className="flex items-center gap-4">
          <span className="w-10 h-10 rounded-full bg-blue-900/50 border border-blue-700 flex items-center justify-center text-blue-400 font-bold">
            {lessonNumber}
          </span>
          <div className="text-left">
            <h3 className="text-lg font-semibold text-white">{lesson.title}</h3>
            <p className="text-zinc-400 text-sm mt-1">{lesson.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-2 px-3 py-1 bg-zinc-800 rounded text-orange-400">
              <Icon.Video className="w-4 h-4" /> {lesson.youtubeVideos.length} videos
            </span>
          </div>
          <Icon.ChevronDown
            className={`w-5 h-5 text-zinc-400 transition-transform ${isActive ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {/* Content - Expandable */}
      {isActive && (
        <div className="border-t border-zinc-800">
          {/* Tabs */}
          <div className="flex border-b border-zinc-800 bg-zinc-900/30">
            {(['content', 'videos', 'quiz'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-blue-400 border-b-2 border-blue-400'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab === 'content' && (
                  <span className="flex items-center gap-2">
                    <Icon.BookOpen className="w-3.5 h-3.5" /> Lesson Content
                  </span>
                )}
                {tab === 'videos' && (
                  <span className="flex items-center gap-2">
                    <Icon.Video className="w-3.5 h-3.5" /> Videos ({lesson.youtubeVideos.length})
                  </span>
                )}
                {tab === 'quiz' && (
                  <span className="flex items-center gap-2">
                    <Icon.ClipboardCheck className="w-3.5 h-3.5" /> Quiz ({lesson.quiz.length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            <div className="flex justify-end mb-4">
              <button
                onClick={() =>
                  fetch('/api/progress/event', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      eventType: 'lesson_completed',
                      lessonId: lesson.id,
                      completionStatus: 'completed',
                    }),
                  }).catch(() => undefined)
                }
                className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded flex items-center gap-1"
              >
                <Icon.CheckCircle className="w-3.5 h-3.5" /> Mark complete
              </button>
            </div>
            {activeTab === 'content' && (
              <div>
                {/* Learning Objectives */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Icon.Bullseye className="w-4 h-4 text-purple-400" /> Learning Objectives
                  </h4>
                  <ul className="space-y-2">
                    {lesson.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-300">
                        <Icon.CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                        {objective}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Main Content */}
                <div className="prose prose-invert max-w-none">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: formatContent(lesson.content)
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === 'videos' && (
              <div>
                {lesson.youtubeVideos.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {lesson.youtubeVideos.map((video, index) => (
                      <YouTubeEmbed key={index} video={video} />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-8">
                    No videos available for this lesson.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'quiz' && (
              <QuizComponent
                questions={lesson.quiz}
                lessonTitle={lesson.title}
                lessonId={lesson.id}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatContent(content: string): string {
  const lines = content.split('\n');
  const output: string[] = [];
  let inCodeBlock = false;
  const codeLines: string[] = [];
  let pendingBlank = false;

  for (const raw of lines) {
    if (raw.trimStart().startsWith('```')) {
      if (inCodeBlock) {
        const escaped = codeLines.join('\n')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        output.push(`<pre class="bg-gray-800 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm text-green-300">${escaped}</code></pre>`);
        codeLines.length = 0;
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      pendingBlank = false;
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(raw);
      continue;
    }

    if (raw.trim() === '') {
      pendingBlank = true;
      continue;
    }

    if (pendingBlank && output.length > 0) {
      output.push('<div class="mt-4"></div>');
      pendingBlank = false;
    }

    if (/^### /.test(raw)) {
      output.push(`<h3 class="text-lg font-semibold text-white mt-6 mb-3">${inlineFormat(raw.slice(4))}</h3>`);
    } else if (/^## /.test(raw)) {
      output.push(`<h2 class="text-xl font-bold text-white mt-8 mb-4">${inlineFormat(raw.slice(3))}</h2>`);
    } else if (/^# /.test(raw)) {
      output.push(`<h1 class="text-2xl font-bold text-white mt-8 mb-4">${inlineFormat(raw.slice(2))}</h1>`);
    } else {
      output.push(`<p class="mt-2 text-gray-300 leading-relaxed">${inlineFormat(raw)}</p>`);
    }
  }

  return output.join('\n');
}

function inlineFormat(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code class="bg-gray-800 px-2 py-1 rounded text-blue-300">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white">$1</strong>');
}
