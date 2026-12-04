import { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../../lib/db.js';
import { verifyToken } from '../../lib/auth.js';

const LOGO_KEY = 'app_logo';
const LOADING_ANIMATION_KEY = 'app_loading_animation';
const UI_THEME_KEY = 'app_ui_theme';

const ALLOWED_ANIMATIONS = new Set([
  'three-dots',
  'bouncing-dots',
  'pulse-dots',
  'square-grid',
  'ring-spinner',
  'arc-spinner',
  'radial-rays',
  'sunburst-spinner',
  'pac-man',
  'chasing-dots',
  'wave',
  'equalizer',
  'bar-loader',
  'orbiting-dots',
  'orbital-spinner',
]);

const ALLOWED_UI_THEMES = new Set(['original', 'neumorphism']);

export default async (req: VercelRequest, res: VercelResponse) => {
  // GET is public and does not require authentication
  if (req.method === 'GET') {
    try {
      const { rows } = await sql(
        'SELECT key, value FROM assets WHERE key IN ($1, $2, $3)',
        [LOGO_KEY, LOADING_ANIMATION_KEY, UI_THEME_KEY]
      );
      const map = new Map(rows.map((r: any) => [r.key, r.value]));
      const logo = map.get(LOGO_KEY) || null;
      const rawAnim = map.get(LOADING_ANIMATION_KEY);
      const loadingAnimation = rawAnim && ALLOWED_ANIMATIONS.has(rawAnim) ? rawAnim : null;
      const rawUiTheme = map.get(UI_THEME_KEY);
      const uiTheme = rawUiTheme && ALLOWED_UI_THEMES.has(rawUiTheme) ? rawUiTheme : null;
      return res.status(200).json({ logo, loadingAnimation, uiTheme });
    } catch (error) {
      console.error('Error fetching assets:', error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  // POST requires executive authentication
  if (req.method === 'POST') {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization header missing' });
    }
    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    if (user.role !== 'executive') {
      return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
    }

    try {
      const { logo, loadingAnimation, uiTheme } = req.body || {};

      // Update Loading Animation setting if provided
      if (loadingAnimation !== undefined && logo === undefined && uiTheme === undefined) {
        if (typeof loadingAnimation !== 'string' || !ALLOWED_ANIMATIONS.has(loadingAnimation)) {
          return res.status(400).json({ message: 'Invalid loading animation selection.' });
        }

        const query = `
          INSERT INTO assets (key, value)
          VALUES ($1, $2)
          ON CONFLICT (key) DO UPDATE
          SET value = EXCLUDED.value, updated_at = NOW();
        `;
        await sql(query, [LOADING_ANIMATION_KEY, loadingAnimation]);
        return res.status(200).json({ message: 'Loading animation updated successfully.', loadingAnimation });
      }

      // Update UI Theme setting if provided
      if (uiTheme !== undefined && logo === undefined) {
        if (typeof uiTheme !== 'string' || !ALLOWED_UI_THEMES.has(uiTheme)) {
          return res.status(400).json({ message: 'Invalid UI theme selection.' });
        }

        const query = `
          INSERT INTO assets (key, value)
          VALUES ($1, $2)
          ON CONFLICT (key) DO UPDATE
          SET value = EXCLUDED.value, updated_at = NOW();
        `;
        await sql(query, [UI_THEME_KEY, uiTheme]);
        return res.status(200).json({ message: 'UI theme updated successfully.', uiTheme });
      }

      // Update Logo
      if (typeof logo !== 'string' || !logo.startsWith('data:image/')) {
        return res.status(400).json({ message: 'Invalid logo data provided. Must be a Base64 image string.' });
      }

      const query = `
        INSERT INTO assets (key, value)
        VALUES ($1, $2)
        ON CONFLICT (key) DO UPDATE
        SET value = EXCLUDED.value, updated_at = NOW();
      `;

      await sql(query, [LOGO_KEY, logo]);
      return res.status(200).json({ message: 'Logo updated successfully.' });
    } catch (error) {
      console.error('Error updating asset:', error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  // Handle other methods
  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ message: 'Method Not Allowed' });
};