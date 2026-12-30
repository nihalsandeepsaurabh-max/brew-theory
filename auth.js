// Google sign-in through Firebase. Works only from a hosted, authorised domain.
const base = 'https://www.gstatic.com/firebasejs/13.4.0/';
const firebaseConfig = {
  apiKey: "AIzaSyDRULS1u3QGylH8btYIFo-8s8q75Un4YUU",
  authDomain: "brew-theory-75ae3.firebaseapp.com",
  projectId: "brew-theory-75ae3",
  storageBucket: "brew-theory-75ae3.firebasestorage.app",
  messagingSenderId: "1016516652851",
  appId: "1:1016516652851:web:0086911a58205543d59846"
};
let fb, auth, provider;

function keepUser(u) {
  const id = 'g-' + u.uid;
  let a = accs.find(x => x.id === id);
  if (!a) { a = { id, via: 'Google', phone: '', address: '', photo: '' }; accs.push(a); }
  a.name = a.name || u.displayName || 'Google user';
  a.email = u.email || '';
  a.photo = a.photo || u.photoURL || '';
  save('bt-accs', accs);
  return id;
}

async function start() {
  const [appSdk, authSdk] = await Promise.all([
    import(base + 'firebase-app.js'),
    import(base + 'firebase-auth.js')
  ]);
  fb = authSdk;
  auth = fb.getAuth(appSdk.initializeApp(firebaseConfig));
  provider = new fb.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  fb.onAuthStateChanged(auth, u => {
    // Drop Google accounts left over after sign-out
    if (!u && accs.some(a => a.via === 'Google')) {
      const wasCurrent = me() && me().via === 'Google';
      accs = accs.filter(a => a.via !== 'Google');
      save('bt-accs', accs);
      if (wasCurrent) { cur = null; save('bt-cur', null); }
      refresh();
    }
  });
}
start().catch(e => console.error('Firebase did not load', e));

const say = t => { const m = document.getElementById('msg'); if (m) m.textContent = t; };

// Capture phase: runs before the demo handlers in index.html
document.addEventListener('click', e => {
  const b = e.target.closest('#acc [data-a]');
  if (!b) return;
  if (b.dataset.a === 'out' && auth) fb.signOut(auth);
  if (b.dataset.a !== 'Google') return;
  e.stopPropagation();
  if (!auth) return say('Google sign-in is not available here. Open the hosted website and try again.');
  fb.signInWithPopup(auth, provider)
    .then(r => enter(keepUser(r.user)))
    .catch(err => say('Google sign-in failed: ' + err.code));
}, true);

new MutationObserver(() => {
  const b = document.querySelector('#acc [data-a="Google"]');
  if (b && b.textContent !== 'Continue with Google') b.textContent = 'Continue with Google';
}).observe(document.getElementById('acc'), { childList: true });
