'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';

interface NotionTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  emoji: string;
  color: string;
  tags: string[];
  notionUrl: string;
  preview: string[];
  popular?: boolean;
}

const templates: NotionTemplate[] = [
  {
    id: 'cornell-notes',
    title: 'Cornell Note-Taking System',
    description: 'The gold standard for lecture notes. Cues, notes, and summary sections to maximise retention and recall.',
    category: 'Study & Notes',
    emoji: '📝',
    color: 'from-blue-600 to-blue-800',
    tags: ['Lectures', 'Note-taking', 'Review'],
    notionUrl: 'https://www.notion.so/templates/cornell-notes',
    preview: ['Cue column for questions', 'Notes section for detail', 'Summary at bottom', 'Review checklist'],
    popular: true,
  },
  {
    id: 'lecture-notes',
    title: 'Lecture Notes Hub',
    description: 'One place for all class notes. Linked databases per subject with date, topic, and key concept tagging.',
    category: 'Study & Notes',
    emoji: '🎓',
    color: 'from-indigo-600 to-indigo-800',
    tags: ['Lectures', 'Subjects', 'Organisation'],
    notionUrl: 'https://www.notion.so/templates/lecture-notes',
    preview: ['Subject-linked databases', 'Date & topic tagging', 'Key concept highlights', 'Quick search'],
  },
  {
    id: 'flashcard-system',
    title: 'Spaced Repetition Flashcards',
    description: 'Digital flashcard system with confidence tracking. Schedule reviews and never forget what you learned.',
    category: 'Study & Notes',
    emoji: '🃏',
    color: 'from-violet-600 to-violet-800',
    tags: ['Flashcards', 'Memory', 'Review'],
    notionUrl: 'https://www.notion.so/templates/flashcards',
    preview: ['Front / back card layout', 'Confidence rating 1–5', 'Due-date tracker', 'Progress stats'],
    popular: true,
  },
  {
    id: 'reading-notes',
    title: 'Book & Paper Reading Notes',
    description: 'Capture key ideas, quotes, and insights from textbooks and papers, all linked to your courses.',
    category: 'Study & Notes',
    emoji: '📚',
    color: 'from-sky-600 to-sky-800',
    tags: ['Reading', 'Research', 'Books'],
    notionUrl: 'https://www.notion.so/templates/reading-notes',
    preview: ['Author & publication info', 'Key quotes database', 'Personal insights', 'Action items'],
  },
  {
    id: 'weekly-planner',
    title: 'Student Weekly Planner',
    description: 'Time-blocked calendar, priority task list, and daily habit tracker all in one clean weekly view.',
    category: 'Time Management',
    emoji: '📅',
    color: 'from-emerald-600 to-emerald-800',
    tags: ['Planning', 'Weekly', 'Habits'],
    notionUrl: 'https://www.notion.so/templates/weekly-planner',
    preview: ['Time-block calendar', 'Priority task list', 'Daily habit tracker', 'Week reflection'],
    popular: true,
  },
  {
    id: 'assignment-tracker',
    title: 'Assignment & Deadline Tracker',
    description: 'Never miss a deadline. Track assignments across subjects with status, due dates, and grade targets.',
    category: 'Time Management',
    emoji: '📋',
    color: 'from-teal-600 to-teal-800',
    tags: ['Assignments', 'Deadlines', 'Grades'],
    notionUrl: 'https://www.notion.so/templates/assignment-tracker',
    preview: ['Multi-subject view', 'Todo/Doing/Done board', 'Deadline calendar', 'Grade calculator'],
    popular: true,
  },
  {
    id: 'exam-prep',
    title: 'Exam Preparation Planner',
    description: 'Topic checklists, practice test logs, and countdown timers. Everything for focused exam revision.',
    category: 'Time Management',
    emoji: '📊',
    color: 'from-green-600 to-green-800',
    tags: ['Exams', 'Revision', 'Countdown'],
    notionUrl: 'https://www.notion.so/templates/exam-prep',
    preview: ['Topic coverage checklist', 'Practice test log', 'Weak areas tracker', 'Exam countdown'],
  },
  {
    id: 'semester-overview',
    title: 'Semester Master Planner',
    description: "Birds-eye view of your entire semester — all courses, exams, projects, and dates on one dashboard.",
    category: 'Time Management',
    emoji: '🗓️',
    color: 'from-lime-600 to-lime-800',
    tags: ['Semester', 'Overview', 'Planning'],
    notionUrl: 'https://www.notion.so/templates/semester-planner',
    preview: ['All-courses overview', 'Exam timeline', 'Project milestones', 'GPA tracker'],
  },
  {
    id: 'research-paper',
    title: 'Research Paper Workspace',
    description: 'Full research workflow — literature review, outline, drafting, citations, and revision in one place.',
    category: 'Projects & Research',
    emoji: '🔬',
    color: 'from-purple-600 to-purple-800',
    tags: ['Research', 'Writing', 'Citations'],
    notionUrl: 'https://www.notion.so/templates/research-paper',
    preview: ['Literature review table', 'Paper outline builder', 'Citation manager', 'Draft versions'],
    popular: true,
  },
  {
    id: 'group-project',
    title: 'Group Project Collaboration',
    description: 'Task delegation, meeting notes, shared resources, and a Kanban progress board for teams.',
    category: 'Projects & Research',
    emoji: '👥',
    color: 'from-fuchsia-600 to-fuchsia-800',
    tags: ['Group Work', 'Collaboration', 'Tasks'],
    notionUrl: 'https://www.notion.so/templates/group-project',
    preview: ['Member task assignments', 'Meeting notes log', 'Shared file links', 'Kanban board'],
  },
  {
    id: 'thesis-tracker',
    title: 'Thesis / Dissertation Tracker',
    description: 'Chapter-by-chapter progress, supervisor feedback, bibliography and word-count goals all tracked.',
    category: 'Projects & Research',
    emoji: '📜',
    color: 'from-pink-600 to-pink-800',
    tags: ['Thesis', 'Dissertation', 'Writing'],
    notionUrl: 'https://www.notion.so/templates/thesis-tracker',
    preview: ['Chapter progress tracker', 'Supervisor meetings', 'Bibliography database', 'Word count goals'],
  },
  {
    id: 'skill-tracker',
    title: 'Programming Skills Tracker',
    description: "Log languages, frameworks, and concepts you're learning. Set goals and track practice hours.",
    category: 'Personal Development',
    emoji: '💻',
    color: 'from-orange-600 to-orange-800',
    tags: ['Skills', 'Programming', 'Goals'],
    notionUrl: 'https://www.notion.so/templates/skill-tracker',
    preview: ['Language proficiency ratings', 'Learning milestones', 'Practice hour log', 'Project portfolio'],
    popular: true,
  },
  {
    id: 'internship-tracker',
    title: 'Internship & Job Application Tracker',
    description: 'Manage your job hunt — companies, applications, interview stages, and follow-up actions.',
    category: 'Personal Development',
    emoji: '💼',
    color: 'from-amber-600 to-amber-800',
    tags: ['Jobs', 'Internships', 'Career'],
    notionUrl: 'https://www.notion.so/templates/job-tracker',
    preview: ['Application status pipeline', 'Company research notes', 'Interview prep questions', 'Offer comparison'],
  },
];

const categories = ['All', 'Study & Notes', 'Time Management', 'Projects & Research', 'Personal Development'];

const categoryColors: Record<string, string> = {
  'Study & Notes': 'bg-blue-900/40 text-blue-300 border-blue-800/60',
  'Time Management': 'bg-emerald-900/40 text-emerald-300 border-emerald-800/60',
  'Projects & Research': 'bg-purple-900/40 text-purple-300 border-purple-800/60',
  'Personal Development': 'bg-orange-900/40 text-orange-300 border-orange-800/60',
};

export default function NotionTemplatesPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = templates.filter((t) => {
    const matchCat = activeCategory === 'All' || t.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const handleCopy = (template: NotionTemplate) => {
    navigator.clipboard.writeText(template.notionUrl).then(() => {
      setCopiedId(template.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors">
              <Icon.ChevronLeft className="w-4 h-4" /> Dashboard
            </Link>
            <span className="text-zinc-700">/</span>
            <span className="text-sm font-medium">Notion Templates</span>
          </div>
          <a
            href="https://www.notion.so/templates/category/education"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            All Notion Templates <Icon.AngleRight className="w-3 h-3" />
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/40 via-transparent to-purple-950/30 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs text-zinc-400 mb-6">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            {templates.length} free templates
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-4">
            Study Smarter<br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              with Notion
            </span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Free, ready-to-duplicate templates built for students. One click to add any template to your Notion workspace.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setSearchQuery(''); }}
                className={`px-3.5 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-white text-black font-medium'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                {cat === 'All' ? 'All Templates' : cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-24 text-zinc-500">
            No templates match &quot;{searchQuery}&quot;
            <br />
            <button onClick={() => setSearchQuery('')} className="mt-3 text-sm text-zinc-500 hover:text-white underline">
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((t) => (
              <TemplateCard key={t.id} template={t} onCopy={handleCopy} copiedId={copiedId} />
            ))}
          </div>
        )}

        <div className="mt-20 pt-10 border-t border-zinc-800">
          <h2 className="text-2xl font-bold text-center mb-2">How it works</h2>
          <p className="text-zinc-500 text-center text-sm mb-10">Add any template to your Notion workspace in 30 seconds</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { n: '01', emoji: '👆', title: 'Click Open in Notion', desc: 'Opens the template directly in the Notion gallery.' },
              { n: '02', emoji: '📋', title: 'Duplicate to workspace', desc: 'Hit "Get template" or "Duplicate" to add it to your account.' },
              { n: '03', emoji: '✏️', title: 'Customise & go', desc: 'Add your course info, rename sections, and start studying.' },
            ].map((step) => (
              <div key={step.n} className="relative bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <div className="absolute top-4 right-5 text-zinc-800 font-black text-3xl select-none">{step.n}</div>
                <div className="text-3xl mb-4">{step.emoji}</div>
                <h3 className="font-semibold mb-1">{step.title}</h3>
                <p className="text-zinc-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-blue-800/50 bg-gradient-to-r from-blue-950/50 to-purple-950/30 p-6">
          <div className="flex items-start gap-4">
            <span className="text-3xl">💡</span>
            <div>
              <p className="font-semibold mb-1">Pro tip — Connect LearnWave with Notion</p>
              <p className="text-zinc-400 text-sm leading-relaxed">
                After generating a course on LearnWave, copy lesson content into the{' '}
                <span className="text-white font-medium">Cornell Note-Taking</span> or{' '}
                <span className="text-white font-medium">Lecture Notes Hub</span> templates to build a permanent, searchable knowledge base.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateCard({
  template,
  onCopy,
  copiedId,
}: {
  template: NotionTemplate;
  onCopy: (t: NotionTemplate) => void;
  copiedId: string | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const copied = copiedId === template.id;
  const catColor = categoryColors[template.category] || '';

  return (
    <div className="group flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all">
      <div className={`h-1 bg-gradient-to-r ${template.color}`} />
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <span className="text-3xl leading-none">{template.emoji}</span>
          <div className="flex items-center gap-2">
            {template.popular && (
              <span className="text-xs bg-yellow-900/50 text-yellow-400 border border-yellow-800/50 px-2 py-0.5 rounded-full">Popular</span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full border ${catColor}`}>{template.category}</span>
          </div>
        </div>
        <h3 className="font-semibold text-white text-base mb-1.5">{template.title}</h3>
        <p className="text-zinc-400 text-sm leading-relaxed flex-1">{template.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {template.tags.map((tag) => (
            <span key={tag} className="text-xs bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full">{tag}</span>
          ))}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
        >
          <Icon.ChevronDown className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          {expanded ? 'Hide details' : "What's included"}
        </button>
        {expanded && (
          <ul className="mt-2 space-y-1.5 pl-1">
            {template.preview.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-zinc-400">
                <Icon.CheckCircle className="w-3 h-3 text-green-500 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="px-5 pb-5 flex gap-2">
        <a
          href={template.notionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-2.5 bg-white hover:bg-zinc-100 text-black text-sm font-semibold rounded-xl text-center transition-colors"
        >
          Open in Notion
        </a>
        <button
          onClick={() => onCopy(template)}
          title={copied ? 'Copied!' : 'Copy link'}
          className={`px-3 py-2.5 rounded-xl text-sm transition-all ${
            copied
              ? 'bg-green-900/50 text-green-400 border border-green-800/50'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white'
          }`}
        >
          {copied ? (
            <Icon.CheckCircle className="w-4 h-4" />
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2-2v8a2 2 0 002 2z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
