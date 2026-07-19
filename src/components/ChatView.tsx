import React, { useState, useRef, useEffect } from 'react';
import { Message, WritingSettings, WritingStyle, WritingStyleOption } from '../types';
import { Send, Key, Sliders, X, Sparkles } from 'lucide-react';

interface ChatViewProps {
  messages: Message[];
  settings: WritingSettings;
  onSettingsChange: (settings: WritingSettings) => void;
  onSendMessage: (text: string) => void;
  isGenerating: boolean;
  apiKey: string | null;
  onApiKeyChange: (key: string | null) => void;
}

export const STYLE_OPTIONS: WritingStyleOption[] = [
  {
    value: 'objective',
    label: '客觀報導',
    description: '中立客觀、注重事實與引述'
  },
  {
    value: 'editorial',
    label: '社論評論',
    description: '表達立場、深度解析與論述'
  },
  {
    value: 'social',
    label: '社群爆款',
    description: '吸睛標題、快節奏、容易轉發'
  },
  {
    value: 'investigative',
    label: '調查報導',
    description: '細節扎實、層層深入、長篇脈絡'
  },
  {
    value: 'pr',
    label: '公關新聞',
    description: '宣傳品牌、官方得體、正面塑造'
  }
];

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  settings,
  onSettingsChange,
  onSendMessage,
  isGenerating,
  apiKey,
  onApiKeyChange
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey || '');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isGenerating) return;
    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const saveApiKey = () => {
    onApiKeyChange(tempApiKey.trim() ? tempApiKey.trim() : null);
    setShowSettingsModal(false);
  };

  return (
    <div className="panel left-panel">
      {/* Settings Bar */}
      <div className="panel-header">
        <div className="settings-row">
          <div className="settings-title">新聞寫作風格與設定</div>
          <button 
            className="api-key-btn" 
            onClick={() => {
              setTempApiKey(apiKey || '');
              setShowSettingsModal(true);
            }}
          >
            <Key size={12} />
            {apiKey ? 'API 已設定' : '設定 Gemini API Key'}
          </button>
        </div>

        <div className="presets-container">
          {STYLE_OPTIONS.map((opt) => {
            const isActive = settings.style === opt.value;
            return (
              <div
                key={opt.value}
                className={`preset-card ${isActive ? 'active' : ''}`}
                onClick={() => onSettingsChange({ ...settings, style: opt.value })}
              >
                <div className="preset-card-title">{opt.label}</div>
                <div className="preset-card-desc">{opt.description}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-article-state" style={{ height: '100%', padding: '20px' }}>
            <Sparkles className="empty-icon animate-pulse" size={40} style={{ color: 'var(--accent-green)' }} />
            <div className="empty-title">歡迎來到 AI 新聞助理</div>
            <div className="empty-desc">
              請在此輸入您想撰寫的新聞主題、採訪大綱或關鍵數據，我會協助您完成撰寫。
            </div>
            <div className="framework-chips" style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: '10px' }}>
              <button className="framework-chip" onClick={() => onSendMessage("幫我寫一篇關於最新人工智慧發展的報導")}>
                💡 智慧模型新突破
              </button>
              <button className="framework-chip" onClick={() => onSendMessage("幫我寫一篇超導體半導體晶片量產的新聞")}>
                ⚡ 晶片量產突破
              </button>
              <button className="framework-chip" onClick={() => onSendMessage("幫我寫一篇關於南北極暖化的氣候報告")}>
                🌍 極地冰川危機
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message-bubble ${msg.sender}`}>
              <div className={`message-meta ${msg.sender}`}>
                {msg.sender === 'user' ? '您' : 'AI 新聞寫作助理'}
              </div>
              <div className="message-content">
                {/* Strip the parsing block for clean chat reading if it contains 大標題： */}
                {msg.text.includes('大標題：') 
                  ? msg.text.split('大標題：')[0] + '\n*(新聞草稿已同步載入至右側)*'
                  : msg.text}
              </div>
            </div>
          ))
        )}

        {isGenerating && (
          <div className="message-bubble assistant">
            <div className="message-meta assistant">AI 新聞寫作助理正在思考與撰寫...</div>
            <div className="message-content">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Area */}
      <div className="chat-input-area">
        <form onSubmit={handleSubmit}>
          <div className="chat-input-wrapper">
            <textarea
              className="chat-input"
              placeholder="與 AI 對話，討論新聞主題、風格或進行修改微調..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isGenerating}
            />
            <button
              type="submit"
              className={`send-btn ${inputValue.trim() && !isGenerating ? 'active' : ''}`}
              disabled={!inputValue.trim() || isGenerating}
            >
              <Send size={18} />
            </button>
          </div>

          <div className="sliders-row">
            <div className="slider-group">
              <span className="input-label" title="寫作語氣基調">寫作語氣:</span>
              <input
                type="text"
                value={settings.tone}
                onChange={(e) => onSettingsChange({ ...settings, tone: e.target.value })}
                disabled={isGenerating}
                placeholder="專業中立"
              />
            </div>
            <div className="slider-group">
              <span className="input-label" title="創意度 (Temperature)">創意度:</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.creativity}
                onChange={(e) => onSettingsChange({ ...settings, creativity: parseFloat(e.target.value) })}
                disabled={isGenerating}
              />
              <span style={{ minWidth: '20px', textAlign: 'right' }}>{settings.creativity}</span>
            </div>
          </div>
        </form>
      </div>

      {/* Settings Modal (API Key) */}
      {showSettingsModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title">API 金鑰與模型配置</div>
              <button className="close-btn" onClick={() => setShowSettingsModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="input-label">Gemini API Key</div>
              <input
                type="password"
                className="text-input"
                placeholder="在此輸入您的 Gemini API 金鑰 (AI_KEY)..."
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
              />
              <div className="info-text">
                提示：若留空，系統將會以極高真實度的「模擬模式」運作，內建多套針對科技、超導、暖化主題的範本進行動態風格切換，免配置即可體驗完整的新聞助理工作流。
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="action-btn" 
                onClick={() => setShowSettingsModal(false)}
              >
                取消
              </button>
              <button 
                className="action-btn primary" 
                onClick={saveApiKey}
              >
                儲存金鑰
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
