import type { Message, Article, WritingSettings } from '../types';

// System Prompt guiding the AI to output in the correct news layout format
const SYSTEM_PROMPT = `你是一位專業的新聞報導寫作助理 AI Agent。你的工作是與用戶進行深入討論，並為他們撰寫高品質的新聞稿。

請遵循以下寫作與格式指南：
1. 你的回答中應包含正常的對話、解釋與建議。
2. 當你生成或修改新聞草稿時，請務必在回答的【最底部】使用以下精確格式包裹文章，以便系統自動解析並顯示在右側的編輯器中（格式中的大標題、副標題與「---」分隔線必須完全一致）：

大標題：[請輸入吸引人且專業的標題，不含 markdown 符號]
副標題：[請輸入精煉且具摘要性的副標題，不含 markdown 符號]
---
[第一段內文，請勿使用標題符號，直接寫內文]

[第二段內文]

[更多段落...]

3. 請根據用戶設定的寫作風格、框架與語氣進行量身打造：
   - 倒金字塔：最重要的新聞要素（何人、何事、何地、何時、為何）放在第一段，隨後是背景與次要細節。
   - 5W1H：結構化分析，確保涵蓋 Who, What, Where, When, Why, How。
   - 故事敘述：以人物故事或引人入勝的事件起頭，再帶出新聞主題。
4. 當用戶要求修改特定部分時，請重新輸出包含大標題、副標題、分隔線以及完整內容的新聞草稿。`;

// Mock articles data for offline/simulation mode
const MOCK_TEMPLATES: Record<string, { title: string; subtitle: string; paragraphs: string[] }> = {
  ai: {
    title: '人工智慧模型新突破：推理能力達人類頂尖學者水平',
    subtitle: '新一代多模態推理引擎問世，可自主解決複雜數學與科學難題',
    paragraphs: [
      '今日，全球領先的 AI 研究實驗室發表了最新一代的推理模型「Cortex-Sigma」。該模型在最新一輪的基準測試中展現出令人震驚的邏輯推理與科學分析能力，在數理化及程式設計等學術科目上的答題準確率高達 94.2%，首次達到並超越了人類頂尖學術專家的平均水平。',
      '據研發團隊介紹，Cortex-Sigma 採用了全新研發的「動態思維鏈解析器」（Dynamic Chain-of-Thought Parser），允許模型在回答問題前進行自主探索、自我糾錯與沙盒模擬。這項技術徹底解決了傳統大型語言模型「幻覺」嚴重與無法進行複雜多步推理的缺陷。',
      '學術界對此反應熱烈。國家科學院資訊技術所所長表示：「這標誌著 AI 正式從知識檢索與文章寫作的『創作工具』，演進為能夠進行嚴謹邏輯思考的『科研夥伴』。未來，該技術將在藥物研發、材料科學以及氣候變遷模型推算等領域發揮難以估量的巨大價值。」',
      '然而，開發團隊也提醒，隨著模型自主規劃能力的提升，安全監管必須更加嚴格。團隊目前已為該模型設置了物理級的安全硬體熔斷機制，確保其在運作自動化代碼與進行科學模擬時不會脫離安全範疇。該模型將於下月起開放給全球科學合作機構進行內測。'
    ]
  },
  tech: {
    title: '超導半導體晶片量產成功！運算效能躍升十倍且耗能減半',
    subtitle: '科技巨擘宣布攻克室溫低壓超導製程，首批商用處理器預計今年底出貨',
    paragraphs: [
      '半導體產業迎來歷史性的一天。晶片製造巨擘「泰坦半導體」（Titan Semi）今日召開全球發布會，正式宣布在室溫與常壓環境下成功實現了超導矽晶圓的商業化量產製程。這項突破將使下一代處理器的時脈極限推升至 20GHz 以上，同時發熱量與功耗均能降低 50% 以上。',
      '長期以來，晶片效能提升受限於「摩爾定律」瓶頸與電子運動產生的熱能散逸。超導晶片的問世，意味著電流在傳輸時阻抗近乎為零，徹底消除了熱功耗的物理障礙。首批基於該超導架構的伺服器晶片已通過台積電先進封裝驗證，良率超出市場預期。',
      '產業分析師預估，超導晶片將徹底改變資料中心與雲端運算的版圖。隨著 AI 運算需求呈爆炸性成長，超導技術能為算力提供幾乎無熱量限制的硬體基礎，大大緩解當前全球資料中心的電力危機與散熱成本。',
      '泰坦半導體執行長表示：「我們不只攻克了超導材料本身的穩定性，更重要地是解決了超導材料與現行矽晶圓 CMOS 製程的相容性問題。這代表超導晶片能直接利用現有的晶圓廠進行量產，不需重新建造高昂的生產線。」'
    ]
  },
  climate: {
    title: '極地暖化速度超出預期：科學家警告海平面可能提前上升一公尺',
    subtitle: '最新衛星雷達監測顯示，格陵蘭冰架裂縫正以每日數十公尺的速度擴張',
    paragraphs: [
      '聯合國氣候變遷小組（IPCC）最新發布的緊急報告指出，南北極冰川的消融速度比三年前估算的模型快了近 40%。科學家發出嚴厲警告，若不立即採取更激進的減碳措施，全球海平面可能在 2050 年前就提前上升一公尺，屆時將有超過三億人口的沿海家園面臨常態性淹水威脅。',
      '冰川學家利用歐洲太空總署（ESA）的最新高解析雷達衛星監測發現，格陵蘭島北部最大冰架的支撐部位已經出現了長達 85 公里的巨大深層裂縫。高溫的海水正從裂縫滲入冰架底部，加速其向海洋滑動。一旦該冰架崩塌，將引發連鎖效應，釋放出後方被阻擋的巨大內陸冰川。',
      '「我們正在見證一個臨界點的崩解，」綠色和平組織極地專案主任說道。「這不再是我們下一代才要面對的警訊，而是我們在十年之內就會面臨的重大考驗。基隆、淡水、高雄等沿海低窪地區在暴潮期間的淹水頻率將大幅上升。」',
      '世界各國領袖預計將在下週召開緊急氣候峰會，商討是否重啟更加嚴格的碳關稅機制以及提高對極地保護區的援助資金。科學界一致呼籲，應當立刻將減溫目標從原本的 1.5°C 調整至更具防禦性的 1.2°C。'
    ]
  }
};

// Parse raw LLM output into an Article object
export function parseArticle(text: string): Article {
  const lines = text.split('\n');
  let title = '';
  let subtitle = '';
  const paragraphs: string[] = [];

  let isBody = false;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('大標題：') || trimmed.startsWith('大標題:')) {
      title = trimmed.replace(/^大標題：|^大標題:/, '').trim();
    } else if (trimmed.startsWith('副標題：') || trimmed.startsWith('副標題:')) {
      subtitle = trimmed.replace(/^副標題：|^副標題:/, '').trim();
    } else if (trimmed.startsWith('# ')) {
      title = trimmed.replace(/^# /, '').trim();
    } else if (trimmed.startsWith('## ')) {
      subtitle = trimmed.replace(/^## /, '').trim();
    } else if (trimmed === '---' || trimmed === '內文：' || trimmed === '內文:') {
      isBody = true;
    } else {
      if (isBody || (!title && !subtitle && paragraphs.length > 0)) {
        paragraphs.push(trimmed);
      } else if (title && !subtitle && paragraphs.length === 0) {
        // If we have title but no subtitle yet, the next line is likely the subtitle
        subtitle = trimmed;
      } else {
        paragraphs.push(trimmed);
      }
    }
  }

  // Clean markdown bold symbols like **
  title = title.replace(/^\*\*|\*\*$/g, '').replace(/[\#\*]/g, '').trim();
  subtitle = subtitle.replace(/^\*\*|\*\*$/g, '').replace(/[\#\*]/g, '').trim();
  const cleanedParagraphs = paragraphs
    .map(p => p.replace(/^\*\*|\*\*$/g, '').trim())
    .filter(p => p && p !== '---' && !p.startsWith('大標題：') && !p.startsWith('副標題：'));

  return {
    title: title || '未命名文章',
    subtitle: subtitle || '無副標題',
    paragraphs: cleanedParagraphs
  };
}

// Convert Article object back to raw formatted text for editor copy
export function articleToMarkdown(article: Article): string {
  return `# ${article.title}\n\n## ${article.subtitle}\n\n${article.paragraphs.join('\n\n')}`;
}

// Stream Gemini API helper
export async function generateArticleStream(
  apiKey: string | null,
  settings: WritingSettings,
  chatHistory: Message[],
  onChunk: (text: string) => void
): Promise<string> {
  // Setup standard user message
  const userMessage = chatHistory[chatHistory.length - 1].text;
  
  // Apply prompt tuning depending on settings
  const styleDescriptions: Record<string, string> = {
    objective: '客觀中立的新聞報導，使用第三人稱，嚴禁主觀情緒，著重於事实、數據與多方觀點陳述。',
    editorial: '社論與評論，語氣具有說服力，表達明確立場，分析事件背後的深遠影響與邏輯推演。',
    social: '社群爆款新聞，標題需要極具吸引力（標題黨），內文節奏明快，加入金句與容易引起網民熱議的點。',
    investigative: '深度調查報導，細節詳實，邏輯嚴密，層層揭秘，強調證據與背景脈絡。',
    pr: '公關新聞稿，塑造正面形象，遣詞用字官方且優雅，強調品牌價值、突破性成就與未來展望。'
  };

  const frameworkDescriptions: Record<string, string> = {
    inverted_pyramid: '請使用【倒金字塔結構】寫作：將最核心的新聞要素（何人、何事、何時、何地）放在第一段；第二段提供背景脈絡；隨後段落為次要細節。',
    '5w1h': '請使用【5W1H 框架】寫作：確保文章中清晰回答 Who（主體）、What（事件）、When（時間）、Where（地點）、Why（原因）、How（過程與影響）。',
    storytelling: '請使用【故事敘述框架】寫作：以生動的人物故事、矛盾衝突或具體情境切入，吸引讀者注意力，再帶出核心新聞事實。',
    none: '自由發揮，保持結構自然流暢。'
  };

  const currentInstructions = `
當前寫作設定：
- 新聞風格：${settings.style.toUpperCase()} (${styleDescriptions[settings.style] || ''})
- 寫作框架：${settings.framework.toUpperCase()} (${frameworkDescriptions[settings.framework] || ''})
- 語氣基調：${settings.tone}
- 創意度 (Temperature)：${settings.creativity}

請在此設定下與用戶進行對話。若要寫作或修改新聞，請在回答最後嚴格按照指定格式輸出：
大標題：...
副標題：...
---
段落 1...
`;

  // Offline / Simulation Mode
  if (!apiKey) {
    return simulateStreamResponse(userMessage, settings, onChunk);
  }

  // Real Gemini API Mode
  try {
    const systemPromptText = SYSTEM_PROMPT + '\n' + currentInstructions;
    
    // Map history to Gemini API format
    // We take the last 8 messages to stay within reasonable limits and context
    const recentMessages = chatHistory.slice(-8);
    const contents = recentMessages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: contents,
          systemInstruction: {
            parts: [{ text: systemPromptText }]
          },
          generationConfig: {
            temperature: settings.creativity,
            maxOutputTokens: 2500
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API 回傳錯誤 (${response.status}): ${errText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';

    if (!reader) {
      throw new Error('無法讀取 Gemini API 的串流回應。');
    }

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // Gemini's streamGenerateContent returns JSON segments.
      // We parse the chunks by looking for JSON arrays and objects.
      // A robust parsing method: split by JSON chunks and extract parts text.
      // The stream is wrapped in a JSON array: [ { ... }, { ... } ]
      // We can clean up the brackets and commas to parse individual objects.
      let pos;
      while ((pos = buffer.indexOf('\n')) >= 0) {
        let line = buffer.substring(0, pos).trim();
        buffer = buffer.substring(pos + 1);

        if (line.startsWith(',')) {
          line = line.substring(1).trim();
        }
        if (line.startsWith('[') || line.endsWith(']')) {
          // Remove array outer boundaries
          line = line.replace(/^\[/, '').replace(/\]$/, '').trim();
        }
        if (!line) continue;

        try {
          const parsed = JSON.parse(line);
          const partText = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (partText) {
            fullText += partText;
            onChunk(fullText);
          }
        } catch (e) {
          // If JSON is incomplete, restore it to buffer and try later
          buffer = line + '\n' + buffer;
          break;
        }
      }
    }

    // Process leftover buffer
    if (buffer.trim()) {
      let line = buffer.trim();
      if (line.startsWith(',')) line = line.substring(1).trim();
      line = line.replace(/^\[/, '').replace(/\]$/, '').trim();
      try {
        const parsed = JSON.parse(line);
        const partText = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (partText) {
          fullText += partText;
          onChunk(fullText);
        }
      } catch (e) {
        // Ignore parsing errors on final incomplete chunks
      }
    }

    return fullText;

  } catch (error: any) {
    console.error('Gemini API 呼叫失敗:', error);
    throw new Error(error.message || '連線至 Gemini API 時發生未知錯誤');
  }
}

// Helper to simulate typing stream for mock mode
function simulateStreamResponse(
  prompt: string,
  settings: WritingSettings,
  onChunk: (text: string) => void
): Promise<string> {
  return new Promise((resolve) => {
    // Select template based on prompt content
    let template = MOCK_TEMPLATES.ai; // default
    let topicName = 'AI 科技研發';
    
    const p = prompt.toLowerCase();
    if (p.includes('晶片') || p.includes('超導') || p.includes('半導體') || p.includes('科技')) {
      template = MOCK_TEMPLATES.tech;
      topicName = '半導體超導技術';
    } else if (p.includes('極地') || p.includes('氣候') || p.includes('暖化') || p.includes('環保') || p.includes('溫室')) {
      template = MOCK_TEMPLATES.climate;
      topicName = '全球氣候暖化變遷';
    }

    // Tweak title and text based on settings.style and settings.framework
    let articleTitle = template.title;
    let articleSubtitle = template.subtitle;
    let articleParagraphs = [...template.paragraphs];

    if (settings.style === 'social') {
      articleTitle = `🔥 震驚全網！【${topicName}】迎來歷史性颠覆，專家警告：這次真的不一樣！`;
      articleSubtitle = `不看後悔！${articleSubtitle.substring(0, 40)}... 網友熱議：未來已來！`;
      articleParagraphs[0] = '大家快坐穩了！小編今天收到第一手爆料，半導體圈/AI圈直接炸開了鍋！這絕對是今年最狂的黑科技，沒有之一！🤯';
      articleParagraphs.push('對此你怎麼看？歡迎在下方留言跟小編一起討論！是不是覺得科技發展太快了呢？👇✨');
    } else if (settings.style === 'pr') {
      articleTitle = `引領未來新紀元：本公司今日宣布於【${topicName}】取得突破性研發成果`;
      articleSubtitle = `攜手全球頂尖戰略合作夥伴，打造更具永續性與高效能之次世代科技生態系`;
      articleParagraphs[0] = `【台北訊】作為全球創新科技的倡導者，我們非常榮幸能向大眾分享我們在「${topicName}」領域所取得的卓越成就。這不僅代表了我們技術研發的又一里程碑，更向全球用戶證明了我們推動人類生活品質進步的決心。`;
    }

    // Apply framework specific phrasing
    if (settings.framework === '5w1h') {
      articleParagraphs[0] = `【核心快訊】${articleParagraphs[0]} 針對本次事件，本台整理了 5W1H 關鍵要素如下：\n- WHO（誰）：核心研發團隊與產業界巨擘。\n- WHAT（什麼）：取得關鍵技術商業化突破。\n- WHEN（何時）：於本週召開的全球研發大會發表。\n- WHERE（哪裡）：核心實驗室與合作生產基地。\n- WHY（為什麼）：解決長期以來的物理極限與能耗痛點。\n- HOW（如何）：藉由動態架構優化與製程升級實現。`;
    } else if (settings.framework === 'storytelling') {
      articleParagraphs.unshift('半夜三點，實驗室的警示燈突然閃爍。研發團隊的工程師揉了揉疲憊的雙眼，看著螢幕上跳出的數據，簡直不敢相信自己的眼睛——那是一條趨近於完美的物理波動曲線。這八百多個日子的失敗，終於在這一刻開花結果。');
    }

    // Build response text
    const chatResponse = `好的，我已為您整理並撰寫了關於「${topicName}」的新聞報導。

我為您調整的寫作設定如下：
* 寫作風格：${settings.style.toUpperCase()}
* 寫作框架：${settings.framework.toUpperCase()}
* 語氣基調：${settings.tone}

請查看右側的文章預覽，您隨時可以直接在文章中點擊修改任何字句，或者告訴我「將第一段字眼修改得更通俗些」，我會立刻為您重寫。

以下是為您產出的新聞草稿：

大標題：${articleTitle}
副標題：${articleSubtitle}
---
${articleParagraphs.join('\n\n')}
`;

    // Stream typing simulation
    let currentIdx = 0;
    const streamSpeed = 15; // characters per tick
    const interval = setInterval(() => {
      currentIdx += streamSpeed;
      if (currentIdx >= chatResponse.length) {
        currentIdx = chatResponse.length;
        clearInterval(interval);
        onChunk(chatResponse);
        resolve(chatResponse);
      } else {
        // Output incremental substring
        onChunk(chatResponse.substring(0, currentIdx));
      }
    }, 25);
  });
}
