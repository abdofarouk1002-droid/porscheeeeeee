import { db } from './data.js';
function handle(id, action) {
  const form = document.getElementById(id), out = form.querySelector('output');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!db) return out.textContent = 'Not sent: this site is not connected to Supabase yet (see README).';
    const values = Object.fromEntries(new FormData(form)), buttons = form.querySelectorAll('button');
    for (const k in values) if (k !== 'password') values[k] = values[k].trim();
    buttons.forEach(b => b.disabled = true); out.textContent = 'Working…';
    try { out.textContent = await action(values, e.submitter?.value, form); }
    catch (err) { out.textContent = err.code === '23505' ? 'That email is already subscribed.' : `Could not complete: ${err.message}`; }
    buttons.forEach(b => b.disabled = false);
  });
}
const check = ({ error }) => { if (error) throw error; };
export function initForms() {
  handle('contactForm', async (v,_,f) => { check(await db.from('contact_messages').insert(v)); f.reset(); return 'Message sent.'; });
  handle('newsForm', async (v,_,f) => { check(await db.from('subscribers').insert({ email: v.email.toLowerCase() })); f.reset(); return 'Subscribed.'; });
  handle('authForm', async (v,mode) => {
    const res = mode === 'up' ? await db.auth.signUp(v) : await db.auth.signInWithPassword(v);
    check(res);
    return res.data.session ? 'Signed in.' : 'Check your email to confirm your account.';
  });
  const dialog = document.getElementById('auth'), button = document.getElementById('account');
  let user = null;
  button.onclick = async () => {
    if (!user) return dialog.showModal();
    const { error } = await db.auth.signOut(); if (error) alert(error.message);
  };
  document.getElementById('close').onclick = () => dialog.close();
  db?.auth.onAuthStateChange((_, s) => { user = s?.user; button.textContent = user ? 'Sign out' : 'Sign in'; if (user) dialog.close(); });
}
