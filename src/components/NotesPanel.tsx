'use client';

import { useState, useEffect } from 'react';
import { Icon } from './Icons';

interface Note {
  id: string;
  content: string;
  createdAt: string;
  timestamp?: number;
}

export default function NotesPanel({ videoUrl, topic }: { videoUrl: string; topic: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`/api/notes/list?videoUrl=${encodeURIComponent(videoUrl)}`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [videoUrl, fetchNotes]);

  const handleSaveNote = async () => {
    if (!newNote.trim()) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/notes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          topic,
          content: newNote,
        }),
      });

      if (res.ok) {
        setNewNote('');
        await fetchNotes();
      }
    } catch (err) {
      console.error('Error saving note:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const res = await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchNotes();
      }
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mt-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-3 hover:text-blue-600 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon.File className="w-5 h-5 text-amber-600" />
          <span className="font-medium">📝 Notes ({notes.length})</span>
        </div>
        <Icon.ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="space-y-3">
          <div className="bg-gray-50 rounded-lg p-3">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note to help you understand this topic better..."
              rows={3}
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded text-gray-900 text-sm placeholder-zinc-500"
            />
            <button
              onClick={handleSaveNote}
              disabled={isLoading || !newNote.trim()}
              className="mt-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-gray-900 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save Note'}
            </button>
          </div>

          {notes.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {notes.map((note) => (
                <div key={note.id} className="bg-amber-50 border border-amber-200 rounded p-2.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-amber-600 flex-1">{note.content}</p>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-gray-400 hover:text-red-600 shrink-0"
                    >
                      <Icon.Times className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
