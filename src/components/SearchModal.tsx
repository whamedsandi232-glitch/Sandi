import React, { useState, useEffect } from 'react';
import { X, Search as SearchIcon, Loader2, Plus, Book as BookIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { searchBooks, type Book } from '../services/books';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectBook }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(false);
  
  // Manual Entry State
  const [manualTitle, setManualTitle] = useState('');
  const [manualAuthor, setManualAuthor] = useState('');
  const [manualContent, setManualContent] = useState('');

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length > 2) {
        setIsLoading(true);
        const books = await searchBooks(query);
        setResults(books);
        setIsLoading(false);
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle || !manualAuthor || !manualContent) return;
    
    const content = manualContent.split('\n').filter(p => p.trim().length > 0);
    
    const newBook: Book = {
      id: crypto.randomUUID(),
      title: manualTitle,
      author: manualAuthor,
      content,
      toc: [
        { title: "Beginning", page: 1 },
        { title: "Middle", page: Math.floor(content.length / 2) + 1 },
        { title: "End", page: content.length }
      ].filter(item => item.page <= content.length && item.page > 0)
    };
    
    onSelectBook(newBook);
    onClose();
    // Reset
    setManualTitle('');
    setManualAuthor('');
    setManualContent('');
    setIsManualEntry(false);
  };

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
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-[110] overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsManualEntry(false)}
                  className={`text-sm font-mono uppercase tracking-widest pb-1 border-b-2 transition-all ${!isManualEntry ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-400'}`}
                >
                  Search Library
                </button>
                <button 
                  onClick={() => setIsManualEntry(true)}
                  className={`text-sm font-mono uppercase tracking-widest pb-1 border-b-2 transition-all ${isManualEntry ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-400'}`}
                >
                  Manual Entry
                </button>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              {!isManualEntry ? (
                <div className="space-y-6">
                  <div className="relative">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search by title or author..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 transition-all font-serif text-lg"
                    />
                    {isLoading && (
                      <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400 animate-spin" />
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {results.map(book => (
                      <button
                        key={book.id}
                        onClick={() => {
                          onSelectBook(book);
                          onClose();
                        }}
                        className="flex gap-4 p-4 rounded-2xl border border-stone-100 hover:border-stone-300 hover:bg-stone-50 transition-all group text-left"
                      >
                        <div className="w-16 h-24 bg-stone-200 rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
                          {book.thumbnail ? (
                            <img src={book.thumbnail} alt={book.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-400">
                              <BookIcon className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-serif font-bold text-stone-900 group-hover:text-stone-950 transition-colors">{book.title}</h4>
                          <p className="text-sm text-stone-500 italic mb-1">{book.author}</p>
                          <div className="flex items-center gap-3 text-[10px] font-mono text-stone-400 uppercase tracking-widest">
                            {book.publishedDate && <span>{book.publishedDate.split('-')[0]}</span>}
                            {book.categories?.[0] && (
                              <>
                                <span className="w-1 h-1 bg-stone-200 rounded-full" />
                                <span className="truncate max-w-[100px]">{book.categories[0]}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="self-center p-2 rounded-full bg-stone-100 text-stone-400 group-hover:bg-stone-900 group-hover:text-white transition-all">
                          <Plus className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                    {query.length > 2 && results.length === 0 && !isLoading && (
                      <div className="text-center py-12 text-stone-400 italic font-serif">
                        No books found for "{query}"
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-widest text-stone-400">Book Title</label>
                    <input
                      required
                      type="text"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 transition-all font-serif"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-widest text-stone-400">Author</label>
                    <input
                      required
                      type="text"
                      value={manualAuthor}
                      onChange={(e) => setManualAuthor(e.target.value)}
                      className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 transition-all font-serif"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-widest text-stone-400">Content (Separate pages with new lines)</label>
                    <textarea
                      required
                      value={manualContent}
                      onChange={(e) => setManualContent(e.target.value)}
                      className="w-full h-48 p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 transition-all font-serif resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 transition-all shadow-lg"
                  >
                    Add to Library
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
