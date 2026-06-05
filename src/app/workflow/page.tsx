'use client';

import { useState } from 'react';
import { aiWorkflowPrompts } from '@/data/cpp-pointers-course';
import { Icon } from '@/components/Icons';

export default function AIWorkflowPage() {
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const copyToClipboard = (text: string, name: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPrompt(name);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  const workflowSteps = [
    {
      step: 1,
      title: 'Course Structure Generation',
      tool: 'ChatGPT-4 or Claude',
      description: 'Generate the 3-lesson course outline with learning objectives',
      prompt: aiWorkflowPrompts.step1_courseStructure,
      example: 'Replace [TOPIC] with "C++ Pointers" or any other topic',
    },
    {
      step: 2,
      title: 'YouTube Video Curation',
      tool: 'ChatGPT-4 with browsing OR manual search',
      description: 'Find 2-3 relevant videos per lesson from quality educational channels',
      prompt: aiWorkflowPrompts.step2_videoSearch,
      example: 'Replace [SPECIFIC CONCEPT] with "pointer declaration syntax" and [LEARNING OBJECTIVE] with "Understand what pointers are and how to declare them"',
    },
    {
      step: 3,
      title: 'Quiz Generation',
      tool: 'ChatGPT-4 or Claude',
      description: 'Create 5-10 mixed-format quiz questions per lesson',
      prompt: aiWorkflowPrompts.step3_quizGeneration,
      example: 'Include the video titles so questions can reference specific content',
    },
    {
      step: 4,
      title: 'Quality Assurance',
      tool: 'ChatGPT-4 or Claude',
      description: 'Review and validate all quiz questions for accuracy and difficulty',
      prompt: aiWorkflowPrompts.step4_qualityCheck,
      example: 'Paste your generated quiz questions for review',
    },
    {
      step: 5,
      title: 'Video Validation',
      tool: 'Manual check or automation script',
      description: 'Verify all YouTube videos are still available and relevant',
      prompt: aiWorkflowPrompts.step5_videoValidation,
      example: 'Run before course launch and periodically after',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <a href="/" className="text-blue-600 hover:text-blue-300 text-sm mb-4 inline-flex items-center gap-1.5">
            <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
          </a>
          <h1 className="text-4xl font-bold text-gray-900 mb-4 flex items-center justify-center gap-2">
            <Icon.Robot className="w-7 h-7 text-blue-600" /> AI Course Building Workflow
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Step-by-step guide with exact prompts to use at each stage of AI-powered course creation.
            Copy these prompts directly into ChatGPT or Claude.
          </p>
        </div>

        {/* Overview */}
        <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Icon.List className="w-5 h-5 text-blue-600" /> Workflow Overview
          </h2>
          <div className="grid md:grid-cols-5 gap-4">
            {workflowSteps.map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-gray-900 font-bold mx-auto mb-2">
                  {step.step}
                </div>
                <p className="text-sm text-gray-300">{step.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Steps */}
        <div className="space-y-6">
          {workflowSteps.map((step) => (
            <div key={step.step} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <div className="p-6 border-b border-gray-800">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-gray-900 font-bold text-sm">
                        {step.step}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                    </div>
                    <p className="text-gray-400">{step.description}</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-900/50 text-purple-300 rounded-full text-sm">
                    {step.tool}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-400 uppercase">Prompt to Use:</h4>
                  <button
                    onClick={() => copyToClipboard(step.prompt, `step-${step.step}`)}
                    className={`px-3 py-1 rounded text-sm transition-colors ${
                      copiedPrompt === `step-${step.step}`
                        ? 'bg-green-600 text-gray-900'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    }`}
                  >
                    {copiedPrompt === `step-${step.step}` ? (
                      <span className="flex items-center gap-1">
                        <Icon.Check className="w-3 h-3" /> Copied!
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Icon.Copy className="w-3 h-3" /> Copy Prompt
                      </span>
                    )}
                  </button>
                </div>
                <pre className="bg-gray-800 p-4 rounded-lg overflow-x-auto text-sm text-green-300 whitespace-pre-wrap">
                  {step.prompt}
                </pre>
                <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-700/50 rounded-lg">
                  <p className="text-yellow-300 text-sm flex items-start gap-2">
                    <Icon.Lightbulb className="w-4 h-4 mt-0.5" />
                    <span><strong>Tip:</strong> {step.example}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Best Practices */}
        <div className="mt-12 bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Icon.CheckCircle className="w-5 h-5 text-emerald-600" /> Best Practices & Edge Cases
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Video Validation</h3>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600">•</span>
                  Always verify video links before course launch
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600">•</span>
                  YouTube videos may become unavailable - have backups
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600">•</span>
                  Check video upload dates for outdated content
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600">•</span>
                  Prioritize channels with consistent content
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Quiz Quality</h3>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-amber-600">•</span>
                  Manually review ALL code examples for syntax errors
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600">•</span>
                  Test code snippets in a compiler before publishing
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600">•</span>
                  Ensure difficulty progression (beginner → advanced)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600">•</span>
                  Avoid ambiguous or trick questions
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Learning Objectives</h3>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  Each lesson should have ONE clear, measurable objective
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  Videos must directly support the objective
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  Quiz questions must test the objective
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  Use action verbs: "Understand", "Apply", "Create"
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Audience Considerations</h3>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  Include basic questions for complete beginners
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  Add challenging questions for undergraduates
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  Explanations should teach, not just confirm
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  Reference video timestamps in explanations
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Platform Integration */}
        <div className="mt-8 bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Icon.Cog className="w-5 h-5 text-gray-700" /> Platform Integration Options
          </h2>
          <p className="text-gray-400 mb-4">
            After generating content with AI, assemble your course on one of these platforms:
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Teachable</h3>
              <p className="text-gray-400 text-sm">Best for selling courses. Supports video embedding and quizzes.</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Moodle</h3>
              <p className="text-gray-400 text-sm">Open-source LMS. Great for academic institutions with full quiz support.</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Notion + Typeform</h3>
              <p className="text-gray-400 text-sm">Lightweight option. Notion for content, Typeform for quizzes.</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>LearnWave Workflow Guide</p>
        </footer>
      </div>
    </div>
  );
}
