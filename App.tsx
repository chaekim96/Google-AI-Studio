
import React, { useState, useEffect, useMemo } from 'react';
import { Note, NoteCategory, ItemCategory } from './types';
import NoteCard from './components/NoteCard'; 
import Editor from './components/NoteInput';
import { Search, Plus, Filter, Clock, Calendar } from 'lucide-react';

type SortOption = 'date' | 'duration-desc';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Load from local storage with Migration Logic
  useEffect(() => {
    const saved = localStorage.getItem('smart_notes_v5');
    if (saved) {
      try {
        let parsed = JSON.parse(saved);
        
        // Migration: Ensure all notes have 'items' array and items have categories
        parsed = parsed.map((n: any) => {
            if (!n.items) {
                // Legacy text -> items
                const lines = n.text ? n.text.split('\n') : [''];
                n.items = lines.map((line: string) => ({
                    id: crypto.randomUUID(),
                    content: line,
                    estimate: '',
                    durationMinutes: 0,
                    category: 'Other'
                }));
            } else {
                // Ensure existing items have category
                n.items = n.items.map((i: any) => ({
                    ...i,
                    category: i.category || 'Other'
                }));
            }
            return n;
        });

        setNotes(parsed);
        // On desktop, select the first note by default. On mobile, start with null (list view).
        if (parsed.length > 0 && !selectedNoteId && window.innerWidth >= 768) {
            setSelectedNoteId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('smart_notes_v5', JSON.stringify(notes));
  }, [notes]);

  const createNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      text: '',
      items: [{ id: crypto.randomUUID(), content: '', estimate: '', durationMinutes: 0, category: 'Other' }],
      estimate: '',
      durationMinutes: 0,
      reasoning: '',
      category: NoteCategory.WORK,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const deleteNote = (id: string) => {
    const newNotes = notes.filter(n => n.id !== id);
    setNotes(newNotes);
    if (selectedNoteId === id) {
      // On desktop select next, on mobile go back to list
      if (window.innerWidth >= 768) {
        setSelectedNoteId(newNotes.length > 0 ? newNotes[0].id : null);
      } else {
        setSelectedNoteId(null);
      }
    }
  };

  const filteredAndSortedNotes = useMemo(() => {
    let result = notes.filter(n => {
        // Search in all item contents
        const textMatch = n.items?.some(i => i.content.toLowerCase().includes(searchTerm.toLowerCase()));
        return textMatch || (n.text && n.text.toLowerCase().includes(searchTerm.toLowerCase()));
    });

    return result.sort((a, b) => {
      if (sortBy === 'duration-desc') {
        return (b.durationMinutes || 0) - (a.durationMinutes || 0);
      } else {
        return b.createdAt - a.createdAt;
      }
    });
  }, [notes, searchTerm, sortBy]);

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  return (
    <div className="flex h-screen w-full bg-[#F5F5F0] overflow-hidden font-sans text-[#2D2A26]">
      
      {/* LEFT SIDEBAR - Task List */}
      {/* Hidden on mobile if a note is selected. Always visible on desktop. */}
      <div className={`
        flex-col border-r border-[#E6E4DD] bg-[#F5F5F0] w-full md:w-96
        ${selectedNoteId ? 'hidden md:flex' : 'flex'}
      `}>
        
        {/* Sidebar Header */}
        <div className="px-6 pt-8 pb-4 bg-[#F5F5F0] sticky top-0 z-10 safe-pt">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-semibold tracking-tight text-[#1C1917]">Tasks</h1>
            <div className="flex items-center gap-3">
              {/* Filter / Sort Button */}
              <div className="relative">
                <button 
                  onClick={() => setShowSortMenu(!showSortMenu)}
                  className={`p-2.5 rounded-xl transition-all border ${sortBy !== 'date' ? 'bg-[#E7E5E4] border-[#D6D3CD] text-[#44403C]' : 'bg-white border-transparent hover:border-[#D6D3CD] text-[#78716C]'}`}
                  title="Filter Tasks"
                >
                  <Filter className="w-5 h-5" />
                </button>
                
                {showSortMenu && (
                  <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSortMenu(false)}></div>
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl shadow-xl shadow-[#00000010] border border-[#E6E4DD] py-2 z-50 overflow-hidden">
                    <div className="px-4 py-2 text-[10px] font-bold text-[#A8A29E] uppercase tracking-widest">Sort By</div>
                    <button 
                      onClick={() => { setSortBy('date'); setShowSortMenu(false); }}
                      className="w-full text-left px-4 py-3 text-sm text-[#44403C] hover:bg-[#F5F5F0] flex items-center gap-3 transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-[#78716C]" /> 
                      <span>Recent</span>
                      {sortBy === 'date' && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#44403C]"></div>}
                    </button>
                    <button 
                      onClick={() => { setSortBy('duration-desc'); setShowSortMenu(false); }}
                      className="w-full text-left px-4 py-3 text-sm text-[#44403C] hover:bg-[#F5F5F0] flex items-center gap-3 transition-colors"
                    >
                      <Clock className="w-4 h-4 text-[#78716C]" /> 
                      <span>Longest Duration</span>
                      {sortBy === 'duration-desc' && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#44403C]"></div>}
                    </button>
                  </div>
                  </>
                )}
              </div>
              
              <button 
                onClick={createNote}
                className="p-2.5 bg-[#292524] text-[#F5F5F0] rounded-xl hover:bg-[#1C1917] transition-all shadow-lg shadow-[#00000015] active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
            <input 
              type="text"
              placeholder="Search your list..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#EBE9E4] border border-transparent rounded-xl py-2.5 pl-10 pr-4 text-sm focus:bg-white focus:border-[#D6D3CD] focus:ring-0 outline-none text-[#44403C] placeholder:text-[#A8A29E] transition-all font-medium"
            />
          </div>
        </div>

        {/* Task List */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 safe-pb">
          {filteredAndSortedNotes.length === 0 ? (
             <div className="flex flex-col items-center justify-center mt-32 text-[#A8A29E] px-6 text-center">
               <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#D6D3CD] flex items-center justify-center mb-4">
                  <Plus className="w-6 h-6 text-[#D6D3CD]" />
               </div>
               <p className="text-sm font-medium">Paper is empty</p>
               <p className="text-xs mt-1 opacity-75">Start writing to get estimates</p>
             </div>
          ) : (
            <div className="space-y-1">
              {filteredAndSortedNotes.map(note => (
                <NoteCard 
                  key={note.id} 
                  note={note} 
                  isActive={selectedNoteId === note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                />
              ))}
            </div>
          )}
        </div>
        
        <div className="hidden md:block p-4 bg-[#F5F5F0] border-t border-[#E6E4DD] text-[10px] text-center text-[#78716C] font-semibold tracking-wide uppercase">
          {notes.length} {notes.length === 1 ? 'Entry' : 'Entries'}
        </div>
      </div>

      {/* RIGHT MAIN AREA - Editor */}
      {/* Hidden on mobile if no note is selected. Always visible on desktop. */}
      <div className={`
        flex-1 h-full overflow-hidden flex-col bg-[#FFFEFA] relative shadow-2xl shadow-[#00000008] z-20
        ${selectedNoteId ? 'flex' : 'hidden md:flex'}
      `}>
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
             style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cardboard.png")' }}>
        </div>
        
        {selectedNote ? (
          <Editor 
            note={selectedNote} 
            onUpdate={updateNote}
            onDelete={deleteNote}
            onBack={() => setSelectedNoteId(null)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#FFFEFA]">
             <p className="text-sm font-medium text-[#A8A29E]">Select a task to edit</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
