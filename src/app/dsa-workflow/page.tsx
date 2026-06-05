'use client';

import Link from 'next/link';
import { dsaCurriculum, dsaAIWorkflow } from '@/data/dsa-curriculum';
import { Icon } from '@/components/Icons';

export default function DSAWorkflowPage() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Link href="/" className="text-gray-500 hover:text-gray-900 text-sm mb-2 inline-flex items-center gap-1.5">
            <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Icon.Sitemap className="w-7 h-7 text-blue-600" />
            DSA Course AI Workflow
          </h1>
          <p className="text-gray-500 mt-2">
            Complete guide to generating comprehensive DSA courses using AI prompts - aligned with TakeUForward & top university curricula
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Overview Stats */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.ChartLine className="w-5 h-5 text-emerald-600" />
            Course Overview
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-gray-400 text-sm flex items-center gap-1.5">
                <Icon.Folder className="w-3.5 h-3.5" /> Total Chapters
              </p>
              <p className="text-2xl font-bold">{dsaCurriculum.chapters.length}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-gray-400 text-sm flex items-center gap-1.5">
                <Icon.BookOpen className="w-3.5 h-3.5" /> Total Lessons
              </p>
              <p className="text-2xl font-bold">{dsaCurriculum.totalLessons}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-gray-400 text-sm flex items-center gap-1.5">
                <Icon.Code className="w-3.5 h-3.5" /> Languages
              </p>
              <p className="text-2xl font-bold">{dsaCurriculum.languages.length}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-gray-400 text-sm flex items-center gap-1.5">
                <Icon.Clock className="w-3.5 h-3.5" /> Est. Time
              </p>
              <p className="text-2xl font-bold">200+ hrs</p>
            </div>
          </div>
        </section>

        {/* TakeUForward Alignment */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.GraduationCap className="w-5 h-5 text-purple-600" />
            Curriculum Alignment
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium flex items-center gap-2">
                <Icon.ExternalLink className="w-4 h-4 text-blue-600" />
                TakeUForward (Striver&apos;s SDE Sheet)
              </h3>
              <p className="text-gray-500 text-sm mt-2">
                Course aligned with TakeUForward&apos;s comprehensive DSA curriculum covering all topics 
                required for top tech company interviews at Google, Amazon, Microsoft, and Meta.
              </p>
              <a 
                href="https://takeuforward.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-300 text-sm mt-3 inline-flex items-center gap-1"
              >
                Visit TakeUForward <Icon.ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium flex items-center gap-2">
                <Icon.Building className="w-4 h-4 text-emerald-600" />
                University Alignment
              </h3>
              <p className="text-gray-500 text-sm mt-2">
                Curriculum follows CS core requirements from MIT, Stanford, CMU, and Berkeley 
                undergraduate programs for data structures and algorithms.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {['MIT 6.006', 'Stanford CS161', 'CMU 15-451', 'Berkeley CS61B'].map(course => (
                  <span key={course} className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-700">
                    {course}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Workflow Steps */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Icon.Rocket className="w-5 h-5 text-amber-600" />
            AI Workflow Steps
          </h2>
          <div className="space-y-6">
            {dsaAIWorkflow.steps.map((step) => (
              <div key={step.step} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <span className="text-2xl font-bold text-gray-400 bg-gray-100 w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
                    {step.step}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium flex items-center gap-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-500 text-sm mt-1 flex items-center gap-1.5">
                      <Icon.Terminal className="w-3.5 h-3.5" /> Tool: {step.tool}
                    </p>
                    
                    {/* Prompt */}
                    <div className="mt-4">
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs bg-blue-900/50 text-blue-600 px-2 py-1 rounded flex items-center gap-1">
                            <Icon.Code className="w-3 h-3" /> Prompt
                          </span>
                          <button
                            onClick={() => navigator.clipboard.writeText(step.prompt)}
                            className="text-xs text-gray-400 hover:text-gray-900 flex items-center gap-1"
                          >
                            <Icon.Copy className="w-3 h-3" /> Copy
                          </button>
                        </div>
                        <pre className="text-sm text-emerald-600 whitespace-pre-wrap font-mono">
                          {step.prompt}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Complete Curriculum */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Icon.List className="w-5 h-5 text-cyan-400" />
            Complete Curriculum Map
          </h2>
          <div className="space-y-4">
            {dsaCurriculum.chapters.map((chapter) => (
              <div key={chapter.number} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-sm flex items-center gap-1">
                        <Icon.Folder className="w-3 h-3" /> Chapter {chapter.number}
                      </span>
                      {chapter.takeUForwardRef && (
                        <span className="text-xs bg-purple-900/50 text-purple-600 px-2 py-0.5 rounded">
                          {chapter.takeUForwardRef}
                        </span>
                      )}
                    </div>
                    <h3 className="font-medium mt-1">{chapter.title}</h3>
                  </div>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                    <Icon.BookOpen className="w-3 h-3" /> {chapter.lessons.length} lessons
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {chapter.lessons.map((lesson, idx) => (
                    <span 
                      key={idx} 
                      className="text-xs bg-gray-100/50 text-gray-500 px-2 py-1 rounded"
                    >
                      {lesson}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Supported Languages */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.LaptopCode className="w-5 h-5 text-amber-600" />
            Supported Programming Languages
          </h2>
          <p className="text-gray-500 text-sm mb-4">
            All code examples are provided in these {dsaCurriculum.languages.length} programming languages with idiomatic implementations.
          </p>
          <div className="flex flex-wrap gap-2">
            {dsaCurriculum.languages.map((lang) => (
              <span 
                key={lang} 
                className="text-sm bg-white border border-gray-200 px-3 py-1.5 rounded hover:border-gray-300 transition-colors"
              >
                {lang}
              </span>
            ))}
          </div>
        </section>

        {/* Platform Recommendations */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.Cog className="w-5 h-5 text-gray-500" />
            Recommended AI Platforms
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {dsaAIWorkflow.platforms.map((platform) => (
              <div 
                key={platform.name} 
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <h3 className="font-medium flex items-center gap-2">
                  <Icon.Star className="w-4 h-4 text-amber-600" />
                  {platform.name}
                </h3>
                <p className="text-gray-500 text-sm mt-1">{platform.bestFor}</p>
                <p className="text-xs text-gray-400 mt-2">{platform.features}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Validation Checklist */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.ClipboardCheck className="w-5 h-5 text-emerald-600" />
            Quality Validation Checklist
          </h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="space-y-3">
              {Object.entries(dsaAIWorkflow.validation).map(([key, value]) => (
                <label key={key} className="flex items-start gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    className="mt-1 w-4 h-4 rounded border-gray-300 bg-gray-100 text-gray-900 focus:ring-0"
                  />
                  <span className="text-gray-700 group-hover:text-gray-900 transition-colors">
                    <strong className="text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</strong> {value}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Master Prompt */}
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Icon.Rocket className="w-5 h-5 text-red-400" />
            Master Course Generation Prompt
          </h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500 flex items-center gap-2">
                <Icon.Info className="w-4 h-4" />
                Complete AI Prompt for DSA Course Generation
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(dsaAIWorkflow.masterPrompt)}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors flex items-center gap-1.5"
              >
                <Icon.Copy className="w-3.5 h-3.5" /> Copy Prompt
              </button>
            </div>
            <pre className="text-sm text-emerald-600 whitespace-pre-wrap font-mono max-h-125 overflow-y-auto">
              {dsaAIWorkflow.masterPrompt}
            </pre>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-gray-400 text-sm">
          <p className="flex items-center justify-center gap-2">
            <Icon.Code className="w-4 h-4" />
            LearnWave - DSA Workflow Documentation
          </p>
          <div className="mt-2 flex justify-center gap-4">
            <Link href="/" className="hover:text-gray-900 flex items-center gap-1">
              <Icon.Home className="w-3 h-3" /> Home
            </Link>
            <Link href="/workflow" className="hover:text-gray-900 flex items-center gap-1">
              <Icon.Memory className="w-3 h-3" /> C++ Pointers Workflow
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
