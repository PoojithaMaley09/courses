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

  useEffect(() => {
    if (status !== 'authenticated') return;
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

  if (status === 'loading') return <HeroSection />;
  if (status !== 'authenticated') return <HeroSection />;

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

  if (viewMode === 'dsa-course') {
    return <DSACourseViewer course={dsaCompleteCourse} onBack={handleReset} />;
  }

  if (course && (viewMode === 'cpp-course' || viewMode === 'generated-course')) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <CourseViewer course={course} onReset={handleReset} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Icon.BookOpen className="w-5 h-5 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">LearnWave</h1>
            </div>
            <p className="text-gray-500 text-sm mt-1">Generate comprehensive educational courses with AI</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/syllabus" className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-2 rounded-lg transition-colors border border-blue-200 font-medium">
              <Icon.Upload className="w-3.5 h-3.5 inline mr-1" /> Upload Syllabus
            </a>
            <a href="/notion-templates" className="text-sm bg-white hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg transition-colors border border-gray-200">
              Notion Templates
            </a>
            <a href="/history" className="text-sm bg-white hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg transition-colors border border-gray-200">
              History
            </a>
            <a href="/dashboard" className="text-sm bg-white hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg transition-colors border border-gray-200">
              Dashboard
            </a>
            <button
              onClick={() => signOut({ redirect: true, callbackUrl: '/' })}
              className="text-sm bg-white hover:bg-red-50 text-red-600 px-3 py-2 rounded-lg transition-colors border border-gray-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-10">
        {error && (
          <div className="mb-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between text-sm">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                <Icon.Times className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <section className="mb-14">
          <CourseGeneratorForm onGenerate={handleGenerateCourse} isLoading={isLoading} />
        </section>

        {/* Featured Courses */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-5 text-gray-900">Featured Courses</h2>
          {loadingPopular ? (
            <div className="grid md:grid-cols-2 gap-5">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse shadow-sm">
                  <div className="h-5 bg-gray-200 rounded mb-4 w-1/2" />
                  <div className="h-16 bg-gray-100 rounded mb-4" />
                  <div className="h-9 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          ) : popularCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-5">
              {popularCourses.slice(0, 2).map((course) => (
                <div key={course.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-full font-medium border border-amber-200">TRENDING</span>
                      <h3 className="text-base font-semibold mt-2 text-gray-900">{course.topic}</h3>
                    </div>
                    <Icon.ChartLine className="w-5 h-5 text-amber-500" />
                  </div>
                  <p className="text-gray-500 text-sm mb-4">{course.language} &middot; Popular course</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600">{course.viewCount} Views</span>
                  </div>
                  <button className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm">
                    View Course
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
              <Icon.Lightbulb className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No featured courses yet. Complete some courses to see trending content here!</p>
            </div>
          )}
        </section>

        <LanguageCourseGrid />

        {/* AI Workflow Section */}
        <section className="mt-10">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Icon.Robot className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">AI Workflow Documentation</h3>
                <p className="text-gray-500 text-xs">Learn how to use AI prompts to generate similar courses</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { href: '/workflow', label: 'C++ Pointers Workflow' },
                { href: '/dsa-workflow', label: 'DSA Course Workflow' },
                { href: '/course-system', label: 'Universal Course System' },
                { href: '/personalization', label: 'Personalization Blueprint' },
                { href: '/syllabus', label: 'Syllabus Upload' },
              ].map((link) => (
                <a key={link.href} href={link.href} className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-600 transition-colors border border-gray-200">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-gray-400 text-sm">
          <p>Powered by OpenAI & YouTube API</p>
          <p className="mt-1">LearnWave &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}
