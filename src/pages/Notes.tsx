import { useState, useEffect, useRef } from 'react';
import { StickyNote, Plus, Search, Clock, Focus, Trash2, Play, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { useStore } from '../store';
import { Modal } from '../components';

export function Notes() {
  const { notes, addNote, updateNote, deleteNote, showToast } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFocus, setShowFocus] = useState(false);
  const [focusTime, setFocusTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [focusSession, setFocusSession] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const [form, setForm] = useState({ title: '', content: '', tags: [] as string[], linkedReminders: [] as string[] });

  const allTags = [...new Set(notes.flatMap(n => n.tags))];

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTags = selectedTags.length === 0 || selectedTags.some(t => note.tags.includes(t));
    return matchesSearch && matchesTags;
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const handleSubmit = () => {
    if (!form.title.trim()) {
      showToast('Please enter a title', 'error');
      return;
    }
    if (editing) {
      updateNote(editing, form);
      showToast('Note updated!', 'success');
    } else {
      addNote(form);
      showToast('Note created!', 'success');
    }
    setShowModal(false);
    setForm({ title: '', content: '', tags: [], linkedReminders: [] });
    setEditing(null);
  };

  useEffect(() => {
    if (isRunning && focusTime > 0) {
      intervalRef.current = window.setInterval(() => {
        setFocusTime(t => t - 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, focusTime]);

  useEffect(() => {
    if (focusTime === 0) {
      setIsRunning(false);
      setFocusSession(s => s + 1);
      showToast('Focus session complete! Great job!', 'success');
      setFocusTime(25 * 60);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [focusTime, showToast]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Notes & Focus</h2>
        <div className="flex gap-2">
          <button onClick={() => setShowFocus(true)} className="btn-secondary flex items-center gap-2">
            <Focus size={18} />
            Focus Timer
          </button>
          <button onClick={() => { setEditing(null); setForm({ title: '', content: '', tags: [], linkedReminders: [] }); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            New Note
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[--text-muted]" size={20} />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search notes..." className="w-full pl-12" />
        </div>
        {allTags.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {allTags.map(tag => (
              <button key={tag} onClick={() => setSelectedTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag])}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${selectedTags.includes(tag) ? 'gradient-bg text-white' : 'bg-[--bg-secondary]'}`}>
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredNotes.map(note => (
          <div key={note.id} className="card cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => { setEditing(note.id); setForm({ title: note.title, content: note.content, tags: note.tags, linkedReminders: note.linkedReminders }); setShowModal(true); }}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <StickyNote className="text-[--warning]" size={18} />
                <h3 className="font-semibold">{note.title}</h3>
              </div>
              <div className="flex gap-1">
                <button onClick={(e) => { e.stopPropagation(); deleteNote(note.id); showToast('Note deleted', 'info'); }} className="p-1 hover:bg-[--danger]/20 rounded text-[--danger]">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <p className="text-sm text-[--text-secondary] line-clamp-3 mb-3">{note.content}</p>
            {note.tags.length > 0 && (
              <div className="flex gap-1 flex-wrap">
                {note.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-[--bg-tertiary] text-xs text-[--text-muted]">{tag}</span>
                ))}
              </div>
            )}
            <p className="text-xs text-[--text-muted] mt-2 flex items-center gap-1">
              <Clock size={12} />
              {new Date(note.updatedAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="text-center py-12">
          <StickyNote size={64} className="mx-auto text-[--text-muted] mb-4 opacity-30" />
          <p className="text-[--text-muted]">No notes yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">Create Your First Note</button>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Note' : 'New Note'} size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="w-full" placeholder="Note title..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Content</label>
            <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} className="w-full min-h-[200px] resize-none" placeholder="Write your note..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
            <input type="text" value={form.tags.join(', ')} onChange={e => setForm(p => ({ ...p, tags: e.target.value.split(',').map(t => t.trim()).filter(t => t) }))} className="w-full" placeholder="work, personal, ideas" />
          </div>
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[--accent-cyan]" />
            <span className="text-sm text-[--text-muted]">AI can summarize this note for action items</span>
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1">{editing ? 'Update' : 'Create'}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showFocus} onClose={() => { setShowFocus(false); setIsRunning(false); }} title="Focus Timer" size="sm">
        <div className="text-center py-8">
          <div className="text-6xl font-mono font-bold mb-8 gradient-text">{formatTime(focusTime)}</div>
          <div className="flex justify-center gap-4 mb-6">
            <button onClick={() => setIsRunning(!isRunning)} className="btn-primary w-16 h-16 rounded-full flex items-center justify-center">
              {isRunning ? <Pause size={24} /> : <Play size={24} />}
            </button>
            <button onClick={() => { setFocusTime(25 * 60); setIsRunning(false); }} className="btn-secondary w-16 h-16 rounded-full flex items-center justify-center">
              <RotateCcw size={24} />
            </button>
          </div>
          <div className="flex justify-center gap-4">
            {[25, 50, 90].map(mins => (
              <button key={mins} onClick={() => { setFocusTime(mins * 60); setIsRunning(false); }} className={`px-4 py-2 rounded-lg ${focusTime === mins * 60 ? 'gradient-bg text-white' : 'bg-[--bg-tertiary]'}`}>
                {mins} min
              </button>
            ))}
          </div>
          <p className="text-sm text-[--text-muted] mt-6">Sessions completed: {focusSession}</p>
        </div>
      </Modal>
    </div>
  );
}
