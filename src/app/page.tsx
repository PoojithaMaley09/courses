'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Course } from '@/types/course';
import CourseGeneratorForm from '@/components/CourseGeneratorForm';
import CourseViewer from '@/components/CourseViewer';
import DSACourseViewer from '@/components/DSACourseViewer';
import LanguageCourseGrid from '@/components/LanguageCourseGrid';
import HeroSection from '@/components/HeroSection';
import { dsaCompleteCourse } from '@/data/dsa-complete-course';
import { Icon } from '@/components/Icons';

type ViewMode = 'home' | 'cpp-course' | 'dsa-course' | 'generated-course';

interface PopularCourse {
  id: string;
  language: string;
  topic: string;
  viewCount: number;
  lessonCount: number;
  metadata?: Record<string, unknown>;
}

export default function Home() {
  const { status } = useSession();
  const [course, setCourse] = useState<Course | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [popularCourses, setPopularCourses] = useState<PopularCourse[]>([]);
  const [loadingPopular, setLoadingPopular] = useState(true);

  // Fetch popular courses only for authenticated users
  useEffect(() => {
    if (status !== 'authenticated') {
      return;
    }

    const fetchPopularCourses = async () => {
      try {
        const response = await fetch('/api/courses/popular');
        if (response.ok) {
          const data = await response.json();
          setPopularCourses(data.courses);
        }
      } catch (err) {
        console.error('Error fetching popular courses:', err);
      } finally {
        setLoadingPopular(false);
      }
    };

    fetchPopularCourses();
  }, [status]);

  // Avoid blank first impression while auth session is resolving
  if (status === 'loading') {
    return <HeroSection />;
  }

  // Show hero section for unauthenticated users
  if (status !== 'authenticated') {
    return <HeroSection />;
  }

  const handleGenerateCourse = async (topic: string, numberOfLessons: number, difficulty: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, numberOfLessons, difficulty }),
      });

      const data = await response.json();

      if (data.success && data.course) {
        setCourse(data.course);
        setViewMode('generated-course');
      } else {
        setError(data.error || 'Failed to generate course. Please try again.');
      }
    } catch (err) {
      console.error('Error generating course:', err);
      setError('Failed to generate course. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCourse(null);
    setViewMode('home');
    setError(null);
  };

  // DSA Course View
  if (viewMode === 'dsa-course') {
    return (
      <DSACourseViewer 
        course={dsaCompleteCourse} 
        onBack={handleReset}
      />
    );
  }

  // Generated or C++ Course View
  if (course && (viewMode === 'cpp-course' || viewMode === 'generated-course')) {
    return (
      <div className="min-h-screen bg-black py-12 px-4">
        <CourseViewer course={course} onReset={handleReset} />
      </div>
    );
  }

  // Home View - Minimalist Black/White Theme
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 animate-fade-in-down">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">LearnWave</h1>
            <p className="text-zinc-400 mt-2">Generate comprehensive educational courses with AI</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/syllabus"
              className="text-sm bg-blue-900/50 hover:bg-blue-800/50 text-blue-300 px-3 py-2 rounded-lg transition-hover button-hover"
            >
              <Icon.Upload className="w-4 h-4 inline mr-1" />
              Upload Syllabus
            </a>
            <a
              href="/notion-templates"
              className="text-sm bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg transition-hover button-hover"
            >
              Notion Templates
            </a>
            <a
              href="/history"
              className="text-sm bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg transition-hover button-hover"
            >
              History
            </a>
            <a
              href="/dashboard"
              className="text-sm bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg transition-hover button-hover"
            >
              Dashboard
            </a>
            {status === 'authenticated' ? (
              <button
                onClick={() => signOut({ redirect: true, callbackUrl: '/' })}
                className="text-sm bg-red-900/50 hover:bg-red-800/50 text-red-300 px-3 py-2 rounded-lg transition-hover button-hover"
              >
                Logout
              </button>
            ) : (
              <a
                href="/auth/signin"
                className="text-sm bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg transition-hover button-hover"
              >
                Sign in
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 py-12">
        {error && (
          <div className="mb-8 animate-fade-in-up">
            <div className="bg-red-950/50 border border-red-800 text-red-300 px-4 py-3 rounded-lg flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-red-300 hover:text-white">
                <Icon.Times className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Course Generator Form */}
        <section className="mb-16 animate-fade-in-up stagger-item">
          <CourseGeneratorForm onGenerate={handleGenerateCourse} isLoading={isLoading} />
        </section>

        {/* Featured Courses */}
        <section className="animate-fade-in-up stagger-item">
          <h2 className="text-xl font-semibold mb-6">Featured Courses</h2>
          
          {loadingPopular ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 animate-pulse">
                  <div className="h-6 bg-zinc-800 rounded mb-4 w-1/2"></div>
                  <div className="h-20 bg-zinc-800 rounded mb-4"></div>
                  <div className="h-8 bg-zinc-800 rounded"></div>
                </div>
              ))}
            </div>
          ) : popularCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {popularCourses.slice(0, 2).map((course, index) => (
                <div 
                  key={course.id} 
                  className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-hover button-hover card-enter stagger-item"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-xs bg-orange-900/50 text-orange-400 px-2 py-1 rounded">TRENDING</span>
                      <h3 className="text-lg font-semibold mt-2">{course.topic}</h3>
                    </div>
                    <Icon.ChartLine className="w-6 h-6 text-orange-400" />
                  </div>
                  <p className="text-zinc-400 text-sm mb-4">
                    {course.language} • Popular course being studied by students
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-xs bg-zinc-800 px-2 py-1 rounded">{course.viewCount} Views</span>
                  </div>
                  <button
                    onClick={() => alert('Course details coming soon!')}
                    className="w-full py-2.5 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 color-transition button-hover"
                  >
                    View Course
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center animate-fade-in-up">
              <Icon.Lightbulb className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
              <p className="text-zinc-400">No featured courses yet. Complete some courses to see trending content here!</p>
            </div>
          )}
        </section>

        <LanguageCourseGrid />

        {/* AI Workflow Section */}
        <section className="mt-12 animate-fade-in-up stagger-item">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 transition-hover button-hover">
            <div className="flex items-center gap-3 mb-4">
              <Icon.Robot className="w-6 h-6 text-blue-400" />
              <div>
                <h3 className="font-semibold">AI Workflow Documentation</h3>
                <p className="text-zinc-400 text-sm">Learn how to use AI prompts to generate similar courses</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="/workflow"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm color-transition button-hover"
              >
                C++ Pointers Workflow
              </a>
              <a
                href="/dsa-workflow"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm color-transition button-hover"
              >
                DSA Course Workflow
              </a>
              <a
                href="/course-system"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm color-transition button-hover"
              >
                Universal Course System
              </a>
              <a
                href="/personalization"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm color-transition button-hover"
              >
                Personalization Blueprint
              </a>
              <a
                href="/syllabus"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm color-transition button-hover"
              >
                Syllabus Upload
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-16 animate-fade-in-up">
        <div className="max-w-4xl mx-auto px-6 py-8 text-center text-zinc-500 text-sm">
          <p>Powered by OpenAI & YouTube API</p>
          <p className="mt-1">LearnWave © 2026</p>
        </div>
      </footer>
    </div>
  );
}
