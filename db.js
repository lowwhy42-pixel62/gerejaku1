// Lapisan data: Firebase (Auth + Firestore) atau mode demo (localStorage).
import { firebaseConfig } from './config.js';
import { contoh } from './seed.js';

export const DEMO = firebaseConfig.apiKey.startsWith('ISI_');
export const api = {};
const V = 'https://www.gstatic.com/firebasejs/10.14.1/';

function demo() {
  const KEY = 'gerejaku-demo';
  let mem;
  try { mem = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!mem) {
    mem = contoh();
    mem.users = [
      { id:'demo-admin', nama:'Admin', email:'admin@gerejaku.test', pass:'admin123', role:'admin', jemaatId:'' },
      { id:'demo-jemaat', nama:'Budi Santoso', email:'jemaat@gerejaku.test', pass:'jemaat123', role:'jemaat', jemaatId:'demo-jemaat' }
    ];
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
  const session = id => { try { id ? sessionStorage.setItem(KEY, id) : sessionStorage.removeItem(KEY); } catch {} };
  let me = null, notify = () => {};
  const clone = x => x && JSON.parse(JSON.stringify(x));
  const col = c => mem[c] || (mem[c] = []);
  const emit = u => { me = u; session(u?.id); notify(clone(u)); };
  Object.assign(api, {
    onAuth(cb) { notify = cb; let id; try { id = sessionStorage.getItem(KEY); } catch {} me = col('users').find(u => u.id === id) || null; cb(clone(me)); },
    async login(email, pass) {
      const u = col('users').find(u => u.email === email.toLowerCase() && u.pass === pass);
      if (!u) throw new Error('Email atau kata sandi salah.');
      emit(u);
    },
    async register(nama, email, pass) {
      email = email.toLowerCase();
      if (col('users').some(u => u.email === email)) throw new Error('Email sudah terdaftar.');
      const id = 'u' + Date.now();
      const u = { id, nama, email, pass, role:'jemaat', jemaatId:id };
      col('users').push(u);
      col('jemaat').push({ id, nama, email, jk:'', tglLahir:'', telp:'', alamat:'', status:'Baru' });
      save(); emit(u);
    },
    async logout() { emit(null); },
    async reset() { throw new Error('Reset kata sandi lewat email hanya aktif setelah Firebase dipasang.'); },
    async changePassword(lama, baru) { if (me.pass !== lama) throw new Error('Kata sandi lama salah.'); me.pass = baru; save(); },
    async list(c, where) { return clone(col(c).filter(x => !where || x[where[0]] === where[1])); },
    async get(c, id) { return clone(col(c).find(x => x.id === id) || null); },
    async set(c, id, data) {
      id = id || 'd' + Date.now() + Math.random().toString(36).slice(2,6);
      const old = col(c).find(x => x.id === id);
      old ? Object.assign(old, data) : col(c).push({ ...data, id });
      save(); return id;
    },
    async del(c, id) { mem[c] = col(c).filter(x => x.id !== id); save(); }
  });
}

async function firebase() {
  const [A, au, fs] = await Promise.all(['app','auth','firestore'].map(m => import(`${V}firebase-${m}.js`)));
  const app = A.initializeApp(firebaseConfig);
  const auth = au.getAuth(app), db = fs.getFirestore(app);
  let registering = false, notify = () => {};
  const profile = async user => {
    if (!user) return null;
    const ref = fs.doc(db, 'users', user.uid);
    let s = await fs.getDoc(ref);
    if (!s.exists()) { // akun dibuat lewat Console / pendaftaran terputus
      await fs.setDoc(ref, { nama:user.displayName || user.email.split('@')[0], email:user.email, role:'jemaat', jemaatId:user.uid });
      s = await fs.getDoc(ref);
    }
    return { ...s.data(), id:user.uid };
  };
  const emit = async user => {
    try { notify(await profile(user)); }
    catch (e) { console.error(e); alert('Gagal memuat profil. Pastikan firestore.rules sudah dipublikasikan.'); notify(null); }
  };
  const msg = e => {
    const m = { 'auth/invalid-credential':'Email atau kata sandi salah.', 'auth/email-already-in-use':'Email sudah terdaftar.',
      'auth/weak-password':'Kata sandi minimal 6 karakter.', 'auth/invalid-email':'Format email tidak valid.', 'auth/too-many-requests':'Terlalu banyak percobaan, coba lagi nanti.' };
    throw new Error(m[e.code] || e.message);
  };
  Object.assign(api, {
    onAuth(cb) { notify = cb; au.onAuthStateChanged(auth, u => { if (!registering) emit(u); }); },
    login: (e, p) => au.signInWithEmailAndPassword(auth, e, p).catch(msg),
    async register(nama, email, pass) {
      registering = true;
      try {
        const { user } = await au.createUserWithEmailAndPassword(auth, email, pass);
        await fs.setDoc(fs.doc(db,'users',user.uid), { nama, email:user.email, role:'jemaat', jemaatId:user.uid });
        await fs.setDoc(fs.doc(db,'jemaat',user.uid), { nama, email:user.email, jk:'', tglLahir:'', telp:'', alamat:'', status:'Baru' });
        await emit(user);
      } catch (e) { msg(e); } finally { registering = false; }
    },
    logout: () => au.signOut(auth),
    reset: e => au.sendPasswordResetEmail(auth, e).catch(msg),
    async changePassword(lama, baru) {
      try {
        const u = auth.currentUser;
        await au.reauthenticateWithCredential(u, au.EmailAuthProvider.credential(u.email, lama));
        await au.updatePassword(u, baru);
      } catch (e) { msg(e); }
    },
    async list(c, where) {
      let q = fs.collection(db, c);
      if (where) q = fs.query(q, fs.where(where[0], '==', where[1]));
      return (await fs.getDocs(q)).docs.map(d => ({ ...d.data(), id:d.id }));
    },
    async get(c, id) { const s = await fs.getDoc(fs.doc(db,c,id)); return s.exists() ? { ...s.data(), id:s.id } : null; },
    async set(c, id, data) {
      const ref = id ? fs.doc(db,c,id) : fs.doc(fs.collection(db,c));
      const { id:_, ...body } = data;
      await fs.setDoc(ref, body, { merge:true });
      return ref.id;
    },
    del: (c, id) => fs.deleteDoc(fs.doc(db,c,id))
  });
}

export const ready = DEMO ? Promise.resolve(demo()) : firebase();
