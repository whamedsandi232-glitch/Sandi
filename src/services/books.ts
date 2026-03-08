export interface TocItem {
  title: string;
  page: number;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  content: string[];
  thumbnail?: string;
  publishedDate?: string;
  categories?: string[];
  description?: string;
  pageCount?: number;
  toc?: TocItem[];
}

export async function searchBooks(query: string): Promise<Book[]> {
  if (!query) return [];
  
  try {
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10`);
    const data = await response.json();
    
    if (!data.items) return [];
    
    return data.items.map((item: any) => {
      const info = item.volumeInfo;
      // Google Books API doesn't provide full content for free, 
      // so we'll generate some placeholder content based on the description or just mock it for this demo
      const description = info.description || "No description available for this classic.";
      const content = description.split('. ').filter((s: string) => s.length > 10);
      
      // Generate mock TOC
      const toc: TocItem[] = [
        { title: "Introduction", page: 1 },
        { title: "Chapter 1: The Beginning", page: Math.min(2, content.length) },
        { title: "Chapter 2: The Journey", page: Math.min(5, content.length) },
        { title: "Conclusion", page: content.length }
      ].filter(item => item.page <= content.length);

      return {
        id: item.id,
        title: info.title,
        author: info.authors?.join(', ') || 'Unknown Author',
        thumbnail: info.imageLinks?.thumbnail,
        content: content.length > 0 ? content : [description],
        publishedDate: info.publishedDate,
        categories: info.categories,
        description: info.description,
        pageCount: info.pageCount,
        toc: toc.length > 0 ? toc : undefined
      };
    });
  } catch (error) {
    console.error("Error searching books:", error);
    return [];
  }
}
