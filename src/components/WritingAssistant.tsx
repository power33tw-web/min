import React from 'react';
import { WritingFramework, WritingFrameworkOption } from '../types';
import { LayoutGrid, FileSpreadsheet, Sparkles, HelpCircle } from 'lucide-react';

interface WritingAssistantProps {
  currentFramework: WritingFramework;
  onFrameworkChange: (framework: WritingFramework) => void;
  onApplyPrompt: (promptText: string) => void;
  disabled?: boolean;
}

export const FRAMEWORK_OPTIONS: WritingFrameworkOption[] = [
  {
    value: 'none',
    label: '自由寫作',
    description: '不套用特定寫作框架，由 AI 根據內容自由發揮。',
    prompt: '請幫我起草一篇關於此主題的新聞報導。'
  },
  {
    value: 'inverted_pyramid',
    label: '倒金字塔',
    description: '首段說明最重要的新聞要素（何人/何事），往後依序補充背景與細節。',
    prompt: '請使用「倒金字塔結構」幫我撰寫這篇新聞。將最重要的核心新聞事實（如時間、地點、主要人物、關鍵事件）放在第一段，第二段說明事件背景，剩餘段落補充次要細節。'
  },
  {
    value: '5w1h',
    label: '5W1H 分析',
    description: '嚴格確保文章涵蓋 Who, What, When, Where, Why, How 六大要素。',
    prompt: '請以「5W1H 寫作框架」來組織這篇新聞，確保內容明確解答：Who（誰）、What（發生何事）、When（時間）、Where（地點）、Why（原因）、How（如何發生與其影響）。'
  },
  {
    value: 'storytelling',
    label: '故事敘述',
    description: '以生動的場景或故事主角切入，帶出核心新聞事實，增加閱讀吸引力。',
    prompt: '請使用「故事敘述（Storytelling）框架」幫我撰寫這篇報導。請先以一個生動的故事場景、人物經歷或具體衝突為開頭吸引讀者，隨後再順理成章地導入核心新聞事實與深層意義。'
  }
];

export const WritingAssistant: React.FC<WritingAssistantProps> = ({
  currentFramework,
  onFrameworkChange,
  onApplyPrompt,
  disabled = false
}) => {
  const getIcon = (value: WritingFramework) => {
    switch (value) {
      case 'inverted_pyramid':
        return <LayoutGrid size={14} />;
      case '5w1h':
        return <FileSpreadsheet size={14} />;
      case 'storytelling':
        return <Sparkles size={14} />;
      default:
        return <HelpCircle size={14} />;
    }
  };

  return (
    <div className="assistant-panel">
      <div className="assistant-panel-title">新聞寫作引導框架</div>
      <div className="framework-chips">
        {FRAMEWORK_OPTIONS.map((option) => {
          const isActive = currentFramework === option.value;
          return (
            <button
              key={option.value}
              className={`framework-chip ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (disabled) return;
                onFrameworkChange(option.value);
                // Also trigger an automatic action/prompt to guide the user
                onApplyPrompt(option.prompt);
              }}
              title={option.description}
              disabled={disabled}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {getIcon(option.value)}
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
