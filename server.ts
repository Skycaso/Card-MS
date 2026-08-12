import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 business card photo uploads
  app.use(express.json({ limit: '15mb' }));

  // Initialize Gemini AI client lazily
  function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY 尚未設定，請在 AI Studio 設定面板中設定密鑰。');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Business Card OCR endpoint using Gemini AI with retries & fallbacks
  app.post('/api/scan-card', async (req, res) => {
    try {
      const { imageBase64, mimeType = 'image/jpeg' } = req.body;

      if (!imageBase64) {
        return res.status(400).json({ error: '請提供名片圖片 Base64 資料' });
      }

      // Strip data url header if present
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

      const ai = getGeminiClient();

      const systemPrompt = `你是一個極度精準的名片 OCR 影像辨識專家。
請分析傳入的紙本名片圖片，精確擷取以下欄位，請特別注意繁體中文與英文辨識：
1. name (姓名)
2. company (公司名稱)
3. title (職稱)
4. phone (電話或手機號碼)
5. email (電子郵件)
6. address (公司地址)
7. website (官方網站或個人網址)
8. notes (備註或名片上的額外說明，例如專長、統編等)
9. suggestedTags (陣列，依據公司性質或職務建議 2~4 個關鍵標籤，例如 ["科技業", "主管", "展覽"])
10. suggestedIndustry (建議產業分類，例如 "科技業", "金融業", "製造業", "服務業", "生醫業", "教育", "其他")
11. suggestedRegion (建議地區分類，例如 "台北市", "新竹市", "台中市", "高雄市", "國外")

若名片上沒有該欄位，請填入空字串 ''，切勿捏造假資訊。`;

      const requestPayload = {
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType,
              },
            },
            {
              text: systemPrompt,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: '姓名' },
              company: { type: Type.STRING, description: '公司名稱' },
              title: { type: Type.STRING, description: '職稱' },
              phone: { type: Type.STRING, description: '電話/手機' },
              email: { type: Type.STRING, description: 'Email' },
              address: { type: Type.STRING, description: '地址' },
              website: { type: Type.STRING, description: '網站' },
              notes: { type: Type.STRING, description: '備註' },
              suggestedTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '建議標籤',
              },
              suggestedIndustry: { type: Type.STRING, description: '建議產業' },
              suggestedRegion: { type: Type.STRING, description: '建議地區' },
            },
            required: ['name', 'company', 'title', 'phone', 'email', 'address', 'website', 'notes'],
          },
        },
      };

      // Models fallback list for resilience against 503 high demand
      const modelsToTry = ['gemini-3.6-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
      let response: any = null;
      let lastErr: any = null;

      for (const modelName of modelsToTry) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            response = await ai.models.generateContent({
              ...requestPayload,
              model: modelName,
            });
            if (response?.text) break;
          } catch (err: any) {
            lastErr = err;
            console.warn(`[OCR Retry] Model ${modelName} attempt ${attempt} failed:`, err?.message || err);
            
            // Delay before retrying on 503 / 429 / high demand
            const msg = String(err?.message || '');
            const isTransient = err?.status === 503 || err?.code === 503 || msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand') || msg.includes('fetch');
            if (isTransient && attempt < 2) {
              await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
            } else if (!isTransient) {
              break; // Try next model
            }
          }
        }
        if (response?.text) break;
      }

      if (!response || !response.text) {
        throw lastErr || new Error('Gemini AI 服務暫時無法回應，請稍後再試。');
      }

      const resultText = response.text || '{}';
      const parsed = JSON.parse(resultText);

      return res.json({
        success: true,
        data: parsed,
      });
    } catch (err: any) {
      console.error('OCR Card Scan error:', err);
      const is503 = String(err?.message || '').includes('503') || String(err?.message || '').includes('high demand');
      const friendlyMessage = is503
        ? 'AI 模型目前高負載中 (503)，請點擊下方「重新嘗試」按鈕，或選擇範例名片體驗辨識！'
        : (err.message || '名片辨識失敗，請重新拍攝或檢查圖片格式。');

      return res.status(500).json({
        error: friendlyMessage,
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
