import React, { useState, useEffect, useRef } from 'react';

interface CommentsProps {
  slug: string;
}

interface LocalComment {
  id: string;
  author: string;
  email: string;
  content: string;
  createdAt: string;
}

export const Comments: React.FC<CommentsProps> = ({ slug }) => {
  const [commentMode, setCommentMode] = useState<'guest' | 'github'>('guest');
  const [comments, setComments] = useState<LocalComment[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const giscusContainerRef = useRef<HTMLDivElement>(null);

  const storageKey = `comments_blog_${slug}`;

  // Load existing guest comments for this article from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setComments(JSON.parse(stored));
      } else {
        setComments([]);
      }
    } catch {
      setComments([]);
    }
  }, [slug, storageKey]);

  // Handle Giscus script injection when GitHub mode is selected
  useEffect(() => {
    if (commentMode !== 'github' || !giscusContainerRef.current) return;

    // Clean any prior script instance
    giscusContainerRef.current.innerHTML = '';

    const repo = import.meta.env.VITE_GISCUS_REPO || 'zimkk/portfolio';
    const repoId = import.meta.env.VITE_GISCUS_REPO_ID || 'R_kgDONjA9-w';
    const category = import.meta.env.VITE_GISCUS_CATEGORY || 'General';
    const categoryId = import.meta.env.VITE_GISCUS_CATEGORY_ID || 'DIC_kwDONjA9-84Cll0V';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'bottom');
    script.setAttribute('data-theme', document.documentElement.dataset.theme === 'dark' ? 'transparent_dark' : 'light');
    script.setAttribute('data-lang', 'en');
    script.setAttribute('crossorigin', 'anonymous');
    script.async = true;

    giscusContainerRef.current.appendChild(script);
  }, [commentMode, slug]);

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim()) return;

    const newComment: LocalComment = {
      id: `comm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      author: authorName.trim(),
      email: authorEmail.trim(),
      content: commentText.trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [newComment, ...comments];
    setComments(updated);

    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (err) {
      console.warn('Could not save comment to local storage:', err);
    }

    setIsSuccess(true);
    setCommentText('');

    setTimeout(() => {
      setIsSuccess(false);
    }, 4000);
  };

  const formatCommentDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <section className="comments" id="comments" aria-labelledby="comments-title">
      <div className="comments-head">
        <h2 id="comments-title" className="subtitle">Discuss this note</h2>
        <div className="tabs">
          <button type="button" aria-pressed={commentMode === 'guest'} onClick={() => setCommentMode('guest')}>Quick comment</button>
          <button type="button" aria-pressed={commentMode === 'github'} onClick={() => setCommentMode('github')}>With GitHub</button>
        </div>
      </div>

      {commentMode === 'guest' ? (
        <>
          <form onSubmit={handleGuestSubmit} className="comment-form">
            <label>
              <span>Name</span>
              <input type="text" required autoComplete="name" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
            </label>
            <label>
              <span>Email, optional</span>
              <input type="email" autoComplete="email" value={authorEmail} onChange={(e) => setAuthorEmail(e.target.value)} />
            </label>
            <label className="is-full">
              <span>Comment</span>
              <textarea required rows={4} value={commentText} onChange={(e) => setCommentText(e.target.value)} />
            </label>
            <div className="form-foot is-full">
              <button type="submit" className="btn" disabled={!authorName.trim() || !commentText.trim()}>Save comment</button>
              <p role="status">{isSuccess ? 'Saved.' : 'Quick comments stay in this browser. Use GitHub to reply in public.'}</p>
            </div>
          </form>
          {comments.length > 0 && (
            <ul className="comment-list">
              {comments.map((comment) => (
                <li key={comment.id}>
                  <p><b>{comment.author}</b> <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt)}</time></p>
                  <p>{comment.content}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <div ref={giscusContainerRef} className="giscus-slot" />
      )}
    </section>
  );
};

export default Comments;
