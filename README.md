# Porsche Experience (unofficial concept)
## Run
Needs a current Node.js LTS. `npm install`, then `npm run dev`. Production: `npm run build` (output in `dist/`).

## Structure
index.html, src/main.js, src/styles/, src/components/ (photos, data, forms, showroom, animations), supabase/schema.sql, public/models/

## Supabase
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql` once.
3. Authentication: enable Email; set Site URL to your dev or live address (e.g. http://localhost:5173).
4. Copy `.env.example` to `.env`; add the Project URL and the anon (or publishable) key. Never the service-role or secret key.
5. Restart `npm run dev`.

Messages and subscribers are readable only in the Supabase dashboard. Before going live, add CAPTCHA or rate limiting; public forms can be spammed.

## 3D model
Add a model you are licensed to use as `public/models/porsche.glb` (no Draco/KTX2 compression; ideally under 10 MB).

## Photos
Searched live on Wikimedia Commons. Check each picture is the right car. To change one, edit its search text (index.html, data.js, or the vehicles table). Keep the credits.
