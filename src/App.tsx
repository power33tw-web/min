import React, { useState, useEffect } from 'react';
import { Message, WritingSettings, Article, WritingFramework } from './types';
import { ChatView } from './components/ChatView';
import { WritingAssistant } from './components/WritingAssistant';
import { ArticleView } from './components/ArticleView';
import { generateArticleStream, parseArticle } from './services/geminiService';
import { Sparkles, Newspaper } from 'lucide-react';

export const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<WritingSettings>({
    style: 'objective',
    framework: 'none',
    tone: '專業中立',
    creativity: 0.7
  });
  const [article, setArticle] = useState<Article | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  // Load API key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleApiKeyChange = (newKey: string | null) => {
    setApiKey(newKey);
    if (newKey) {
      localStorage.setItem('gemini_api_key', newKey);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  };

  const handleSendMessage = async (text: string) => {
    if (isGenerating) return;

    const userMsgId = Date.now().toString();
    const userMessage: Message = {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: new Date()
    };

    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMessage: Message = {
      id: aiMsgId,
      sender: 'assistant',
      text: '',
      timestamp: new Date(),
      isStreaming: true
    };

    const updatedMessages = [...messages, userMessage];
    setMessages([...updatedMessages, initialAiMessage]);
    setIsGenerating(true);

    try {
      await generateArticleStream(
        apiKey,
        settings,
        updatedMessages,
        (streamedText) => {
          // 1. Update AI chat message bubble text
          setMessages(prev => 
            prev.map(msg => 
              msg.id === aiMsgId 
                ? { ...msg, text: streamedText } 
                : msg
            )
          );

          // 2. Proactively parse and update the Article View in real-time!
          if (streamedText.includes('大標題：') || streamedText.includes('# ')) {
            const parsed = parseArticle(streamedText);
            // Only update if we successfully parsed at least some content
            if (parsed.title !== '未命名文章' || parsed.paragraphs.length > 0) {
              setArticle(parsed);
            }
          }
        }
      );

      // Mark streaming as done
      setMessages(prev => 
        prev.map(msg => 
          msg.id === aiMsgId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );
    } catch (err: any) {
      console.error(err);
      // Append error message to chat
      const errMsgId = (Date.now() + 2).toString();
      const errorMessage: Message = {
        id: errMsgId,
        sender: 'assistant',
        text: `❌ 發生錯誤：${err.message || '無法連線到生成伺服器。'}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev.filter(m => m.id !== aiMsgId), errorMessage]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper when clicking a framework chip to auto-apply it
  const handleApplyFrameworkPrompt = (promptText: string) => {
    // If there is an existing article, ask AI to convert it
    if (article) {
      const followUpPrompt = `請將當前的新聞報導進行重寫或調整：\n${promptText}\n\n當前報導內容：\n標題：${article.title}\n副標題：${article.subtitle}\n內文：\n${article.paragraphs.join('\n\n')}`;
      handleSendMessage(followUpPrompt);
    } else {
      // Otherwise, start a fresh draft
      handleSendMessage(promptText);
    }
  };

  const handleFrameworkChange = (framework: WritingFramework) => {
    setSettings(prev => ({ ...prev, framework }));
  };

  return (
    <div className="app-container">
      {/* Global Premium Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="logo-badge">
            <Newspaper size={16} />
          </div>
          <span className="brand-title">AI 新聞寫作助理 Agent</span>
        </div>
        
        <div className="status-indicator">
          <div className={`status-dot ${apiKey ? '' : 'simulated'}`}></div>
          <span>{apiKey ? 'Gemini 核心運作中' : '高品質模擬模式 (免金鑰)'}</span>
        </div>
      </header>

      {/* Main Panel split layout */}
      <div className="main-layout">
        {/* Left column: Writing framework & Chat Panel */}
        <div className="panel left-panel">
          <WritingAssistant
            currentFramework={settings.framework}
            onFrameworkChange={handleFrameworkChange}
            onApplyPrompt={handleApplyFrameworkPrompt}
            disabled={isGenerating}
          />
          <ChatView
            messages={messages}
            settings={settings}
            onSettingsChange={setSettings}
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
            apiKey={apiKey}
            onApiKeyChange={handleApiKeyChange}
          />
        </div>

        {/* Right column: Document layout sheet editor preview */}
        <ArticleView
          article={article}
          onArticleChange={setArticle}
        />
      </div>
    </div>
  );
};

export default App;
