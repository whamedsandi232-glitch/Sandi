import React from 'react';
import { X, Calendar, Tag, BookOpen, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { type Book } from '../services/books';

interface BookDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({ isOpen, onClose, book }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-md z-[100]"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-[110] overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <h2 className="text-sm font-mono uppercase tracking-widest text-stone-500">Book Details</h2>
              <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <div className="flex flex-col md:flex-row gap-8 mb-8">
                <div className="w-40 h-60 bg-stone-100 rounded-2xl overflow-hidden flex-shrink-0 shadow-lg border border-stone-200">
                  {book.thumbnail ? (
                    <img src={book.thumbnail} alt={book.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300">
                      <BookOpen className="w-12 h-12" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h1 className="text-3xl font-serif font-bold text-stone-900 leading-tight">{book.title}</h1>
                    <p className="text-xl text-stone-500 italic font-serif">{book.author}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="flex items-center gap-3 text-stone-600">
                      <div className="p-2 bg-stone-100 rounded-lg">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Published</p>
                        <p className="text-sm font-medium">{book.publishedDate || 'Unknown'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-stone-600">
                      <div className="p-2 bg-stone-100 rounded-lg">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Genre</p>
                        <p className="text-sm font-medium truncate max-w-[150px]">
                          {book.categories?.[0] || 'General'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-stone-600">
                      <div className="p-2 bg-stone-100 rounded-lg">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Pages</p>
                        <p className="text-sm font-medium">{book.pageCount || book.content.length}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-stone-600">
                      <div className="p-2 bg-stone-100 rounded-lg">
                        <Info className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-wider text-stone-400">ID</p>
                        <p className="text-sm font-medium truncate max-w-[150px]">{book.id}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">Synopsis</h3>
                <div className="prose prose-stone max-w-none">
                  <p className="text-stone-700 font-serif leading-relaxed text-lg">
                    {book.description || "No detailed synopsis available for this title."}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end">
              <button 
                onClick={onClose}
                className="px-6 py-2 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all"
              >
                Back to Reading
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
