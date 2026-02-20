
import React from 'react';
import { Note } from '../types';

interface NoteCardProps {
  note: Note;
  isActive: boolean;
  onClick: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, isActive, onClick }) => {
  // Determine title from first non-empty item or fallback
  const firstItem = note.items?.find(i => i.content.trim().length > 0);
  const title = firstItem ? firstItem.content : (note.text ? note.text.split('\n')[0] : 'Untitled');
  
  // Calculate total if not already stored
  const totalMins = note.items 
    ? note.items.reduce((acc, i) => acc + (i.durationMinutes || 0), 0)
    : (note.durationMinutes || 0);

  const formatTotal = (mins: number) => {
    if (mins === 0) return null;
    if (mins < 60) return `+ ${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `+ ${h}h${m > 0 ? ` ${m}m` : ''}`;
  };

  const displayEstimate = formatTotal(totalMins);

  return (
    <div 
      onClick={onClick}
      className={`
        group relative flex items-center justify-between px-5 py-4 mx-1 rounded-xl cursor-pointer transition-all duration-200 select-none
        ${isActive 
          ? 'bg-[#292524] text-[#FFFEFA] shadow-md shadow-[#00000020]' 
          : 'hover:bg-[#EBE9E4] bg-transparent text-[#44403C]'}
      `}
    >
      {/* Left: Task Name */}
      <div className="flex-1 pr-4 min-w-0">
        <h3 className={`font-medium text-[15px] truncate leading-tight ${isActive ? 'text-[#FFFEFA]' : 'text-[#292524]'}`}>
          {title || 'New Note'}
        </h3>
        <p className={`text-[11px] truncate mt-1 ${isActive ? 'text-[#A8A29E]' : 'text-[#78716C]'}`}>
          {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
        </p>
      </div>

      {/* Right: Estimate Value */}
      <div className="shrink-0 flex items-center gap-2">
        {displayEstimate ? (
             <span className={`text-[12px] font-semibold tracking-wide px-2 py-1 rounded-md ${
               isActive 
                 ? 'bg-[#44403C] text-[#FFFEFA]' 
                 : 'bg-[#E7E5E4] text-[#57534E]'
             }`}>
               {displayEstimate}
             </span>
        ) : (
            <span className={`text-[18px] mb-1 ${isActive ? 'text-[#57534E]' : 'text-[#D6D3CD]'}`}>
               •
            </span>
        )}
      </div>
    </div>
  );
};

export default NoteCard;
