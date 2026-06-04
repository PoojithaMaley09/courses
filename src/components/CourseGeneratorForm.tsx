'use client';

import { useMemo, useState } from 'react';
import { courseSystemBlueprint } from '@/data/course-system';

interface CourseGeneratorFormProps {
  onGenerate: (topic: string, lessons: number, difficulty: string) => void;
  isLoading: boolean;
}

export default function CourseGeneratorForm({ onGenerate, isLoading }: CourseGeneratorFormProps) {
  const [topic, setTopic] = useState('');
  const [track, setTrack] = useState<'beginner' | 'advanced'>('beginner');
  const [language, setLanguage] = useState('Python');

  const languageOptions = useMemo(() => {
    return [...courseSystemBlueprint.languages].sort();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      const compositeTopic = `${language} — ${topic.trim()} (${track} track)`;
      // One-shot: 1 lesson with single comprehensive video
      // Deep-dive: 10 lessons covering beginner to advanced comprehensively
      const numberOfLessons = track === 'beginner' ? 1 : 10;
      onGenerate(compositeTopic, numberOfLessons, track);
    }
  };

  const languageTopics: Record<string, string[]> = {
    'C': ['Pointers', 'Memory Management', 'File I/O', 'Structures', 'Preprocessor Directives', 'Dynamic Memory', 'Bit Manipulation'],
    'C++': ['Pointers', 'STL Containers', 'Object-Oriented Programming', 'Templates', 'Memory Management', 'Exception Handling', 'Lambda Functions'],
    'C#': ['LINQ', 'Async/Await', 'Delegates', 'Reflection', 'Entity Framework', 'Properties & Indexers', 'Generics'],
    'Python': ['Data Structures', 'List Comprehensions', 'Decorators', 'Async/Await', 'Machine Learning Basics', 'File Handling', 'Regular Expressions'],
    'JavaScript': ['Async/Await', 'Promises', 'Closures', 'Event Loop', 'DOM Manipulation', 'ES6 Features', 'WebSockets'],
    'TypeScript': ['Generics', 'Interfaces', 'Type Annotations', 'Decorators', 'Advanced Types', 'Modules', 'Type Guards'],
    'Java': ['Object-Oriented Programming', 'Collections Framework', 'Multithreading', 'Exception Handling', 'Streams API', 'Reflection', 'Spring Framework'],
    'Go': ['Concurrency & Goroutines', 'Interfaces', 'Packages', 'Error Handling', 'Channels', 'Testing', 'RESTful APIs'],
    'Rust': ['Ownership & Borrowing', 'Lifetimes', 'Traits', 'Pattern Matching', 'Error Handling', 'Async Programming', 'Memory Safety'],
    'PHP': ['Object-Oriented PHP', 'PDO & Databases', 'Sessions & Cookies', 'Namespaces', 'Traits', 'Error Handling', 'Composer'],
    'Swift': ['Optionals', 'Closures', 'Protocols', 'Extensions', 'Memory Management', 'Concurrency', 'Property Wrappers'],
    'Kotlin': ['Coroutines', 'Extension Functions', 'Sealed Classes', 'Scope Functions', 'Collections', 'Delegation', 'Type Aliases'],
    'Ruby': ['Blocks & Procs', 'Metaprogramming', 'Symbols', 'String Interpolation', 'Rails Basics', 'Gems & Bundler', 'Testing'],
    'SQL': ['Joins', 'Indexing', 'Transactions', 'Stored Procedures', 'Query Optimization', 'Normalization', 'Window Functions'],
    'React': ['Hooks', 'Context API', 'State Management', 'Component Lifecycle', 'Performance Optimization', 'Server Components', 'Suspense'],
    'Vue': ['Composition API', 'Reactive Data', 'Directives', 'Component Communication', 'State Management', 'Routing', 'Performance'],
    'Angular': ['Dependency Injection', 'RxJS & Observables', 'Services', 'Routing', 'Decorators', 'Change Detection', 'Forms'],
    'Node.js': ['Event Loop', 'Streams', 'File System', 'Clustering', 'Worker Threads', 'Error Handling', 'Module System'],
    'Next.js': ['Server Components', 'API Routes', 'File-based Routing', 'Data Fetching', 'Image Optimization', 'Middleware', 'Deployment'],
    'Flutter': ['Widgets', 'State Management', 'Navigation', 'Async Programming', 'HTTP Requests', 'Local Storage', 'Testing'],
    'Dart': ['Null Safety', 'Async/Await', 'Streams', 'Collections', 'Classes & Mixins', 'Extensions', 'Annotations'],
    'Docker': ['Containers', 'Images', 'Networks', 'Volumes', 'Compose', 'Best Practices', 'Security'],
    'Scala': ['Case Classes', 'Pattern Matching', 'Functional Programming', 'Collections', 'Implicits', 'Traits', 'Option & Try'],
    'Haskell': ['Pattern Matching', 'Monads', 'Higher-Order Functions', 'Type Classes', 'Lazy Evaluation', 'Functors', 'IO'],
    'Elixir': ['Pattern Matching', 'Pipe Operator', 'Processes', 'Supervision Trees', 'Phoenix Framework', 'Concurrency', 'Immutability'],
    'R': ['Data Manipulation', 'Visualization', 'Statistical Analysis', 'Functions', 'Data Frames', 'Packages', 'ggplot2'],
    'MATLAB': ['Matrices & Arrays', 'Plotting', 'Control Flow', 'Functions', 'File I/O', 'Optimization', 'Image Processing'],
    'Lua': ['Tables', 'Metatables', 'Functions', 'Coroutines', 'Modules', 'Game Development', 'Scripting'],
    'Perl': ['Regular Expressions', 'File Handling', 'Data Structures', 'References', 'Modules', 'Text Processing', 'CGI'],
    'Groovy': ['Closures', 'String Interpolation', 'Dynamic Typing', 'Builders', 'Metaprogramming', 'AST Transformations', 'Gradle'],
    'Clojure': ['Sequences', 'Higher-Order Functions', 'Immutability', 'Macros', 'Atoms & Refs', 'Lazy Sequences', 'Namespaces'],
    'Erlang': ['Pattern Matching', 'Processes', 'Fault Tolerance', 'Message Passing', 'Supervision', 'Concurrency', 'Hot Code Reloading'],
    'F#': ['Pattern Matching', 'Functional Programming', 'Async/Await', 'Type Inference', 'Discriminated Unions', 'Computation Expressions', 'Units of Measure'],
    'OCaml': ['Pattern Matching', 'Immutability', 'Type System', 'Algebraic Data Types', 'Functors', 'Modules', 'Higher-Order Functions'],
    'Scheme': ['Recursion', 'Higher-Order Functions', 'Macros', 'Tail Call Optimization', 'Continuations', 'Lazy Evaluation', 'Functional Style'],
    'Julia': ['Multiple Dispatch', 'Type System', 'Performance', 'Arrays & Broadcasting', 'Plotting', 'Numerical Computing', 'Packages'],
  };

  const filteredTopics = useMemo(() => {
    return languageTopics[language] || [];
  }, [language]);

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <h2 className="text-lg font-semibold mb-4">Generate Custom Course</h2>
        
        {/* Language Selection */}
        <div className="mb-6">
          <label htmlFor="language" className="block text-zinc-400 text-sm mb-2">
            Programming Language
          </label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-zinc-500"
            disabled={isLoading}
          >
            {languageOptions.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
        
        {/* Topic Selection */}
        <div className="mb-6">
          <p className="text-zinc-400 text-sm mb-2">Select a topic to learn:</p>
          {filteredTopics.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {filteredTopics.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setTopic(example)}
                  className={`px-4 py-2 text-sm rounded transition-colors ${
                    topic === example
                      ? 'bg-white text-black font-medium'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white'
                  }`}
                  disabled={isLoading}
                >
                  {example}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 text-sm">No topics available for {language}</p>
          )}
        </div>

        {/* Learning Track */}
        <div className="mb-6">
          <label htmlFor="track" className="block text-zinc-400 text-sm mb-2">
            Learning Track
          </label>
          <select
            id="track"
            value={track}
            onChange={(e) => setTrack(e.target.value as 'beginner' | 'advanced')}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-zinc-500"
            disabled={isLoading}
          >
            <option value="beginner">Beginner (One‑Shot)</option>
            <option value="advanced">Advanced (Deep‑Dive)</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!topic.trim() || isLoading}
          className="w-full py-3 bg-white hover:bg-zinc-200 disabled:bg-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed text-black font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </>
          ) : (
            'Generate Course →'
          )}
        </button>
      </form>
    </div>
  );
}
