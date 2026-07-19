export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface Article {
  title: string;
  subtitle: string;
  paragraphs: string[];
}

export type WritingStyle = 'objective' | 'editorial' | 'social' | 'investigative' | 'pr';

export interface WritingStyleOption {
  value: WritingStyle;
  label: string;
  description: string;
}

export type WritingFramework = 'inverted_pyramid' | '5w1h' | 'storytelling' | 'none';

export interface WritingFrameworkOption {
  value: WritingFramework;
  label: string;
  description: string;
  prompt: string;
}

export interface WritingSettings {
  style: WritingStyle;
  framework: WritingFramework;
  tone: string; // e.g. "專業中立", "幽默諷刺", "激昂鼓舞", "故事敘述"
  creativity: number; // 0.0 to 1.0 (temperature)
}
