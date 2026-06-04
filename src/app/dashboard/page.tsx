 'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Icon } from '@/components/Icons';
import InteractiveHeatmap from '@/components/InteractiveHeatmap';
import { useToast } from '@/components/ui/ToastProvider';

type RecentSyllabus = {
  id: string;
  institutionName: string;
  courseCode: string | null;
  semester: string | null;
  uploadedAt: string;
};

const buildSyllabusSearchHref = (institution?: string | null, courseCode?: string | null, semester?: string | null) => {
  const params = new URLSearchParams();
  if (institution) params.set('institution', institution);
  if (courseCode) params.set('courseCode', courseCode);
  if (semester) params.set('semester', semester);
  const query = params.toString();
  return query ? `/syllabus?${query}` : '/syllabus';
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const { showToast } = useToast();
  const [completedLessons, setCompletedLessons] = useState(0);
  const [heatmap, setHeatmap] = useState<Array<{ date: string; count: number }>>([]);
  const [recentSyllabi, setRecentSyllabi] = useState<RecentSyllabus[]>([]);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let cancelled = false;

    const loadDashboardData = async () => {
      try {
        const [summaryResponse, heatResponse, syllabusResponse] = await Promise.all([
          fetch('/api/progress/summary'),
          fetch('/api/progress/heatmap'),
          fetch('/api/syllabus/list'),
        ]);

        const [summary, heat, syllabi] = await Promise.all([
          summaryResponse.json().catch(() => ({})),
          heatResponse.json().catch(() => ({})),
          syllabusResponse.json().catch(() => ({})),
        ]);

        if (cancelled) return;

        setCompletedLessons(summary.completedLessons || 0);
        setHeatmap(heat.data || []);
        setRecentSyllabi(Array.isArray(syllabi.items) ? syllabi.items.slice(0, 3) : []);
      } catch {
        if (cancelled) return;
        setDbError('Failed to load dashboard data.');
        showToast('Failed to load dashboard data', 'error');
      }
    };

    loadDashboardData();

    return () => {
      cancelled = true;
    };
  }, [showToast, status]);

  const latestSyllabus = recentSyllabi[0];

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-sm text-zinc-400">Loading dashboard…</div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center max-w-md">
          <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
          <p className="text-zinc-400 text-sm mb-4">
            Sign in to see your personalized dashboard and learning heatmap.
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg font-medium"
          >
            <Icon.User className="w-4 h-4" /> Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur animate-fade-in-down">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="text-zinc-500 hover:text-white text-sm mb-3 inline-flex items-center gap-1.5 transition-hover">
              <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
            </Link>
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2">
                <Icon.ChartLine className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
                <p className="text-zinc-400 mt-1">
                  A clean snapshot of your progress, syllabus searches, and recent study activity.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut({ redirect: true, callbackUrl: '/' })}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 rounded-lg font-medium color-transition button-hover flex items-center gap-2"
          >
            <Icon.ArrowRight className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-8">
        {dbError && (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 text-sm text-red-200 animate-fade-in-up">
            {dbError}
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-950 to-zinc-900 p-6 shadow-2xl shadow-black/30 animate-fade-in-up">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Welcome back</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                  {session?.user?.name || session?.user?.email}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
                  Use your university and course code to quickly pull the most relevant syllabus and the best viewed videos for each topic.
                </p>
              </div>
              <Link
                href="/syllabus"
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white text-black px-4 py-2 text-sm font-medium color-transition button-hover"
              >
                <Icon.Upload className="w-4 h-4" /> Open syllabus search
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Lessons completed</p>
                <p className="mt-2 text-3xl font-semibold">{completedLessons}</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Current streak</p>
                <p className="mt-2 text-3xl font-semibold">0 days</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Hours learned</p>
                <p className="mt-2 text-3xl font-semibold">0</p>
              </div>
            </div>

            {latestSyllabus ? (
              <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Latest syllabus</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Link
                        href={buildSyllabusSearchHref(latestSyllabus.institutionName, latestSyllabus.courseCode, latestSyllabus.semester)}
                        className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 transition-hover button-hover"
                      >
                        {latestSyllabus.institutionName}
                      </Link>
                      {latestSyllabus.courseCode && (
                        <Link
                          href={buildSyllabusSearchHref(latestSyllabus.institutionName, latestSyllabus.courseCode, latestSyllabus.semester)}
                          className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-300 transition-hover button-hover"
                        >
                          {latestSyllabus.courseCode}
                        </Link>
                      )}
                      {latestSyllabus.semester && (
                        <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500">
                          {latestSyllabus.semester}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-zinc-400">
                      Click the university or course code to open the syllabus search automatically.
                    </p>
                  </div>
                  <Link
                    href={buildSyllabusSearchHref(latestSyllabus.institutionName, latestSyllabus.courseCode, latestSyllabus.semester)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-black color-transition button-hover"
                  >
                    <Icon.Search className="w-4 h-4" /> Search now
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-400">
                Upload a syllabus first to unlock one-click university and course-code searches.
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 animate-fade-in-up">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Profile</h3>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-zinc-500 text-xs uppercase tracking-[0.18em]">Full name</dt>
                  <dd className="mt-1 text-zinc-100">{session?.user?.name || <span className="text-zinc-500 italic">Not provided</span>}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500 text-xs uppercase tracking-[0.18em]">Email</dt>
                  <dd className="mt-1 truncate text-zinc-100">{session?.user?.email || <span className="text-zinc-500 italic">Not provided</span>}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500 text-xs uppercase tracking-[0.18em]">University</dt>
                  <dd className="mt-1 text-zinc-100">{session?.user?.profile?.institution || <span className="text-zinc-500 italic">Not provided</span>}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500 text-xs uppercase tracking-[0.18em]">Major</dt>
                  <dd className="mt-1 text-zinc-100">{session?.user?.profile?.major || <span className="text-zinc-500 italic">Not provided</span>}</dd>
                </div>
              </dl>
              <Link
                href="/profile"
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 color-transition button-hover"
              >
                <Icon.Edit className="w-4 h-4" /> Edit profile
              </Link>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 animate-fade-in-up">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Quick actions</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/syllabus" className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 color-transition button-hover">Upload syllabus</Link>
                <Link href="/history" className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 color-transition button-hover">History</Link>
                <Link href="/workflow" className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 color-transition button-hover">Workflow</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-4">
          {[
            { label: 'Lessons Completed', value: String(completedLessons), icon: <Icon.CheckCircle className="w-4 h-4 text-emerald-400" /> },
            { label: 'Current Streak', value: '0 days', icon: <Icon.Fire className="w-4 h-4 text-zinc-300" /> },
            { label: 'Hours Learned', value: '0', icon: <Icon.Clock className="w-4 h-4 text-zinc-300" /> },
          ].map((stat, index) => (
            <div 
              key={stat.label} 
              className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 animate-fade-in-up card-enter"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <p className="text-zinc-500 text-xs flex items-center gap-1.5 uppercase tracking-[0.18em]">
                {stat.icon} {stat.label}
              </p>
              <p className="text-2xl font-semibold mt-2 text-zinc-100">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 animate-fade-in-up card-enter">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Icon.Calendar className="w-4 h-4 text-zinc-300" /> Learning Heatmap
              </h2>
              <p className="text-sm text-zinc-400 mt-1">A clean view of your last 90 days of activity.</p>
            </div>
            <span className="text-xs text-zinc-500 uppercase tracking-[0.18em]">Minimal theme</span>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-black/60 p-3 md:p-4 overflow-hidden">
            <InteractiveHeatmap data={heatmap} />
          </div>

          <p className="text-zinc-500 text-xs mt-5 text-center">
            Activity heatmap based on lesson events in the last 90 days.
          </p>
        </section>

        {/* Quick Links */}
        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Icon.Link className="w-4 h-4 text-zinc-400" /> Quick Links
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { href: '/', label: 'Generate Course', emoji: '⚡', desc: 'AI-powered courses' },
              { href: '/syllabus', label: 'Syllabus Planner', emoji: '📄', desc: 'Upload & get videos' },
              { href: '/notion-templates', label: 'Notion Templates', emoji: '📒', desc: 'Study smarter' },
              { href: '/history', label: 'Course History', emoji: '🕐', desc: 'Past courses' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 transition-colors group"
              >
                <div className="text-2xl mb-2">{link.emoji}</div>
                <p className="font-medium text-sm group-hover:text-white transition-colors">{link.label}</p>
                <p className="text-zinc-500 text-xs mt-0.5">{link.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
