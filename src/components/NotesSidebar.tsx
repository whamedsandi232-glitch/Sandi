import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit2, Check, Bookmark, Copy, List } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { type TocItem } from '../services/books';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Note {
  id: string;
  bookTitle: string;
  page: number;
  content: string;
  timestamp: number;
}

export interface Highlight {
  id: string;
  bookTitle: string;
  page: number;
  text: string;
  startIndex: number;
  endIndex: number;
  color: string;
  timestamp: number;
}

export interface BookmarkItem {
  id: string;
  bookTitle: string;
  page: number;
  timestamp: number;
  previewText: string;
}

interface NotesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  bookTitle: string;
  highlights: Highlight[];
  onDeleteHighlight: (id: string) => void;
  bookmarks: BookmarkItem[];
  onDeleteBookmark: (id: string) => void;
  onJumpToPage: (page: number) => void;
  toc?: TocItem[];
}

export const NotesSidebar: React.FC<NotesSidebarProps> = ({ 
  isOpen, 
  onClose, 
  currentPage, 
  bookTitle, 
  highlights, 
  onDeleteHighlight,
  bookmarks,
  onDeleteBookmark,
  onJumpToPage,
  toc
}) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [activeTab, setActiveTab] = useState<'notes' | 'highlights' | 'bookmarks' | 'toc'>('toc');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const savedNotes = localStorage.getItem('lumina_notes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lumina_notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    if (!newNote.trim()) return;
    const note: Note = {
      id: crypto.randomUUID(),
      bookTitle,
      page: currentPage + 1,
      content: newNote,
      timestamp: Date.now(),
    };
    setNotes([note, ...notes]);
    setNewNote('');
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const startEditing = (note: Note) => {
    setEditingId(note.id);
    setEditContent(note.content);
  };

  const saveEdit = () => {
    setNotes(notes.map(n => n.id === editingId ? { ...n, content: editContent } : n));
    setEditingId(null);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const bookNotes = notes.filter(n => n.bookTitle === bookTitle);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/20 backdrop-blur-sm z-[60]"
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
          >
            <div className="p-6 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-stone-900" />
                <h2 className="text-xl font-serif font-bold">Annotations</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-stone-50 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex px-6 border-b border-stone-100 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('toc')}
                className={cn(
                  "flex-1 py-4 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-all whitespace-nowrap px-4",
                  activeTab === 'toc' ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400"
                )}
              >
                Contents
              </button>
              <button
                onClick={() => setActiveTab('notes')}
                className={cn(
                  "flex-1 py-4 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-all whitespace-nowrap px-4",
                  activeTab === 'notes' ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400"
                )}
              >
                Notes ({bookNotes.length})
              </button>
              <button
                onClick={() => setActiveTab('highlights')}
                className={cn(
                  "flex-1 py-4 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-all whitespace-nowrap px-4",
                  activeTab === 'highlights' ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400"
                )}
              >
                Highlights ({highlights.filter(h => h.bookTitle === bookTitle).length})
              </button>
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={cn(
                  "flex-1 py-4 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-all whitespace-nowrap px-4",
                  activeTab === 'bookmarks' ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400"
                )}
              >
                Bookmarks ({bookmarks.filter(b => b.bookTitle === bookTitle).length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {activeTab === 'toc' ? (
                <div className="space-y-6">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">Table of Contents</h3>
                  {!toc || toc.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 italic font-serif">
                      No table of contents available for this book.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {toc.map((item, index) => (
                        <button
                          key={index}
                          onClick={() => onJumpToPage(item.page - 1)}
                          className={cn(
                            "w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left group",
                            currentPage === item.page - 1 
                              ? "bg-stone-900 border-stone-900 text-white shadow-lg" 
                              : "bg-stone-50/50 border-stone-100 hover:border-stone-300 hover:bg-white"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              "text-[10px] font-mono w-6 h-6 rounded-full flex items-center justify-center border",
                              currentPage === item.page - 1 ? "border-stone-700 bg-stone-800" : "border-stone-200 bg-white"
                            )}>
                              {index + 1}
                            </span>
                            <span className="font-serif text-sm font-medium">{item.title}</span>
                          </div>
                          <span className={cn(
                            "text-[10px] font-mono uppercase tracking-widest",
                            currentPage === item.page - 1 ? "text-stone-400" : "text-stone-300 group-hover:text-stone-500"
                          )}>
                            Page {item.page}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : activeTab === 'notes' ? (
                <>
                  {/* Add Note Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-stone-400">
                      <span>Add Note for Page {currentPage + 1}</span>
                    </div>
                    <div className="relative">
                      <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Write your thoughts..."
                        className="w-full h-32 p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 transition-all resize-none font-serif"
                      />
                      <button
                        onClick={addNote}
                        disabled={!newNote.trim()}
                        className="absolute bottom-4 right-4 p-2 bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition-colors disabled:opacity-30"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Notes List */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">Your Library Notes</h3>
                    {bookNotes.length === 0 ? (
                      <div className="text-center py-12 text-stone-400 italic font-serif">
                        No notes yet for this book.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {bookNotes.map(note => (
                          <motion.div
                            layout
                            key={note.id}
                            className="group p-4 rounded-2xl border border-stone-100 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-stone-200 rounded-full uppercase">
                                Page {note.page}
                              </span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {editingId === note.id ? (
                                  <button onClick={saveEdit} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button onClick={() => startEditing(note)} className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg">
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button onClick={() => deleteNote(note.id)} className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            
                            {editingId === note.id ? (
                              <textarea
                                autoFocus
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full bg-transparent border-none focus:ring-0 p-0 font-serif text-sm resize-none"
                              />
                            ) : (
                              <p className="text-sm font-serif text-stone-700 leading-relaxed">
                                {note.content}
                              </p>
                            )}
                            
                            <div className="mt-3 text-[10px] text-stone-400 font-mono">
                              {new Date(note.timestamp).toLocaleDateString()}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : activeTab === 'highlights' ? (
                <div className="space-y-6">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">Saved Highlights</h3>
                  {highlights.filter(h => h.bookTitle === bookTitle).length === 0 ? (
                    <div className="text-center py-12 text-stone-400 italic font-serif">
                      Select text on the page to create highlights.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {highlights.filter(h => h.bookTitle === bookTitle).map(highlight => (
                        <motion.div
                          layout
                          key={highlight.id}
                          className="group p-4 rounded-2xl border border-stone-100 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-stone-200 rounded-full uppercase">
                              Page {highlight.page}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => copyToClipboard(highlight.text, highlight.id)}
                                className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
                                title="Copy to clipboard"
                              >
                                {copiedId === highlight.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button 
                                onClick={() => onDeleteHighlight(highlight.id)}
                                className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p 
                            className="text-sm font-serif text-stone-700 leading-relaxed px-2 py-1 rounded-lg"
                            style={{ backgroundColor: `${highlight.color}40` }} // 25% opacity
                          >
                            "{highlight.text}"
                          </p>
                          <div className="mt-3 text-[10px] text-stone-400 font-mono">
                            {new Date(highlight.timestamp).toLocaleDateString()}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">Saved Bookmarks</h3>
                  {bookmarks.filter(b => b.bookTitle === bookTitle).length === 0 ? (
                    <div className="text-center py-12 text-stone-400 italic font-serif">
                      No bookmarks saved for this book.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookmarks.filter(b => b.bookTitle === bookTitle).map(bookmark => (
                        <motion.div
                          layout
                          key={bookmark.id}
                          className="group p-4 rounded-2xl border border-stone-100 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all cursor-pointer"
                          onClick={() => onJumpToPage(bookmark.page - 1)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-stone-900 text-white rounded-full uppercase">
                              Page {bookmark.page}
                            </span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteBookmark(bookmark.id);
                              }}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-serif text-stone-500 italic line-clamp-2">
                            "{bookmark.previewText}"
                          </p>
                          <div className="mt-3 text-[10px] text-stone-400 font-mono">
                            {new Date(bookmark.timestamp).toLocaleDateString()}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
