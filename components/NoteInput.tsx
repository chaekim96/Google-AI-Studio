
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Note, NoteCategory, NoteItem, ItemCategory } from '../types';
import { Trash2, Tag, Clock, Plus, ArrowDownWideNarrow, ArrowUpNarrowWide, AlignLeft, GripVertical, Sparkles, ChevronLeft } from 'lucide-react';
import { estimateLineItem } from '../services/geminiService';

interface EditorProps {
  note: Note;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onBack?: () => void;
}

type SortMode = 'original' | 'longest' | 'shortest';

const CATEGORY_COLORS: Record<ItemCategory, string> = {
  Academics: 'bg-blue-100 text-blue-700 border-blue-200',
  Work: 'bg-slate-100 text-slate-700 border-slate-200',
  Errands: 'bg-orange-100 text-orange-700 border-orange-200',
  Health: 'bg-green-100 text-green-700 border-green-200',
  Personal: 'bg-purple-100 text-purple-700 border-purple-200',
  Other: 'bg-gray-50 text-gray-500 border-gray-200'
};

const Editor: React.FC<EditorProps> = ({ note, onUpdate, onDelete, onBack }) => {
  const [items, setItems] = useState<NoteItem[]>(note.items || []);
  const [estimatingIds, setEstimatingIds] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>('original');
  
  // Map of refs for managing focus by ID
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  // Debounced estimation
  const debounceRef = useRef<{[key: string]: ReturnType<typeof setTimeout>}>({});

  // Sync state when switching notes
  useEffect(() => {
    if ((!note.items || note.items.length === 0) && note.text) {
        // Migration safeguard
        const lines = note.text.split('\n');
        const newItems = lines.map(line => ({
            id: crypto.randomUUID(),
            content: line,
            estimate: '',
            durationMinutes: 0,
            category: 'Other' as ItemCategory
        }));
        setItems(newItems);
    } else {
        setItems(note.items || [{ id: crypto.randomUUID(), content: '', estimate: '', durationMinutes: 0, category: 'Other' }]);
    }
    // Reset sort when switching notes
    setSortMode('original');
  }, [note.id]);

  // Save changes to parent
  useEffect(() => {
    const timer = setTimeout(() => {
        const totalDuration = items.reduce((acc, item) => acc + (item.durationMinutes || 0), 0);
        const combinedText = items.map(i => i.content).join('\n');
        
        if (JSON.stringify(items) !== JSON.stringify(note.items)) {
            onUpdate(note.id, { 
                items, 
                text: combinedText, 
                durationMinutes: totalDuration,
                estimate: totalDuration > 0 ? `${Math.floor(totalDuration/60)}h ${totalDuration%60}m` : '',
                updatedAt: Date.now() 
            });
        }
    }, 500);
    return () => clearTimeout(timer);
  }, [items, note.id, onUpdate]);

  const handleContentChange = (id: string, newContent: string) => {
    setItems(currentItems => currentItems.map(item => 
        item.id === id ? { ...item, content: newContent } : item
    ));

    // Clear existing timer
    if (debounceRef.current[id]) clearTimeout(debounceRef.current[id]);

    if (newContent.length > 3) {
        setEstimatingIds(prev => new Set(prev).add(id));
        debounceRef.current[id] = setTimeout(async () => {
            const result = await estimateLineItem(newContent);
            setItems(currentItems => currentItems.map(item => 
                item.id === id 
                ? { ...item, estimate: result.estimate, durationMinutes: result.durationMinutes, category: result.category }
                : item
            ));
            setEstimatingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(id);
                return newSet;
            });
        }, 1500);
    } else {
         setEstimatingIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
        });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    // Only allow structural changes (add/delete items) in Original sort mode to avoid jumping
    if (sortMode !== 'original') {
        if (e.key === 'Enter') {
             // Optional: switch back to original mode automatically?
             // For now, let's just warn or allow it but it appends to the logical end
             setSortMode('original');
             // Proceed to execute logic in original mode
        } else {
            return;
        }
    }

    const index = items.findIndex(i => i.id === id);
    if (index === -1) return;

    if (e.key === 'Enter') {
        e.preventDefault();
        const newItem: NoteItem = { id: crypto.randomUUID(), content: '', estimate: '', durationMinutes: 0, category: 'Other' };
        const newItems = [...items];
        newItems.splice(index + 1, 0, newItem);
        setItems(newItems);
        setTimeout(() => inputRefs.current.get(newItem.id)?.focus(), 0);
    } else if (e.key === 'Backspace' && items[index].content === '' && items.length > 1) {
        e.preventDefault();
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
        setTimeout(() => inputRefs.current.get(items[index - 1]?.id)?.focus(), 0);
    } else if (e.key === 'ArrowUp' && index > 0) {
        e.preventDefault();
        inputRefs.current.get(items[index - 1].id)?.focus();
    } else if (e.key === 'ArrowDown' && index < items.length - 1) {
        e.preventDefault();
        inputRefs.current.get(items[index + 1].id)?.focus();
    }
  };

  const changeCategory = (id: string) => {
    const categories: ItemCategory[] = ['Academics', 'Work', 'Errands', 'Health', 'Personal', 'Other'];
    setItems(current => current.map(item => {
        if (item.id === id) {
            const currentIdx = categories.indexOf(item.category);
            const nextIdx = (currentIdx + 1) % categories.length;
            return { ...item, category: categories[nextIdx] };
        }
        return item;
    }));
  };

  const sortedItems = useMemo(() => {
    const sorted = [...items];
    if (sortMode === 'longest') {
        return sorted.sort((a, b) => b.durationMinutes - a.durationMinutes);
    }
    if (sortMode === 'shortest') {
        return sorted.sort((a, b) => a.durationMinutes - b.durationMinutes);
    }
    return sorted;
  }, [items, sortMode]);

  const formattedDate = new Date(note.updatedAt || note.createdAt).toLocaleString(undefined, {
    weekday: 'short', month: 'long', day: 'numeric'
  });

  const totalDuration = items.reduce((acc, i) => acc + (i.durationMinutes || 0), 0);
  const totalHours = Math.floor(totalDuration / 60);
  const totalMins = totalDuration % 60;

  return (
    <div className="flex flex-col h-full bg-[#FFFEFA] relative z-10 font-poppins">
      
      {/* Header with Title & Note Category */}
      <div className="flex items-center justify-between px-4 md:px-8 pt-6 pb-2">
         <div className="flex items-center gap-3">
             {/* Back Button for Mobile */}
             {onBack && (
                 <button onClick={onBack} className="md:hidden p-1 -ml-2 text-[#44403C]">
                     <ChevronLeft className="w-6 h-6" />
                 </button>
             )}
             <div className="text-xs font-semibold text-[#A8A29E] uppercase tracking-widest">
              {formattedDate}
            </div>
         </div>
         <div className="flex items-center gap-3">
            <div className="relative group">
                <select 
                value={note.category}
                onChange={(e) => onUpdate(note.id, { category: e.target.value as NoteCategory })}
                className="appearance-none pl-8 pr-4 py-1.5 text-xs bg-[#F5F5F0] border border-[#E6E4DD] rounded-lg text-[#57534E] outline-none focus:border-[#A8A29E] font-medium transition-colors hover:bg-[#EBE9E4] cursor-pointer"
                >
                {Object.values(NoteCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <Tag className="w-3 h-3 text-[#A8A29E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button 
                onClick={() => onDelete(note.id)}
                className="text-[#D6D3CD] hover:text-[#EF4444] transition-colors p-2"
            >
                <Trash2 className="w-4 h-4" />
            </button>
         </div>
      </div>

      {/* PRIORITIZATION TABS */}
      <div className="px-4 md:px-8 mt-4 mb-2">
         <div className="flex items-center bg-[#F5F5F0] p-1 rounded-xl w-fit overflow-x-auto scrollbar-hide">
            <button 
                onClick={() => setSortMode('original')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${sortMode === 'original' ? 'bg-white shadow-sm text-[#292524]' : 'text-[#A8A29E] hover:text-[#57534E]'}`}
            >
                <AlignLeft className="w-3.5 h-3.5" />
                Original
            </button>
            <button 
                onClick={() => setSortMode('longest')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${sortMode === 'longest' ? 'bg-white shadow-sm text-[#292524]' : 'text-[#A8A29E] hover:text-[#57534E]'}`}
            >
                <ArrowDownWideNarrow className="w-3.5 h-3.5" />
                Longest
            </button>
            <button 
                onClick={() => setSortMode('shortest')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${sortMode === 'shortest' ? 'bg-white shadow-sm text-[#292524]' : 'text-[#A8A29E] hover:text-[#57534E]'}`}
            >
                <ArrowUpNarrowWide className="w-3.5 h-3.5" />
                Shortest
            </button>
         </div>
      </div>

      <div className="w-full h-px bg-[#F0EFEB] my-2" />

      {/* List Editor */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-2 relative">
         <div className="space-y-0 pb-20">
            {sortedItems.map((item, index) => (
                <div 
                    key={item.id} 
                    className="group flex items-start gap-4 py-3 border-b border-[#F0EFEB] hover:border-[#E6E4DD] transition-colors"
                >
                    {/* Bullet */}
                    <div className="pt-2 cursor-grab active:cursor-grabbing text-[#E6E4DD] hover:text-[#A8A29E]">
                        {sortMode === 'original' ? (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#E6E4DD] group-focus-within:bg-[#A8A29E] transition-colors mt-1" />
                        ) : (
                            <GripVertical className="w-4 h-4" />
                        )}
                    </div>

                    {/* Input */}
                    <input
                        ref={el => {
                            if (el) inputRefs.current.set(item.id, el);
                            else inputRefs.current.delete(item.id);
                        }}
                        value={item.content}
                        onChange={(e) => handleContentChange(item.id, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, item.id)}
                        placeholder="Action item..."
                        className="flex-1 bg-transparent border-none outline-none text-[#292524] text-lg font-normal placeholder:text-[#E6E4DD] font-poppins min-w-0"
                        autoFocus={index === sortedItems.length - 1 && sortedItems.length > 1 && sortMode === 'original'} 
                    />

                    {/* Right Side: Category & Estimate */}
                    <div className="shrink-0 flex items-center gap-2 md:gap-3 pt-1">
                        
                        {/* Category Badge (Clickable) */}
                        {item.category && (
                            <button
                                onClick={() => changeCategory(item.id)}
                                className={`
                                    text-[10px] font-semibold px-2 py-1 rounded-md tracking-wide uppercase border
                                    transition-all duration-300
                                    ${estimatingIds.has(item.id) ? 'opacity-50 scale-95 animate-pulse' : 'opacity-100 scale-100'}
                                    ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}
                                `}
                            >
                                {item.category}
                            </button>
                        )}

                        {/* Estimate */}
                        <div className="w-16 md:w-20 flex justify-end">
                            {estimatingIds.has(item.id) ? (
                                <Sparkles className="w-4 h-4 text-[#A8A29E] animate-spin" />
                            ) : item.durationMinutes > 0 ? (
                                <span className={`text-sm font-medium px-2 py-0.5 rounded ${
                                    item.durationMinutes > 60 ? 'text-[#D6A0A0] bg-[#FFF5F5]' : 
                                    item.durationMinutes > 30 ? 'text-[#A0C4D6] bg-[#F0F9FF]' : 
                                    'text-[#A7C7A7] bg-[#F4FDF4]'
                                }`}>
                                    {item.estimate}
                                </span>
                            ) : (
                                <span className="text-sm text-[#E6E4DD] opacity-0 group-hover:opacity-50 transition-opacity">
                                    --
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            ))}
            
            {/* Click to add new line at bottom (only in original mode) */}
            {sortMode === 'original' && (
                <div 
                    className="py-4 text-[#D6D3CD] hover:text-[#A8A29E] cursor-pointer flex items-center gap-2 text-sm pl-6"
                    onClick={() => {
                        const newItem: NoteItem = { id: crypto.randomUUID(), content: '', estimate: '', durationMinutes: 0, category: 'Other' };
                        setItems([...items, newItem]);
                        setTimeout(() => inputRefs.current.get(newItem.id)?.focus(), 0);
                    }}
                >
                    <Plus className="w-4 h-4" /> Add Item
                </div>
            )}
         </div>
      </div>

      {/* BOTTOM SUMMARY FOOTER */}
      <div className="bg-[#292524] text-[#F5F5F0] px-4 md:px-8 py-4 flex items-center justify-between shadow-2xl safe-pb">
        <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-[#A8A29E] font-bold">Total Estimate</span>
            <div className="text-xl font-medium font-mono flex items-center gap-2 font-poppins">
                <Clock className="w-5 h-5 text-[#A8A29E]" />
                {totalHours > 0 && <span>{totalHours}<span className="text-sm text-[#A8A29E] mx-1">h</span></span>}
                <span>{totalMins}<span className="text-sm text-[#A8A29E] mx-1">m</span></span>
            </div>
        </div>
        
        <div className="h-8 w-px bg-[#44403C] mx-4"></div>

        <div className="flex flex-col items-end">
             <span className="text-[10px] uppercase tracking-widest text-[#A8A29E] font-bold">Action Items</span>
             <span className="text-xl font-medium font-poppins">{items.filter(i => i.content.trim().length > 0).length}</span>
        </div>
      </div>

    </div>
  );
};

export default Editor;
