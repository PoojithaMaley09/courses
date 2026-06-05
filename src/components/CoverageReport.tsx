'use client';

import { Icon } from './Icons';

interface UncoveredTopic {
  number: number;
  topic: string;
  suggested: boolean;
}

interface CoverageStats {
  totalTopics: number;
  coveredTopics: number;
  uncoveredTopics: UncoveredTopic[];
  coveragePercentage: number;
}

interface CoverageReportProps {
  stats: CoverageStats;
}

export default function CoverageReport({ stats }: CoverageReportProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Content Coverage Analysis</h3>
        <p className="text-gray-500 text-sm">AI analyzed your syllabus and found videos for topics</p>
      </div>

      {/* Coverage Percentage */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-900 font-semibold">Coverage Rate</span>
          <span className="text-2xl font-bold text-emerald-600">{stats.coveragePercentage}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-green-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${stats.coveragePercentage}%` }}
          />
        </div>
        <p className="text-gray-500 text-sm mt-2">
          {stats.coveredTopics} out of {stats.totalTopics} topics covered
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-100 rounded-lg p-4 text-center border border-gray-300">
          <Icon.BookOpen className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats.totalTopics}</p>
          <p className="text-gray-500 text-xs mt-1">Total Topics</p>
        </div>
        <div className="bg-gray-100 rounded-lg p-4 text-center border border-gray-300">
          <Icon.CheckCircle className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats.coveredTopics}</p>
          <p className="text-gray-500 text-xs mt-1">Covered</p>
        </div>
        <div className="bg-gray-100 rounded-lg p-4 text-center border border-gray-300">
          <Icon.ExclamationCircle className="w-6 h-6 text-amber-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats.uncoveredTopics.length}</p>
          <p className="text-gray-500 text-xs mt-1">Needs Coverage</p>
        </div>
      </div>

      {/* Uncovered Topics */}
      {stats.uncoveredTopics.length > 0 && (
        <div>
          <h4 className="text-gray-900 font-semibold mb-3 flex items-center gap-2">
            <Icon.ExclamationCircle className="w-4 h-4 text-amber-600" />
            Topics Needing Video Coverage ({stats.uncoveredTopics.length})
          </h4>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <p className="text-amber-600 text-sm">
            AI couldn't find suitable videos for these topics. Consider these options:
          </p>
          <ul className="mt-3 space-y-2 text-sm text-orange-200">
            <li>• Search manually on YouTube for alternative videos</li>
            <li>• Provide more specific topic names or keywords</li>
            <li>• Consider creating custom video content for these topics</li>
          </ul>
        </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {stats.uncoveredTopics.map((topic) => (
              <div
                key={topic.number}
                className="flex items-start gap-3 bg-gray-50 rounded-lg p-3 text-sm"
              >
                <span className="text-amber-600 font-semibold shrink-0 w-6">{topic.number}.</span>
                <span className="text-gray-700">{topic.topic}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.uncoveredTopics.length === 0 && (
        <div className="bg-emerald-50 border border-green-700/50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Icon.CheckCircle className="w-6 h-6 text-emerald-600" />
            <div>
              <p className="text-emerald-600 font-semibold">Perfect Coverage!</p>
              <p className="text-green-200 text-sm">All topics in your syllabus have video resources available.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
