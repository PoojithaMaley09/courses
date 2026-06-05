'use client';

import Link from 'next/link';
import { personalizedCourseSystem } from '@/data/personalized-course-system';
import { Icon } from '@/components/Icons';

export default function PersonalizationPage() {
  const data = personalizedCourseSystem;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Link href="/" className="text-gray-500 hover:text-gray-900 text-sm mb-2 inline-flex items-center gap-1.5">
            <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Icon.User className="w-7 h-7 text-blue-600" />
            {data.title}
          </h1>
          <p className="text-gray-500 mt-2">{data.summary}</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Icon.Lock className="w-5 h-5 text-emerald-600" /> Authentication & Profiles
          </h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <p className="text-gray-500">Providers</p>
              <p>{data.auth.providers.join(', ')}</p>
            </div>
            <div>
              <p className="text-gray-500">Session Model</p>
              <p>{data.auth.session}</p>
            </div>
            <div>
              <p className="text-gray-500">Profile Fields</p>
              <p>{data.auth.profile.fields.join(', ')}</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Icon.Database className="w-5 h-5 text-purple-600" /> Database Architecture
          </h2>
          <div className="space-y-4">
            {data.database.tables.map((table) => (
              <div key={table.name} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium flex items-center gap-2">
                    <Icon.Table className="w-4 h-4 text-gray-500" /> {table.name}
                  </h3>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">{data.database.engine}</span>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {table.fields.join(' · ')}
                </div>
                {table.indexes && table.indexes.length > 0 && (
                  <div className="mt-2 text-[11px] text-gray-400">
                    Indexes: {table.indexes.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Icon.ChartLine className="w-4 h-4 text-emerald-600" /> Progress Dashboard
            </h3>
            <p className="text-gray-500 text-sm">{data.progressDashboard.components.join(' • ')}</p>
            <p className="text-gray-400 text-xs mt-2">Metrics: {data.progressDashboard.metrics.join(', ')}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Icon.ListOl className="w-4 h-4 text-amber-600" /> Syllabus Playlist Generation
            </h3>
            <p className="text-gray-500 text-sm">Inputs: {data.syllabusIngestion.inputs.join(', ')}</p>
            <p className="text-gray-500 text-sm mt-1">Outputs: {data.syllabusIngestion.outputs.join(', ')}</p>
            <p className="text-gray-400 text-xs mt-2">Coverage target: {data.syllabusIngestion.coverageTarget}</p>
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Icon.Star className="w-5 h-5 text-amber-600" /> Recommendations
          </h2>
          <p className="text-gray-500 text-sm">Signals: {data.recommendations.signals.join(', ')}</p>
          <p className="text-gray-400 text-xs mt-2">Indicators: {data.recommendations.cardIndicators.join(', ')}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Icon.Code className="w-5 h-5 text-blue-600" /> Prompt Library
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {Object.entries(data.prompts).map(([key, prompt]) => (
              <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 capitalize">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <button
                    onClick={() => navigator.clipboard.writeText(prompt)}
                    className="text-xs text-gray-400 hover:text-gray-900 flex items-center gap-1"
                  >
                    <Icon.Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
                <pre className="text-sm text-emerald-600 whitespace-pre-wrap font-mono">
                  {prompt}
                </pre>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-gray-400 text-sm">
          <p className="flex items-center justify-center gap-2">
            <Icon.Shield className="w-4 h-4" />
            LearnWave - Personalization Blueprint
          </p>
        </div>
      </footer>
    </div>
  );
}
