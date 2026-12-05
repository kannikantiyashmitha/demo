import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'agrisahay-api' });
  });

  // Smart Resource Recommendation Endpoint
  app.post('/api/ai/recommend', async (req, res) => {
    try {
      const {
        crop = 'Paddy',
        landAreaAcres = 2.5,
        district = 'Guntur',
        village = 'Tenali',
        need = 'Land preparation and harvesting support',
        lang = 'en',
        availableResources = [],
      } = req.body ?? {};

      if (typeof crop !== 'string' || typeof need !== 'string' || !need.trim()) {
        res.status(400).json({ error: 'Crop and agricultural need description are required.' });
        return;
      }

      const ai = getGeminiClient();
      const languageDirective =
        lang === 'te'
          ? 'Respond with clear, natural Telugu (తెలుగు) text for summary, reason, and costSavingTip so Andhra Pradesh farmers can read easily, while keeping enum codes (category, priority) in English.'
          : 'Respond in clear, farmer-friendly English tailored to Andhra Pradesh agriculture.';

      const resourceCatalogText = Array.isArray(availableResources)
        ? availableResources
            .slice(0, 20)
            .map(
              (r: { id?: string; category?: string; subType?: string; title?: string; district?: string; priceInr?: number; pricingUnit?: string }) =>
                `- ID:${r.id} | ${r.category}/${r.subType} | ${r.title} | ${r.district} | ₹${r.priceInr}/${r.pricingUnit}`
            )
            .join('\n')
        : '';

      const prompt = `You are an agricultural operations advisor for Agrisahay in Andhra Pradesh, India.
Farmer profile:
- District: ${String(district).slice(0, 80)}, Village: ${String(village).slice(0, 80)}
- Crop: ${String(crop).slice(0, 60)}
- Landholding: ${Number(landAreaAcres) || 2} acres
- Immediate requirement: ${String(need).slice(0, 500)}

Available platform listings (match IDs where relevant):
${resourceCatalogText || 'Standard tractors, harvesters, labour teams, grain warehouses, cold storage, mini trucks.'}

${languageDirective}
Provide practical, cost-saving rental recommendations across the 4 Agrisahay categories (machinery, labour, storage, transport). Identify if shared machinery booking is advantageous for this landholding size.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: 'Concise overall recommendation summary.' },
              costSavingTip: { type: Type.STRING, description: 'Specific shared rental or timing cost-saving tip.' },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING, description: 'One of: machinery, labour, storage, transport' },
                    subType: { type: Type.STRING, description: 'Specific resource type like Tractor, Harvester, Cold Storage, Mini Truck' },
                    priority: { type: Type.STRING, description: 'One of: High, Medium, Optional' },
                    reason: { type: Type.STRING, description: 'Practical reason tailored to the farmer crop and acreage.' },
                    estimatedBudgetInr: { type: Type.NUMBER, description: 'Realistic estimated cost in INR.' },
                    sharedRentalEligible: { type: Type.BOOLEAN, description: 'True if smallholder shared rental reduces cost.' },
                    matchedResourceIds: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'IDs from the provided catalog that match this recommendation.',
                    },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate AI recommendation.';
      console.error('AI Recommend Error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Farm Operation Planner Endpoint
  app.post('/api/ai/planner', async (req, res) => {
    try {
      const {
        crop = 'Paddy (Samba Masuri)',
        soilType = 'Alluvial Clay Loam',
        landAreaAcres = 3,
        district = 'Vijayawada',
        sowingDate = '2026-06-15',
        lang = 'en',
      } = req.body ?? {};

      if (typeof crop !== 'string' || !crop.trim()) {
        res.status(400).json({ error: 'Crop name is required for planning.' });
        return;
      }

      const ai = getGeminiClient();
      const languageDirective =
        lang === 'te'
          ? 'Write all descriptive fields (planTitle, stageName, recommendedResourceType, agronomicTip, sharedBookingAdvice) in natural Telugu (తెలుగు), keeping resourceCategory in English (machinery|labour|storage|transport).'
          : 'Write all fields in clear, practical English for Andhra Pradesh farmers.';

      const prompt = `Create a complete seasonal Farm Operation & Resource Rental Plan for an Andhra Pradesh farmer:
- Crop: ${String(crop).slice(0, 80)}
- Soil Type: ${String(soilType).slice(0, 80)}
- Land Area: ${Number(landAreaAcres) || 2} acres
- District: ${String(district).slice(0, 80)}
- Target Sowing / Cycle Start Date: ${String(sowingDate).slice(0, 20)}

${languageDirective}
Cover 5 to 6 sequential stages from land preparation through sowing/transplantation, crop care/spraying, harvesting, storage, and market transport. Include realistic INR cost estimates in Andhra Pradesh.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              planTitle: { type: Type.STRING },
              totalEstimatedCostInr: { type: Type.NUMBER },
              potentialSharedSavingsInr: { type: Type.NUMBER },
              stages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stageNumber: { type: Type.INTEGER },
                    stageName: { type: Type.STRING },
                    weekRange: { type: Type.STRING },
                    resourceCategory: { type: Type.STRING, description: 'machinery, labour, storage, or transport' },
                    recommendedResourceType: { type: Type.STRING },
                    estimatedQuantity: { type: Type.STRING },
                    estimatedCostInr: { type: Type.NUMBER },
                    agronomicTip: { type: Type.STRING },
                    sharedBookingAdvice: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate farm operation plan.';
      console.error('AI Planner Error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or production static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Agrisahay server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
