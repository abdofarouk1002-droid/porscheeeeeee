import { createClient } from '@supabase/supabase-js';
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = import.meta.env;
export const db = url && key ? createClient(url, key) : null;
const local = [
  ['911 Carrera','The everyday icon.','394 PS','4.1 s','294 km/h','Porsche 911 992 Carrera'],
  ['911 GT3 RS','Track aerodynamics, road plates.','525 PS','3.2 s','296 km/h','Porsche 992 GT3 RS'],
  ['Taycan Turbo S','Electric, with up to 952 PS on launch.','952 PS','2.4 s','260 km/h','Porsche Taycan Turbo S'],
  ['918 Spyder','The plug-in hybrid hypercar.','887 PS','2.6 s','345 km/h','Porsche 918 Spyder']
].map(([name,summary,power,acceleration,top_speed,photo_query]) => ({name,summary,power,acceleration,top_speed,photo_query}));
export async function vehicles() {
  if (!db) return local;
  const { data, error } = await db.from('vehicles').select('*').order('id');
  if (error) console.error(error);
  return data?.length ? data : local;
}
