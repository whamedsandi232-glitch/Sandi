import React, { useState } from 'react';
import { BookOpen, Search, Bookmark, Settings, User, ChevronLeft, ChevronRight, Type, Moon, Sun, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AudioPlayer } from './components/AudioPlayer';
import { NotesSidebar, type Highlight, type BookmarkItem } from './components/NotesSidebar';
import { SearchModal } from './components/SearchModal';
import { BookDetailsModal } from './components/BookDetailsModal';
import { SummarySection } from './components/SummarySection';
import { type Book } from './services/books';
import { useEffect } from 'react';
import { Highlighter, Trash2, X, Info } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const INITIAL_BOOK: Book = {
  id: 'gatsby',
  title: "The Great Gatsby",
  author: "F. Scott Fitzgerald",
  publishedDate: "1925",
  categories: ["Fiction", "Classic"],
  description: "The Great Gatsby is a 1925 novel by American writer F. Scott Fitzgerald. Set in the Jazz Age on Long Island, near New York City, the novel depicts first-person narrator Nick Carraway's interactions with mysterious millionaire Jay Gatsby and Gatsby's obsession to reunite with his former lover, Daisy Buchanan.",
  pageCount: 180,
  thumbnail: "https://books.google.com/books/content?id=iXn5U2uS_98C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  content: [
    "In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since.",
    "\"Whenever you feel like criticizing any one,\" he told me, \"just remember that all the people in this world haven't had the advantages that you've had.\"",
    "He didn't say any more, but we've always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I'm inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.",
    "The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men.",
    "Most of the confidences were unsought—frequently I have feigned sleep, preoccupation, or a hostile levity when I realized by some unmistakable sign that an intimate revelation was quivering on the horizon; for the intimate revelations of young men, or at least the terms in which they express them, are usually plagiaristic and marred by obvious suppressions."
  ]
};

export default function App() {
  const [currentBook, setCurrentBook] = useState<Book>(INITIAL_BOOK);
  const [currentPage, setCurrentPage] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [showFontControls, setShowFontControls] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [selection, setSelection] = useState<{ text: string, start: number, end: number } | null>(null);

  useEffect(() => {
    const savedH = localStorage.getItem('lumina_highlights');
    if (savedH) setHighlights(JSON.parse(savedH));
    
    const savedB = localStorage.getItem('lumina_bookmarks');
    if (savedB) setBookmarks(JSON.parse(savedB));
  }, []);

  useEffect(() => {
    localStorage.setItem('lumina_highlights', JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem('lumina_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) {
      setSelection(null);
      return;
    }

    const text = sel.toString();
    const range = sel.getRangeAt(0);
    const container = range.commonAncestorContainer;
    
    // Ensure we are selecting within the book content
    const contentElement = document.getElementById('book-content');
    if (!contentElement || !contentElement.contains(container)) {
      setSelection(null);
      return;
    }

    // This is a simplified way to get indices. 
    // In a real app with complex HTML it's harder, but here it's just one paragraph.
    const fullText = currentBook.content[currentPage];
    const startIndex = fullText.indexOf(text); // Note: this might find the wrong occurrence if text repeats
    
    if (startIndex !== -1) {
      setSelection({
        text,
        start: startIndex,
        end: startIndex + text.length
      });
    }
  };

  const addHighlight = (color: string) => {
    if (!selection) return;
    
    const newHighlight: Highlight = {
      id: crypto.randomUUID(),
      bookTitle: currentBook.title,
      page: currentPage + 1,
      text: selection.text,
      startIndex: selection.start,
      endIndex: selection.end,
      color,
      timestamp: Date.now()
    };

    setHighlights([...highlights, newHighlight]);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  };

  const deleteHighlight = (id: string) => {
    setHighlights(highlights.filter(h => h.id !== id));
  };

  const toggleBookmark = () => {
    const existing = bookmarks.find(b => b.bookTitle === currentBook.title && b.page === currentPage + 1);
    if (existing) {
      setBookmarks(bookmarks.filter(b => b.id !== existing.id));
    } else {
      const newBookmark: BookmarkItem = {
        id: crypto.randomUUID(),
        bookTitle: currentBook.title,
        page: currentPage + 1,
        timestamp: Date.now(),
        previewText: currentBook.content[currentPage].substring(0, 100) + '...'
      };
      setBookmarks([...bookmarks, newBookmark]);
    }
  };

  const deleteBookmark = (id: string) => {
    setBookmarks(bookmarks.filter(b => b.id !== id));
  };

  const isBookmarked = bookmarks.some(b => b.bookTitle === currentBook.title && b.page === currentPage + 1);

  const renderContentWithHighlights = () => {
    const text = currentBook.content[currentPage];
    const pageHighlights = highlights
      .filter(h => h.bookTitle === currentBook.title && h.page === currentPage + 1)
      .sort((a, b) => a.startIndex - b.startIndex);

    if (pageHighlights.length === 0) return text;

    const parts = [];
    let lastIndex = 0;

    pageHighlights.forEach((h, i) => {
      // Add text before highlight
      if (h.startIndex > lastIndex) {
        parts.push(text.substring(lastIndex, h.startIndex));
      }
      // Add highlighted text
      parts.push(
        <mark 
          key={h.id} 
          style={{ backgroundColor: h.color + '44', borderBottom: `2px solid ${h.color}` }}
          className="rounded-sm px-0.5"
        >
          {text.substring(h.startIndex, h.endIndex)}
        </mark>
      );
      lastIndex = h.endIndex;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  };

  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, currentBook.content.length - 1));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 0));

  const handleSelectBook = (book: Book) => {
    setCurrentBook(book);
    setCurrentPage(0);
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'bg-stone-950 text-stone-200' : 'bg-stone-50 text-stone-900'}`}>
      {/* Navigation Rail */}
      <nav className="fixed left-0 top-0 h-full w-20 border-r border-stone-200/50 flex flex-col items-center py-8 gap-8 z-50 bg-inherit">
        <div className="w-12 h-12 rounded-2xl bg-stone-900 flex items-center justify-center text-white mb-4">
          <BookOpen className="w-6 h-6" />
        </div>
        <NavButton 
          icon={<Search />} 
          isActive={isSearchOpen} 
          onClick={() => setIsSearchOpen(true)} 
        />
        <NavButton 
          icon={<Bookmark />} 
          isActive={isNotesOpen} 
          onClick={() => setIsNotesOpen(!isNotesOpen)} 
        />
        <NavButton icon={<Settings />} />
        <div className="mt-auto">
          <NavButton icon={<User />} />
        </div>
      </nav>

      <NotesSidebar 
        isOpen={isNotesOpen} 
        onClose={() => setIsNotesOpen(false)} 
        currentPage={currentPage}
        bookTitle={currentBook.title}
        highlights={highlights}
        onDeleteHighlight={deleteHighlight}
        bookmarks={bookmarks}
        onDeleteBookmark={deleteBookmark}
        onJumpToPage={(page) => {
          setCurrentPage(page);
          setIsNotesOpen(false);
        }}
        toc={currentBook.toc}
      />

      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        onSelectBook={handleSelectBook} 
      />

      <BookDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        book={currentBook}
      />

      <main className="pl-20 max-w-5xl mx-auto pt-12 pb-32 px-8">
        {/* Header */}
        <header className="mb-16 flex justify-between items-end">
          <div className="flex items-center gap-6">
            <div className="w-24 h-36 bg-stone-100 rounded-xl overflow-hidden shadow-md border border-stone-200 flex-shrink-0">
              {currentBook.thumbnail ? (
                <img 
                  src={currentBook.thumbnail} 
                  alt={currentBook.title} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300">
                  <BookOpen className="w-8 h-8" />
                </div>
              )}
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-widest opacity-50 mb-2 block">Currently Reading</span>
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-serif font-bold tracking-tight mb-1">{currentBook.title}</h1>
                <button 
                  onClick={() => setIsDetailsOpen(true)}
                  className="p-2 hover:bg-stone-100 rounded-full text-stone-400 transition-colors"
                  title="Book Details"
                >
                  <Info className="w-5 h-5" />
                </button>
              </div>
              <p className="text-stone-500 italic">{currentBook.author}</p>
            </div>
          </div>
          
          <div className="flex gap-4 items-center">
            <button 
              onClick={toggleBookmark}
              className={cn(
                "p-3 rounded-xl border transition-all",
                isBookmarked 
                  ? "bg-stone-900 text-white border-stone-900" 
                  : "border-stone-200 hover:bg-stone-100 text-stone-400"
              )}
              title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
            >
              <Bookmark className={cn("w-5 h-5", isBookmarked && "fill-current")} />
            </button>

            <AnimatePresence>
              {showFontControls && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-stone-200 shadow-sm"
                >
                  <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400">Size</span>
                  <input
                    type="range"
                    min="14"
                    max="24"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value))}
                    className="w-24 h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-stone-900"
                  />
                  <span className="text-xs font-mono w-4">{fontSize}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-3 rounded-xl border border-stone-200 hover:bg-stone-100 transition-colors"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setShowFontControls(!showFontControls)}
              className={`p-3 rounded-xl border border-stone-200 transition-colors ${showFontControls ? 'bg-stone-900 text-white border-stone-900' : 'hover:bg-stone-100'}`}
            >
              <Type className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Reading Area */}
        <div className="relative" onMouseUp={handleMouseUp}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="font-serif leading-relaxed text-justify select-text"
              style={{ fontSize: `${fontSize}px` }}
              id="book-content"
            >
              <div className="mb-8 first-letter:text-5xl first-letter:font-bold first-letter:mr-3 first-letter:float-left">
                {renderContentWithHighlights()}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Highlight Toolbar */}
          <AnimatePresence>
            {selection && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="fixed bottom-32 left-1/2 -translate-x-1/2 bg-white shadow-xl border border-stone-200 rounded-full p-2 flex items-center gap-2 z-[80]"
              >
                <div className="flex items-center gap-1 px-2 border-r border-stone-100 mr-1">
                  <Highlighter className="w-4 h-4 text-stone-400" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400">Highlight</span>
                </div>
                {[
                  { name: 'Yellow', value: '#fef08a' },
                  { name: 'Green', value: '#bbf7d0' },
                  { name: 'Blue', value: '#bfdbfe' },
                  { name: 'Red', value: '#fecaca' }
                ].map(color => (
                  <button
                    key={color.value}
                    onClick={() => addHighlight(color.value)}
                    className="w-8 h-8 rounded-full border border-stone-100 hover:scale-110 transition-transform shadow-sm"
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
                <button 
                  onClick={() => setSelection(null)}
                  className="p-2 hover:bg-stone-50 rounded-full text-stone-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center mt-24 pt-8 border-t border-stone-200/50">
            <button 
              onClick={prevPage}
              disabled={currentPage === 0}
              className="flex items-center gap-2 text-sm font-medium hover:translate-x-[-4px] transition-transform disabled:opacity-30 disabled:hover:translate-x-0"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            
            <div className="text-xs font-mono opacity-40">
              PAGE {currentPage + 1} OF {currentBook.content.length}
            </div>

            <button 
              onClick={nextPage}
              disabled={currentPage === currentBook.content.length - 1}
              className="flex items-center gap-2 text-sm font-medium hover:translate-x-[4px] transition-transform disabled:opacity-30 disabled:hover:translate-x-0"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <SummarySection book={currentBook} />
        </div>
      </main>

      {/* Floating Audio Player */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50">
        <AudioPlayer text={currentBook.content[currentPage]} />
      </div>
    </div>
  );
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function NavButton({ icon: Icon, isActive, onClick }: { icon: React.ReactNode, isActive?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-3 rounded-xl transition-all ${isActive ? 'bg-stone-900 text-white' : 'text-stone-400 hover:text-stone-900 hover:bg-stone-100'}`}
    >
      {React.isValidElement(Icon) ? React.cloneElement(Icon as React.ReactElement<any>, { className: "w-6 h-6" }) : Icon}
    </button>
  );
}
