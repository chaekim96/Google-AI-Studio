
export type ItemCategory = 'Academics' | 'Work' | 'Errands' | 'Health' | 'Personal' | 'Other';

export interface NoteItem {
  id: string;
  content: string;
  estimate: string;
  durationMinutes: number;
  category: ItemCategory;
}

export interface Note {
  id: string;
  text: string; // Kept for backward compatibility / summary
  items: NoteItem[]; // The main data source now
  estimate: string; // Aggregate estimate
  durationMinutes: number; // Aggregate duration
  reasoning: string;
  category: NoteCategory;
  createdAt: number;
  updatedAt: number;
}

export enum NoteCategory {
  WORK = 'Work',
  PERSONAL = 'Personal',
  SHOPPING = 'Shopping',
  OTHER = 'Other'
}

export interface EstimationResult {
  estimate: string;
  durationMinutes: number;
  reasoning: string;
}
