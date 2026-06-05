'use client';

import Link from 'next/link';
import { Icon } from '@/components/Icons';

export default function HeroSection() {
  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {/* Navigation */}
      <header className="w-full border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon.BookOpen className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">LearnWave</h1>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/auth/signin"
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors font-medium text-sm"
            >
              Sign in
            </a>
            <a
              href="/auth/signup"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Get Started Free
            </a>
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <main className="max-w-4xl mx-auto text-center flex-1 px-6 pt-20 pb-12">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-xs text-blue-600 font-medium mb-6">
            <Icon.Bolt className="w-3 h-3" />
            AI-Powered Study Plans
          </div>
          <h2 className="text-4xl md:text-6xl font-bold mb-5 text-gray-900 tracking-tight leading-tight">
            Turn any syllabus into<br />a study plan with videos
          </h2>
          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto">
            Upload your syllabus, extract topics instantly, and get the most-viewed YouTube videos for each unit — all in 30 seconds.
          </p>
        </div>

        {/* Feature pills */}
        <div className="grid sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10">
          {[
            { title: '30s setup', desc: 'Generate a course map from any topic or syllabus' },
            { title: 'OCR + parsing', desc: 'Extract units from PDF, DOCX, and images' },
            { title: 'Top videos', desc: 'Ranked by relevance and YouTube view count' },
          ].map((f) => (
            <div key={f.title} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5">
              <p className="text-gray-900 font-semibold text-sm">{f.title}</p>
              <p className="text-gray-500 text-xs mt-0.5">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-20">
          <Link
            href="/auth/signup"
            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
          >
            <Icon.Plus className="w-4 h-4" />
            Start Learning Free
          </Link>
          <Link
            href="/auth/signin"
            className="px-8 py-3.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <Icon.User className="w-4 h-4" />
            I have an account
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {[
            {
              icon: <Icon.Bolt className="w-7 h-7 text-amber-500" />,
              title: 'AI-Powered',
              description: 'Build unit-wise learning plans with AI-generated structure and quizzes',
            },
            {
              icon: <Icon.BookOpen className="w-7 h-7 text-blue-600" />,
              title: 'Comprehensive',
              description: 'From beginner fundamentals to advanced interview-style preparation',
            },
            {
              icon: <Icon.Bullseye className="w-7 h-7 text-emerald-500" />,
              title: 'Goal-Oriented',
              description: 'Focus only on your syllabus topics and exam-relevant outcomes',
            },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-sm transition-all text-left">
              <div className="mb-3">{feature.icon}</div>
              <h3 className="text-base font-semibold mb-1.5 text-gray-900">{feature.title}</h3>
              <p className="text-gray-500 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <p className="text-gray-400 text-sm mb-4">Trusted by learners worldwide</p>
          <div className="flex flex-wrap justify-center gap-6 text-gray-500 text-sm">
            {['AI-Powered Learning', 'Community Driven', '100% Free & Open Source'].map((item) => (
              <div key={item} className="flex items-center gap-1.5">
                <Icon.CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center text-gray-400 text-sm">
          <p>&copy; 2026 LearnWave. Build your future with AI-powered learning.</p>
        </div>
      </footer>
    </div>
  );
}
