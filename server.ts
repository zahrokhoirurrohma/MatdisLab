import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB max
  },
});

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada environment server.');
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

const graphSpecSchema = {
  type: Type.OBJECT,
  description: 'Spesifikasi graf interaktif dalam koordinat SVG 320x220.',
  properties: {
    title: { type: Type.STRING },
    directed: { type: Type.BOOLEAN },
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          x: { type: Type.NUMBER, description: 'Posisi X antara 40 dan 280' },
          y: { type: Type.NUMBER, description: 'Posisi Y antara 35 dan 185' },
        },
        required: ['id', 'label', 'x', 'y'],
      },
    },
    edges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          from: { type: Type.STRING },
          to: { type: Type.STRING },
          label: { type: Type.STRING },
          curvedOffset: { type: Type.NUMBER },
        },
        required: ['id', 'from', 'to'],
      },
    },
  },
  required: ['directed', 'nodes', 'edges'],
};

const analyzeResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Judul utama modul materi Matematika Diskrit dalam Bahasa Indonesia.',
    },
    subtitle: {
      type: Type.STRING,
      description: 'Subjudul ringkas 1 kalimat mengenai ruang lingkup materi.',
    },
    chapters: {
      type: Type.ARRAY,
      description: 'Daftar 3 hingga 6 bab/topik utama dari materi.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          order: { type: Type.INTEGER },
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyFormulas: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'order', 'title', 'summary', 'keyFormulas'],
      },
    },
    mindMapNodes: {
      type: Type.ARRAY,
      description:
        'Struktur pohon mind map hierarkis (12-24 simpul). Wajib ada tepat 1 node akar dengan parentId=null dan category="root", diikuti node topik (parentId ke root) dan sub-konsep (definisi/teorema/contoh dengan parentId ke node topik).',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          chapterId: { type: Type.STRING },
          parentId: { type: Type.STRING, nullable: true },
          label: { type: Type.STRING, description: 'Label singkat 2-5 kata untuk simpul mind map.' },
          category: {
            type: Type.STRING,
            description: 'Salah satu dari: root, topic, definition, theorem, example',
          },
          summary: { type: Type.STRING },
          formalDefinition: { type: Type.STRING },
          notation: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ['id', 'chapterId', 'label', 'category', 'summary'],
      },
    },
    quizzes: {
      type: Type.ARRAY,
      description:
        'Minimal 8 hingga 12 soal kuis campuran mencakup semua bab, wajib berisi kombinasi multiple_choice, short_answer, dan graph_case.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          chapterId: { type: Type.STRING },
          type: {
            type: Type.STRING,
            description: 'Salah satu dari: multiple_choice, short_answer, graph_case',
          },
          difficulty: {
            type: Type.STRING,
            description: 'Salah satu dari: Dasar, Menengah, Analisis',
          },
          prompt: { type: Type.STRING },
          explanation: { type: Type.STRING },
          graphData: graphSpecSchema,
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correctIndex: { type: Type.INTEGER },
          acceptedAnswers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          placeholder: { type: Type.STRING },
          hint: { type: Type.STRING },
          caseTask: {
            type: Type.STRING,
            description: 'Untuk graph_case: select_vertices atau count_value',
          },
          targetVertices: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'chapterId', 'type', 'difficulty', 'prompt', 'explanation'],
      },
    },
  },
  required: ['title', 'subtitle', 'chapters', 'mindMapNodes', 'quizzes'],
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseGeminiError(err: any): { code: number; status: string; message: string } {
  let code = Number(err?.status || err?.code || 500);
  let status = String(err?.statusText || '');
  let message = String(err?.message || 'Terjadi kesalahan pada server AI.');

  if (message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error) {
        if (parsed.error.code) code = Number(parsed.error.code);
        if (parsed.error.status) status = String(parsed.error.status);
        if (parsed.error.message) message = String(parsed.error.message);
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  return { code: Number.isFinite(code) ? code : 500, status, message };
}

function isTransientError(code: number, status: string, message: string): boolean {
  if ([429, 500, 502, 503, 504].includes(code)) return true;
  const upper = `${status} ${message}`.toUpperCase();
  return (
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED') ||
    upper.includes('TIMEOUT') ||
    upper.includes('ECONNRESET')
  );
}

async function generateAnalysisWithRetry(
  ai: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>
) {
  const systemInstruction =
    'Anda adalah dosen senior Matematika Diskrit dan perancang kurikulum interaktif. Outputkan hanya JSON valid sesuai skema yang diberikan.';

  const attempts: Array<{ model: string; delayMs: number; useMediumThinking: boolean }> = [
    { model: 'gemini-4-hydrogen', delayMs: 0, useMediumThinking: true },
    { model: 'gemini-4-hydrogen', delayMs: 1500, useMediumThinking: true },
    { model: 'gemini-4-hydrogen', delayMs: 3000, useMediumThinking: true },
    { model: 'gemini-3.1-flash-lite', delayMs: 1000, useMediumThinking: false },
    { model: 'gemini-3.1-flash-lite', delayMs: 2500, useMediumThinking: false },
  ];

  let lastError: any = null;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }

    try {
      const config: Record<string, any> = {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: analyzeResponseSchema,
      };
      if (attempt.useMediumThinking) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.MEDIUM };
      }

      return await ai.models.generateContent({
        model: attempt.model,
        contents: { parts },
        config,
      });
    } catch (err: any) {
      lastError = err;
      const info = parseGeminiError(err);
      console.warn(
        `Gemini call failed on ${attempt.model} (code=${info.code}, status=${info.status}): ${info.message}`
      );
      if (!isTransientError(info.code, info.status, info.message)) {
        throw err;
      }
    }
  }

  throw lastError;
}

app.post('/api/analyze-material', upload.single('file'), async (req, res) => {
  try {
    const ai = getGeminiClient();
    const customTitle = typeof req.body?.customTitle === 'string' ? req.body.customTitle.trim() : '';
    const textContent = typeof req.body?.textContent === 'string' ? req.body.textContent.trim() : '';
    const file = req.file;

    if (!file && !textContent) {
      res.status(400).json({
        error: 'Silakan unggah file materi (PDF, gambar, atau teks) atau tempel teks materi terlebih dahulu.',
      });
      return;
    }

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (file) {
      const supportedMimeTypes = [
        'application/pdf',
        'image/png',
        'image/jpeg',
        'image/webp',
        'text/plain',
        'text/markdown',
      ];
      const mimeType = file.mimetype || 'application/octet-stream';

      if (mimeType === 'text/plain' || mimeType === 'text/markdown' || file.originalname.endsWith('.txt') || file.originalname.endsWith('.md')) {
        const decodedText = file.buffer.toString('utf-8');
        parts.push({
          text: `Berikut adalah isi dokumen materi (${file.originalname}):\n\n${decodedText.slice(0, 60000)}`,
        });
      } else if (supportedMimeTypes.includes(mimeType)) {
        parts.push({
          inlineData: {
            mimeType,
            data: file.buffer.toString('base64'),
          },
        });
      } else {
        res.status(400).json({
          error: `Format file "${file.originalname}" (${mimeType}) belum didukung. Gunakan PDF, PNG/JPG, atau TXT/MD.`,
        });
        return;
      }
    }

    if (textContent) {
      parts.push({
        text: `Catatan / teks tambahan dari pengguna:\n\n${textContent.slice(0, 60000)}`,
      });
    }

    const titleHint = customTitle ? `Gunakan judul atau konteks utama: "${customTitle}".` : '';

    parts.push({
      text: `Analisis seluruh materi Matematika Diskrit di atas secara teliti dan susun menjadi modul belajar interaktif berbahasa Indonesia.
${titleHint}

Aturan Wajib:
1. Bagi materi menjadi 3 sampai 6 bab (chapters) yang runtut sesuai isi materi.
2. Buat Mind Map hierarkis (12-24 simpul):
   - Tepat 1 simpul akar dengan id "root", parentId null, category "root".
   - Setiap bab memiliki 1 simpul topik utama (category "topic", parentId "root").
   - Setiap topik memiliki 2-4 sub-simpul (category "definition", "theorem", atau "example") dengan parentId mengarah ke id simpul topik terkait.
   - Isi formalDefinition, notation (notasi matematika/himpunan yang rapi dengan simbol Unicode seperti ∈, ⊆, ∪, ∩, ∑, ∀, ∃, ⇒, ⇔), dan example yang benar-benar relevan dengan materi.
3. Buat 9 hingga 12 soal kuis yang tersebar merata ke semua bab dengan campuran:
   - multiple_choice (sertakan 4 pilihan di options dan correctIndex 0-3)
   - short_answer (sertakan array acceptedAnswers berisi variasi jawaban valid, hint, dan placeholder)
   - graph_case (sertakan graphData yang valid dengan node x antara 40-280 dan y antara 35-185, serta caseTask "select_vertices" dengan targetVertices ATAU caseTask "count_value" dengan acceptedAnswers). Jika materi bukan tentang teori graf (misal Logika, Himpunan, Relasi, atau Pohon), tetap buat graph_case berupa diagram relasi/Hasse/pohon keputusan/implikasi berarah agar pengguna bisa berinteraksi dengan graf konseptual!
4. Seluruh penjelasan (explanation) harus akurat secara matematis, jelas, dan mendidik.`,
    });

    const response = await generateAnalysisWithRetry(ai, parts);

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Model tidak mengembalikan hasil analisis. Silakan coba lagi.');
    }

    const parsed = JSON.parse(rawText);

    const moduleId = `mod-${Date.now()}`;
    const chapters = Array.isArray(parsed.chapters) && parsed.chapters.length > 0
      ? parsed.chapters.map((ch: any, idx: number) => ({
          id: String(ch.id || `ch-${idx + 1}`),
          order: typeof ch.order === 'number' ? ch.order : idx + 1,
          title: String(ch.title || `Bab ${idx + 1}`),
          summary: String(ch.summary || ''),
          keyFormulas: Array.isArray(ch.keyFormulas) ? ch.keyFormulas.map(String) : [],
        }))
      : [
          {
            id: 'ch-1',
            order: 1,
            title: parsed.title || 'Ringkasan Materi',
            summary: parsed.subtitle || 'Konsep utama dari dokumen yang diunggah.',
            keyFormulas: [],
          },
        ];

    const validCategories = new Set(['root', 'topic', 'definition', 'theorem', 'example']);
    const mindMapNodes = Array.isArray(parsed.mindMapNodes)
      ? parsed.mindMapNodes.map((node: any, idx: number) => ({
          id: String(node.id || `node-${idx}`),
          chapterId: String(node.chapterId || chapters[0].id),
          parentId: node.parentId === null || node.parentId === undefined ? null : String(node.parentId),
          label: String(node.label || `Konsep ${idx + 1}`),
          category: validCategories.has(node.category) ? node.category : idx === 0 ? 'root' : 'definition',
          summary: String(node.summary || ''),
          formalDefinition: node.formalDefinition ? String(node.formalDefinition) : undefined,
          notation: node.notation ? String(node.notation) : undefined,
          example: node.example ? String(node.example) : undefined,
        }))
      : [];

    const quizzes = Array.isArray(parsed.quizzes)
      ? parsed.quizzes.map((q: any, idx: number) => {
          const type =
            q.type === 'short_answer' || q.type === 'graph_case' ? q.type : 'multiple_choice';
          const difficulty =
            q.difficulty === 'Menengah' || q.difficulty === 'Analisis' ? q.difficulty : 'Dasar';
          return {
            id: String(q.id || `q-${idx + 1}`),
            chapterId: String(q.chapterId || chapters[0].id),
            type,
            difficulty,
            prompt: String(q.prompt || ''),
            explanation: String(q.explanation || ''),
            graphData: q.graphData && Array.isArray(q.graphData.nodes) ? q.graphData : undefined,
            options: Array.isArray(q.options) ? q.options.map(String) : undefined,
            correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
            acceptedAnswers: Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers.map(String) : undefined,
            placeholder: q.placeholder ? String(q.placeholder) : undefined,
            hint: q.hint ? String(q.hint) : undefined,
            caseTask: q.caseTask === 'select_vertices' || q.caseTask === 'count_value' ? q.caseTask : undefined,
            targetVertices: Array.isArray(q.targetVertices) ? q.targetVertices.map(String) : undefined,
          };
        })
      : [];

    res.json({
      module: {
        id: moduleId,
        title: customTitle || String(parsed.title || 'Modul Matematika Diskrit'),
        subtitle: String(parsed.subtitle || 'Modul hasil ekstraksi otomatis dari materi kuliah.'),
        sourceType: 'uploaded',
        sourceFileName: file?.originalname || 'Catatan Teks',
        createdAt: new Date().toISOString(),
        chapters,
        mindMapNodes,
        quizzes,
      },
    });
  } catch (err: any) {
    console.error('Error analyzing material:', err);
    const info = parseGeminiError(err);

    if (info.code === 403 || info.code === 400 && info.message.toUpperCase().includes('API_KEY')) {
      res.status(500).json({
        error: 'Konfigurasi GEMINI_API_KEY tidak valid atau belum aktif di panel Settings > Secrets.',
      });
      return;
    }

    if (info.code === 503 || info.status.toUpperCase() === 'UNAVAILABLE') {
      res.status(503).json({
        error:
          'Server model AI sedang mengalami lonjakan permintaan sementara (503). Sistem sudah mencoba ulang otomatis, silakan klik "Buat Mind Map & Kuis" beberapa detik lagi.',
      });
      return;
    }

    if (info.code === 429) {
      res.status(429).json({
        error:
          'Batas permintaan AI sementara tercapai (429). Tunggu beberapa saat lalu coba kirim ulang materi Anda.',
      });
      return;
    }

    res.status(500).json({
      error: info.message || 'Gagal menganalisis materi dengan Gemini API. Silakan coba lagi.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MatdisLab server running at http://localhost:${PORT}`);
  });
}

startServer();
