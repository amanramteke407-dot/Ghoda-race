import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getMapsApiKey(): string {
  return process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Expose provisioned client Maps API key when supplied via server-side environment
  app.get('/api/maps-config', (_req, res) => {
    const apiKey = getMapsApiKey();
    res.json({ apiKey });
  });

  // Server-side Reverse Geocoding proxy to avoid CORS traps (CF1) and protect credentials
  app.get('/api/geocode', async (req, res) => {
    const latNum = Number(req.query.lat);
    const lngNum = Number(req.query.lng);
    const language = req.query.language === 'hi' ? 'hi' : 'en';

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      res.status(400).json({ error: 'Invalid latitude or longitude coordinates.' });
      return;
    }

    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(503).json({ error: 'Google Maps API key is not configured on the server.' });
      return;
    }

    try {
      const params = new URLSearchParams({
        latlng: `${latNum},${lngNum}`,
        language,
        region: 'in',
        key: apiKey,
      });
      const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`);

      if (response.status === 429) {
        res.status(429).json({ error: 'Quota exceeded', status: 'RESOURCE_EXHAUSTED' });
        return;
      }

      const data = (await response.json()) as {
        status: string;
        error_message?: string;
        results?: Array<{
          formatted_address?: string;
          address_components?: Array<{
            long_name: string;
            short_name: string;
            types: string[];
          }>;
        }>;
      };

      if (data.status === 'OVER_QUERY_LIMIT' || data.status === 'OVER_DAILY_LIMIT') {
        res.status(429).json({ error: data.error_message || 'Google Maps quota reached', status: 'RESOURCE_EXHAUSTED' });
        return;
      }

      if (data.status !== 'OK' || !data.results?.length) {
        res.json({
          formattedAddress: '',
          village: '',
          block: '',
          district: '',
          postalCode: '',
        });
        return;
      }

      const primary = data.results[0];
      const components = primary.address_components || [];
      const pick = (...types: string[]) =>
        components.find((c) => types.some((t) => c.types.includes(t)))?.long_name || '';

      res.json({
        formattedAddress: primary.formatted_address || '',
        village: pick('locality', 'sublocality_level_1', 'sublocality', 'village'),
        block: pick('administrative_area_level_3', 'sublocality_level_2'),
        district: pick('administrative_area_level_2'),
        state: pick('administrative_area_level_1'),
        postalCode: pick('postal_code'),
      });
    } catch (error) {
      console.error('Geocoding proxy error:', error);
      res.status(500).json({ error: 'Failed to reverse geocode coordinates.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GramSetu CG server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
