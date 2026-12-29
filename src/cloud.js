// Camada de acesso ao Firebase. Gera ../cloud.js (ver README).
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc,
  getDocFromServer, getDocsFromServer, onSnapshot, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

// Identificação do projeto (pública por natureza; o acesso é protegido pelo login e pelas regras do Firestore)
const app = initializeApp({
  apiKey: 'AIzaSyAMMP6_FHWWJ4Pyb8Hq6_9h7-CYMVkXZYM',
  authDomain: 'minhas-compras-1f0ea.firebaseapp.com',
  projectId: 'minhas-compras-1f0ea',
  storageBucket: 'minhas-compras-1f0ea.firebasestorage.app',
  messagingSenderId: '287939883391',
  appId: '1:287939883391:web:76595fd4597f454c49aa4a'
});
const auth = getAuth(app);
const fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const config = doc(fs, 'casa', 'config');
const items = collection(fs, 'casa', 'lista', 'itens');
const item = (id) => doc(items, String(id));
const list = (snap) => snap.docs.map((d) => d.data());

window.Cloud = {
  onUser: (cb) => onAuthStateChanged(auth, cb),
  login: () => signInWithPopup(auth, new GoogleAuthProvider()),
  logout: () => signOut(auth),
  // lê direto do servidor: confirma que o e-mail está autorizado
  async fetch() {
    const c = await getDocFromServer(config);
    return { config: c.data() || {}, items: list(await getDocsFromServer(items)) };
  },
  watch(cb, onError) {
    let c, i;
    const emit = () => { if (c && i) cb(c, i); };
    const a = onSnapshot(config, (s) => { c = s.data() || {}; emit(); }, onError);
    const b = onSnapshot(items, (s) => { i = list(s); emit(); }, onError);
    return () => { a(); b(); };
  },
  // só acrescenta: não apaga o que o outro aparelho criou
  addConfig: (cats, units) => setDoc(config, { ...(cats.length && { cats: arrayUnion(...cats) }), ...(units.length && { units: arrayUnion(...units) }) }, { merge: true }),
  removeUnit: (u) => updateDoc(config, { units: arrayRemove(u) }),
  setItem: (i) => setDoc(item(i.id), i),
  updateItem: (id, fields) => updateDoc(item(id), fields),
  deleteItem: (id) => deleteDoc(item(id))
};
