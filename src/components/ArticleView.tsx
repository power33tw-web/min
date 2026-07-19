import React, { useRef, useEffect, useState } from 'react';
import { Article } from '../types';
import { Copy, FileText, Check, Feather } from 'lucide-react';
import { articleToMarkdown } from '../services/geminiService';

interface ArticleViewProps {
  article: Article | null;
  onArticleChange: (article: Article) => void;
}

// Auto-resizing textarea component for inline editing
const AutoResizeTextarea: React.FC<{
  value: string;
  onChange: (val: string) => void;
  className: string;
  placeholder?: string;
}> = ({ value, onChange, className, placeholder }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const el = ref.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`editable-element ${className}`}
      style={{
        border: 'none',
        background: 'transparent',
        outline: 'none',
        width: '100%',
        resize: 'none',
        fontFamily: 'inherit',
        fontSize: 'inherit',
        fontWeight: 'inherit',
        lineHeight: 'inherit',
        color: 'inherit',
        overflow: 'hidden',
        display: 'block'
      }}
      placeholder={placeholder}
      rows={1}
    />
  );
};

export const ArticleView: React.FC<ArticleViewProps> = ({
  article,
  onArticleChange
}) => {
  const [copiedType, setCopiedType] = useState<'markdown' | 'text' | null>(null);

  if (!article) {
    return (
      <div className="right-panel">
        <div className="empty-article-state">
          <Feather className="empty-icon animate-bounce" size={48} style={{ color: 'var(--text-muted)' }} />
          <div className="empty-title">尚未生成新聞稿</div>
          <div className="empty-desc">
            請在左側與 AI 新聞助理討論您的寫作主題，或直接點選預設主題以開始生成文章草稿。
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const getWordCount = () => {
    const text = `${article.title} ${article.subtitle} ${article.paragraphs.join(' ')}`;
    // Count Chinese characters
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    // Count English words (splitting by spaces and punctuation)
    const englishWords = text
      .replace(/[\u4e00-\u9fa5]/g, ' ')
      .split(/[\s,.\-\/]+/g)
      .filter(w => w.trim().length > 0).length;
    
    return chineseChars + englishWords;
  };

  const wordCount = getWordCount();
  // Average reading speed: 400 words per minute for combined text
  const readingTime = Math.max(1, Math.ceil(wordCount / 400));

  const handleTitleChange = (newTitle: string) => {
    onArticleChange({ ...article, title: newTitle });
  };

  const handleSubtitleChange = (newSubtitle: string) => {
    onArticleChange({ ...article, subtitle: newSubtitle });
  };

  const handleParagraphChange = (index: number, newContent: string) => {
    const updatedParagraphs = [...article.paragraphs];
    updatedParagraphs[index] = newContent;
    onArticleChange({ ...article, paragraphs: updatedParagraphs });
  };

  const handleCopyMarkdown = () => {
    const md = articleToMarkdown(article);
    navigator.clipboard.writeText(md);
    setCopiedType('markdown');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleCopyPlainText = () => {
    const text = `${article.title}\n${article.subtitle}\n\n${article.paragraphs.join('\n\n')}`;
    navigator.clipboard.writeText(text);
    setCopiedType('text');
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="right-panel">
      <div className="article-container">
        {/* Statistics and copy tools bar */}
        <div className="article-toolbar">
          <div className="article-stats">
            <div className="stat-item">
              <FileText size={14} />
              <span>字數統計: <strong>{wordCount}</strong> 字</span>
            </div>
            <div className="stat-item">
              <span>預估閱讀時間: <strong>{readingTime}</strong> 分鐘</span>
            </div>
          </div>

          <div className="article-actions">
            <button className="action-btn" onClick={handleCopyPlainText}>
              {copiedType === 'text' ? (
                <>
                  <Check size={13} style={{ color: 'var(--accent-green)' }} />
                  <span style={{ color: 'var(--accent-green)' }}>已複製純文字</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>複製純文字</span>
                </>
              )}
            </button>
            <button className="action-btn primary" onClick={handleCopyMarkdown}>
              {copiedType === 'markdown' ? (
                <>
                  <Check size={13} />
                  <span>已複製 MD 格式</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>複製 Markdown</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Paper visual stylesheet editor wrapper */}
        <div className="article-sheet-wrapper">
          <div className="article-sheet">
            {/* Title editable textarea */}
            <AutoResizeTextarea
              value={article.title}
              onChange={handleTitleChange}
              className="article-title"
              placeholder="請輸入大標題..."
            />

            {/* Subtitle editable textarea */}
            <AutoResizeTextarea
              value={article.subtitle}
              onChange={handleSubtitleChange}
              className="article-subtitle"
              placeholder="請輸入副標題..."
            />

            {/* Body paragraphs list editable textareas */}
            <div className="article-body">
              {article.paragraphs.map((para, idx) => (
                <AutoResizeTextarea
                  key={idx}
                  value={para}
                  onChange={(val) => handleParagraphChange(idx, val)}
                  className="article-paragraph"
                  placeholder="請輸入段落內容..."
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
