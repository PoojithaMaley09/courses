'use client';

import { useState } from 'react';
import { Course } from '@/types/course';
import LessonCard from './LessonCard';
import { Icon } from './Icons';

interface CourseViewerProps {
  course: Course;
  onReset: () => void;
}

export default function CourseViewer({ course, onReset }: CourseViewerProps) {
  const [activeLesson, setActiveLesson] = useState<string | null>(course.lessons[0]?.id || null);

  const totalVideos = course.lessons.reduce((sum, lesson) => sum + lesson.youtubeVideos.length, 0);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Course Header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 mb-8">
        <div className="flex justify-between items-start mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            course.difficulty === 'beginner' ? 'bg-emerald-50 text-emerald-600' :
            course.difficulty === 'intermediate' ? 'bg-amber-50 text-amber-600' :
            'bg-amber-50 text-amber-600'
          }`}>
            {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
          </span>
          <button
            onClick={onReset}
            className="text-gray-500 hover:text-gray-900 flex items-center gap-2 text-sm"
          >
            <Icon.ArrowLeft className="w-4 h-4" />
            Create New Course
          </button>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{course.title}</h1>
        <p className="text-gray-900/90 text-base mb-8 leading-relaxed max-w-3xl">{course.description}</p>
        
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-4 py-2">
            <Icon.BookOpen className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-gray-400 text-xs uppercase">Lessons</p>
              <p className="text-gray-900 font-semibold">{course.lessons.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-4 py-2">
            <Icon.Video className="w-5 h-5 text-amber-600" />
            <div>
              <p className="text-gray-400 text-xs uppercase">Videos</p>
              <p className="text-gray-900 font-semibold">{totalVideos}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-4 py-2">
            <Icon.Clock className="w-5 h-5 text-amber-600" />
            <div>
              <p className="text-gray-400 text-xs uppercase">Duration</p>
              <p className="text-gray-900 font-semibold">{course.estimatedDuration}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Course Lessons</h2>
        {course.lessons.map((lesson, index) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            lessonNumber={index + 1}
            isActive={activeLesson === lesson.id}
            onToggle={() => setActiveLesson(activeLesson === lesson.id ? null : lesson.id)}
          />
        ))}
      </div>

      {/* Course Progress */}
      <div className="mt-12 bg-white border border-gray-200 rounded-xl p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Icon.ChartLine className="w-4 h-4 text-emerald-600" /> Course Summary
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-100 rounded-xl p-6 text-center border border-gray-300">
            <p className="text-4xl font-bold text-blue-600 mb-2">{course.lessons.length}</p>
            <p className="text-gray-500 text-sm font-medium">Total Lessons</p>
          </div>
          <div className="bg-gray-100 rounded-xl p-6 text-center border border-gray-300">
            <p className="text-4xl font-bold text-amber-600 mb-2">{totalVideos}</p>
            <p className="text-gray-500 text-sm font-medium">Video Resources</p>
          </div>
        </div>
      </div>
    </div>
  );
}
