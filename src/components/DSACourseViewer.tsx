'use client';

import { useState, useEffect } from 'react';
import { DSAChapter, DSALesson, CodeExample, QuizQuestion } from '@/types/dsa-course';
import { Icon } from './Icons';

interface DSACourseViewerProps {
  course: {
    title: string;
    description: string;
    totalChapters: number;
    totalLessons: number;
    totalEstimatedTime: string;
    chapters: DSAChapter[];
  };
  onBack: () => void;
}

export default function DSACourseViewer({ course, onBack }: DSACourseViewerProps) {
  const [activeChapter, setActiveChapter] = useState<string | null>(course.chapters[0]?.id || null);
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'code' | 'videos' | 'quiz'>('content');
  const [selectedLanguage, setSelectedLanguage] = useState('Python');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizResults, setShowQuizResults] = useState(false);

  const currentChapter = course.chapters.find(c => c.id === activeChapter);
  const currentLesson = currentChapter?.lessons.find(l => l.id === activeLesson);

  useEffect(() => {
    setQuizAnswers({});
    setShowQuizResults(false);
  }, [activeLesson]);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <button
              onClick={onBack}
              className="text-zinc-400 hover:text-white text-sm mb-2 flex items-center gap-2"
            >
              <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
            </button>
            <h1 className="text-2xl font-semibold">{course.title}</h1>
            <p className="text-zinc-400 text-sm mt-1 flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Icon.Book className="w-3.5 h-3.5" />
                {course.totalChapters} Chapters
              </span>
              <span className="flex items-center gap-1.5">
                <Icon.ListOl className="w-3.5 h-3.5" />
                {course.totalLessons} Lessons
              </span>
              <span className="flex items-center gap-1.5">
                <Icon.Clock className="w-3.5 h-3.5" />
                {course.totalEstimatedTime}
              </span>
            </p>
          </div>
          <div className="text-right">
            <a
              href="/dsa-workflow"
              className="text-zinc-400 hover:text-white text-sm flex items-center gap-1.5"
            >
              View AI Workflow <Icon.AngleRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar - Chapter Navigation */}
        <aside className="w-72 border-r border-zinc-800 min-h-[calc(100vh-80px)] p-4 overflow-y-auto">
          <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wide mb-4 flex items-center gap-2">
            <Icon.Sitemap className="w-3.5 h-3.5" /> Chapters
          </h2>
          <nav className="space-y-1">
            {course.chapters.map((chapter) => (
              <div key={chapter.id}>
                <button
                  onClick={() => {
                    setActiveChapter(chapter.id);
                    setActiveLesson(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeChapter === chapter.id
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <span className="text-zinc-500 mr-2">{chapter.number}.</span>
                  {chapter.title}
                </button>
                
                {/* Lesson submenu */}
                {activeChapter === chapter.id && (
                  <div className="ml-6 mt-1 space-y-1">
                    {chapter.lessons.map((lesson, idx) => (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLesson(lesson.id)}
                        className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors flex items-center gap-2 ${
                          activeLesson === lesson.id
                            ? 'bg-zinc-700 text-white'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        <Icon.CaretRight className="w-2 h-2" />
                        {idx + 1}. {lesson.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {!currentLesson ? (
            // Chapter Overview
            currentChapter && (
              <ChapterOverview 
                chapter={currentChapter} 
                onSelectLesson={setActiveLesson}
              />
            )
          ) : (
            // Lesson Content
            <LessonContent
              lesson={currentLesson}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              selectedLanguage={selectedLanguage}
              setSelectedLanguage={setSelectedLanguage}
              quizAnswers={quizAnswers}
              setQuizAnswers={setQuizAnswers}
              showQuizResults={showQuizResults}
              setShowQuizResults={setShowQuizResults}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// Chapter Overview Component
function ChapterOverview({ 
  chapter, 
  onSelectLesson 
}: { 
  chapter: DSAChapter; 
  onSelectLesson: (id: string) => void;
}) {
  return (
    <div>
      <div className="mb-8">
        <span className="text-zinc-500 text-sm flex items-center gap-1.5">
          <Icon.Folder className="w-3.5 h-3.5" /> Chapter {chapter.number}
        </span>
        <h2 className="text-3xl font-bold mt-1">{chapter.title}</h2>
        <p className="text-zinc-400 mt-3 text-lg">{chapter.description}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <p className="text-zinc-500 text-sm flex items-center gap-1.5">
            <Icon.Clock className="w-3.5 h-3.5" /> Estimated Time
          </p>
          <p className="text-xl font-semibold mt-1">{chapter.totalEstimatedTime}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <p className="text-zinc-500 text-sm flex items-center gap-1.5">
            <Icon.ListOl className="w-3.5 h-3.5" /> Lessons
          </p>
          <p className="text-xl font-semibold mt-1">{chapter.lessons.length}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <p className="text-zinc-500 text-sm flex items-center gap-1.5">
            <Icon.Link className="w-3.5 h-3.5" /> Prerequisites
          </p>
          <p className="text-sm mt-1 text-zinc-300">{chapter.prerequisites.join(', ')}</p>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Icon.Briefcase className="w-4 h-4 text-blue-400" /> Real-World Context
        </h3>
        <p className="text-zinc-400">{chapter.realWorldOverview}</p>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Icon.BookOpen className="w-4 h-4" /> Lessons
        </h3>
        <div className="space-y-3">
          {chapter.lessons.map((lesson, idx) => (
            <button
              key={lesson.id}
              onClick={() => onSelectLesson(lesson.id)}
              className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-zinc-500 text-sm flex items-center gap-1.5">
                    <Icon.PlayCircle className="w-3.5 h-3.5" /> Lesson {idx + 1}
                  </span>
                  <h4 className="text-lg font-medium">{lesson.title}</h4>
                  <p className="text-zinc-400 text-sm mt-1">{lesson.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500 text-sm flex items-center gap-1.5">
                    <Icon.Hourglass className="w-3.5 h-3.5" />
                    {lesson.estimatedTime.total}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Lesson Content Component
function LessonContent({
  lesson,
  activeTab,
  setActiveTab,
  selectedLanguage,
  setSelectedLanguage,
  quizAnswers,
  setQuizAnswers,
  showQuizResults,
  setShowQuizResults,
}: {
  lesson: DSALesson;
  activeTab: 'content' | 'code' | 'videos' | 'quiz';
  setActiveTab: (tab: 'content' | 'code' | 'videos' | 'quiz') => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  quizAnswers: Record<string, number>;
  setQuizAnswers: (answers: Record<string, number>) => void;
  showQuizResults: boolean;
  setShowQuizResults: (show: boolean) => void;
}) {
  const tabs = [
    { id: 'content', label: 'Content', icon: <Icon.BookOpen className="w-3.5 h-3.5" /> },
    { id: 'code', label: `Code (${lesson.codeExamples.length})`, icon: <Icon.Code className="w-3.5 h-3.5" /> },
    { id: 'videos', label: `Videos (${lesson.youtubeVideos.length})`, icon: <Icon.Video className="w-3.5 h-3.5" /> },
    { id: 'quiz', label: `Quiz (${lesson.quiz.length})`, icon: <Icon.ClipboardCheck className="w-3.5 h-3.5" /> },
  ];

  return (
    <div>
      {/* Lesson Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{lesson.title}</h2>
        <p className="text-zinc-400 mt-2">{lesson.description}</p>
        
        {/* Time Estimates */}
        <div className="flex gap-4 mt-4 text-sm">
          <span className="text-zinc-500 flex items-center gap-1.5">
            <Icon.Video className="w-3.5 h-3.5 text-blue-400" />
            Video: <span className="text-zinc-300">{lesson.estimatedTime.video}</span>
          </span>
          <span className="text-zinc-500 flex items-center gap-1.5">
            <Icon.LaptopCode className="w-3.5 h-3.5 text-green-400" />
            Practice: <span className="text-zinc-300">{lesson.estimatedTime.practice}</span>
          </span>
          <span className="text-zinc-500 flex items-center gap-1.5">
            <Icon.Clock className="w-3.5 h-3.5 text-yellow-400" />
            Total: <span className="text-zinc-300">{lesson.estimatedTime.total}</span>
          </span>
        </div>
      </div>

      {/* Learning Objectives */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 mb-6">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Icon.GraduationCap className="w-4 h-4" /> Learning Objectives
        </h3>
        <ul className="space-y-2">
          {lesson.objectives.map((obj, idx) => (
            <li key={idx} className="flex items-start gap-2 text-zinc-300">
              <Icon.CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
              {obj}
            </li>
          ))}
        </ul>
      </div>

      {/* Real-World Context */}
      <div className="bg-zinc-900/50 border-l-2 border-blue-500 pl-4 py-2 mb-6">
        <p className="text-sm text-zinc-400">
          <span className="font-medium text-blue-400 flex items-center gap-1.5 mb-1">
            <Icon.Briefcase className="w-3.5 h-3.5" /> Real-World Context
          </span>
          {lesson.realWorldContext}
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-zinc-800 mb-6">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'text-white border-b-2 border-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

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

      {/* Tab Content */}
      {activeTab === 'content' && (
        <ContentTab content={lesson.content} />
      )}

      {activeTab === 'code' && (
        <CodeTab
          examples={lesson.codeExamples}
          mistakes={lesson.commonMistakes}
          selectedLanguage={selectedLanguage}
          setSelectedLanguage={setSelectedLanguage}
        />
      )}

      {activeTab === 'videos' && (
        <VideosTab videos={lesson.youtubeVideos} />
      )}

      {activeTab === 'quiz' && (
        <QuizTab
          questions={lesson.quiz}
          answers={quizAnswers}
          setAnswers={setQuizAnswers}
          showResults={showQuizResults}
          setShowResults={setShowQuizResults}
          lessonId={lesson.id}
        />
      )}
    </div>
  );
}

// Content Tab
function ContentTab({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none">
      <div 
        className="text-zinc-300 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formatMarkdown(content) }}
      />
    </div>
  );
}

// Code Tab
function CodeTab({
  examples,
  mistakes,
  selectedLanguage,
  setSelectedLanguage,
}: {
  examples: CodeExample[];
  mistakes: { language: string; wrongCode: string; correctCode: string; explanation: string }[];
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
}) {
  const languages = [...new Set(examples.map(e => e.language))];
  const currentExample = examples.find(e => e.language === selectedLanguage) || examples[0];
  const currentMistake = mistakes.find(m => m.language === selectedLanguage);

  return (
    <div>
      {/* Language Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => setSelectedLanguage(lang)}
            className={`px-3 py-1.5 text-sm rounded transition-colors ${
              selectedLanguage === lang
                ? 'bg-white text-black'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Code Example */}
      {currentExample && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
            <Icon.Code className="w-4 h-4 text-green-400" /> Implementation
          </h4>
          <pre className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 overflow-x-auto">
            <code className="text-sm text-green-400 whitespace-pre">{currentExample.code}</code>
          </pre>
          <p className="text-zinc-400 text-sm mt-2">{currentExample.explanation}</p>
        </div>
      )}

      {/* Common Mistake */}
      {currentMistake && (
        <div>
          <h4 className="text-sm font-medium text-red-400 mb-2 flex items-center gap-2">
            <Icon.Warning className="w-4 h-4" /> Common Mistake
          </h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-red-400 mb-1 flex items-center gap-1">
                <Icon.TimesCircle className="w-3 h-3" /> Wrong
              </p>
              <pre className="bg-red-950/30 border border-red-900/50 rounded-lg p-3 overflow-x-auto">
                <code className="text-sm text-red-300 whitespace-pre">{currentMistake.wrongCode}</code>
              </pre>
            </div>
            <div>
              <p className="text-xs text-green-400 mb-1 flex items-center gap-1">
                <Icon.CheckCircle className="w-3 h-3" /> Correct
              </p>
              <pre className="bg-green-950/30 border border-green-900/50 rounded-lg p-3 overflow-x-auto">
                <code className="text-sm text-green-300 whitespace-pre">{currentMistake.correctCode}</code>
              </pre>
            </div>
          </div>
          <p className="text-zinc-400 text-sm mt-3">{currentMistake.explanation}</p>
        </div>
      )}
    </div>
  );
}

// Videos Tab
function VideosTab({ videos }: { videos: DSALesson['youtubeVideos'] }) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {videos.map((video, idx) => (
        <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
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
            <h4 className="font-medium text-white flex items-center gap-2">
              <Icon.PlayCircle className="w-4 h-4 text-red-500" />
              {video.title}
            </h4>
            <p className="text-zinc-500 text-sm mt-1 flex items-center gap-1.5">
              <Icon.User className="w-3 h-3" />
              {video.channelTitle}
            </p>
            <div className="flex gap-2 mt-2 flex-wrap">
              {video.duration && (
                <span className="text-xs bg-zinc-800 px-2 py-1 rounded flex items-center gap-1">
                  <Icon.Clock className="w-3 h-3" />
                  {video.duration}
                </span>
              )}
              {video.level && (
                <span className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${
                  video.level === 'beginner' ? 'bg-green-900/50 text-green-400' :
                  video.level === 'intermediate' ? 'bg-yellow-900/50 text-yellow-400' :
                  'bg-red-900/50 text-red-400'
                }`}>
                  <Icon.Signal className="w-3 h-3" />
                  {video.level}
                </span>
              )}
              {video.language && (
                <span className="text-xs bg-zinc-800 px-2 py-1 rounded flex items-center gap-1">
                  <Icon.Globe className="w-3 h-3" />
                  {video.language}
                </span>
              )}
            </div>
            {video.timestamps && video.timestamps.length > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-800">
                <p className="text-xs text-zinc-500 mb-2 flex items-center gap-1">
                  <Icon.ListOl className="w-3 h-3" />
                  Key Timestamps:
                </p>
                <div className="space-y-1">
                  {video.timestamps.map((ts, i) => (
                    <p key={i} className="text-xs text-zinc-400">
                      <span className="text-blue-400">{ts.time}</span> - {ts.topic}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Quiz Tab
function QuizTab({
  questions,
  answers,
  setAnswers,
  showResults,
  setShowResults,
  lessonId,
}: {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  setAnswers: (answers: Record<string, number>) => void;
  showResults: boolean;
  setShowResults: (show: boolean) => void;
  lessonId?: string;
}) {
  const handleAnswer = (questionId: string, answerIdx: number) => {
    if (showResults) return;
    setAnswers({ ...answers, [questionId]: answerIdx });
  };

  const score = questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctAnswer ? 1 : 0);
  }, 0);

  const allAnswered = questions.every(q => answers[q.id] !== undefined);

  return (
    <div>
      {showResults && (
        <div className={`mb-6 p-4 rounded-lg ${
          score === questions.length ? 'bg-green-900/30 border border-green-800' :
          score >= questions.length / 2 ? 'bg-yellow-900/30 border border-yellow-800' :
          'bg-red-900/30 border border-red-800'
        }`}>
          <p className="text-lg font-semibold flex items-center gap-2">
            {score === questions.length ? (
              <Icon.Trophy className="w-5 h-5 text-yellow-400" />
            ) : score >= questions.length / 2 ? (
              <Icon.Star className="w-5 h-5 text-yellow-400" />
            ) : (
              <Icon.Redo className="w-5 h-5 text-red-400" />
            )}
            Score: {score} / {questions.length} ({Math.round(score / questions.length * 100)}%)
          </p>
          <button
            onClick={() => {
              setAnswers({});
              setShowResults(false);
            }}
            className="mt-2 text-sm text-zinc-400 hover:text-white flex items-center gap-1.5"
          >
            <Icon.Redo className="w-3 h-3" />
            Retry Quiz
          </button>
        </div>
      )}

      <div className="space-y-6">
        {questions.map((q, idx) => {
          const isAnswered = answers[q.id] !== undefined;
          const isCorrect = answers[q.id] === q.correctAnswer;

          return (
            <div key={q.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
              <div className="flex items-start justify-between mb-3">
                <p className="font-medium flex items-start gap-2">
                  <Icon.Question className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  <span>
                    <span className="text-zinc-500 mr-2">Q{idx + 1}.</span>
                    {q.question}
                  </span>
                </p>
                <span className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${
                  q.difficulty === 'beginner' ? 'bg-green-900/50 text-green-400' :
                  q.difficulty === 'intermediate' ? 'bg-yellow-900/50 text-yellow-400' :
                  'bg-red-900/50 text-red-400'
                }`}>
                  <Icon.Signal className="w-3 h-3" />
                  {q.difficulty}
                </span>
              </div>

              <div className="space-y-2">
                {q.options.map((option, optIdx) => {
                  const isSelected = answers[q.id] === optIdx;
                  const isCorrectOption = optIdx === q.correctAnswer;
                  
                  let optionClass = 'border-zinc-700 hover:border-zinc-600';
                  if (showResults || isAnswered) {
                    if (isCorrectOption) {
                      optionClass = 'border-green-600 bg-green-900/20';
                    } else if (isSelected && !isCorrectOption) {
                      optionClass = 'border-red-600 bg-red-900/20';
                    }
                  } else if (isSelected) {
                    optionClass = 'border-white bg-zinc-800';
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleAnswer(q.id, optIdx)}
                      disabled={showResults}
                      className={`w-full text-left p-3 rounded border transition-colors flex items-center gap-2 ${optionClass}`}
                    >
                      {showResults || isAnswered ? (
                        isCorrectOption ? (
                          <Icon.CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                        ) : isSelected ? (
                          <Icon.TimesCircle className="w-4 h-4 text-red-500 shrink-0" />
                        ) : (
                          <Icon.Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                        )
                      ) : (
                        <span className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                          isSelected ? 'border-white bg-white' : 'border-zinc-600'
                        }`}>
                          {isSelected && <span className="w-2 h-2 bg-black rounded-full" />}
                        </span>
                      )}
                      <span className="text-zinc-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {(showResults || isAnswered) && (
                <div className={`mt-4 p-3 rounded flex items-start gap-2 ${isCorrect ? 'bg-green-900/20' : 'bg-yellow-900/20'}`}>
                  <Icon.InfoCircle className="w-4 h-4 mt-0.5 shrink-0 text-zinc-400" />
                  <p className="text-sm text-zinc-300">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!showResults && (
        <button
          onClick={() => {
            setShowResults(true);
            if (lessonId) {
              const score = questions.reduce((acc, q) => {
                return acc + (answers[q.id] === q.correctAnswer ? 1 : 0);
              }, 0);
              fetch('/api/progress/event', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  eventType: 'quiz_submitted',
                  lessonId,
                  quizScore: score,
                  completionStatus: 'completed',
                }),
              }).catch(() => undefined);
            }
          }}
          disabled={!allAnswered}
          className={`mt-6 px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
            allAnswered
              ? 'bg-white text-black hover:bg-zinc-200'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <Icon.PaperPlane className="w-4 h-4" />
          Submit Quiz
        </button>
      )}
    </div>
  );
}

function formatMarkdown(content: string): string {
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
        output.push(`<pre class="bg-zinc-900 border border-zinc-800 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm text-green-400">${escaped}</code></pre>`);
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
      output.push(`<h3 class="text-lg font-semibold text-white mt-6 mb-3">${inlineFmt(raw.slice(4))}</h3>`);
    } else if (/^## /.test(raw)) {
      output.push(`<h2 class="text-xl font-bold text-white mt-8 mb-4">${inlineFmt(raw.slice(3))}</h2>`);
    } else if (/^# /.test(raw)) {
      output.push(`<h1 class="text-2xl font-bold text-white mt-8 mb-4">${inlineFmt(raw.slice(2))}</h1>`);
    } else if (/^---$/.test(raw.trim())) {
      output.push('<hr class="border-zinc-800 my-6" />');
    } else if (/^\|(.+)\|$/.test(raw)) {
      const cells = raw.split('|').filter(c => c.trim());
      if (!cells.some(c => /^[-\s]+$/.test(c))) {
        output.push(`<tr>${cells.map(c => `<td class="border border-zinc-700 px-3 py-2 text-sm">${c.trim()}</td>`).join('')}</tr>`);
      }
    } else {
      output.push(`<p class="mt-2 text-zinc-300 leading-relaxed">${inlineFmt(raw)}</p>`);
    }
  }

  return output.join('\n');
}

function inlineFmt(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code class="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 text-sm">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
}
