/* =====================================================================
   firebase-config.js
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Firebase config ---------- */
  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDrLBkIhdic5IMgtfZCOpeLYlMrnUZCh0Y",
    authDomain: "qubnex-c49e8.firebaseapp.com",
    projectId: "qubnex-c49e8",
    storageBucket: "qubnex-c49e8.firebasestorage.app",
    messagingSenderId: "752276633262",
    appId: "1:752276633262:web:14ac061711021fae7d5f3f",
    measurementId: "G-WSX2TNMD0Z"
  };

  /* ---------- 2. App settings ---------- */
  window.APP_CONFIG = {
    firebase: FIREBASE_CONFIG,
    adsgramBlockId: '52019', // Adsgram ড্যাশবোর্ড থেকে ব্লক আইডি দিন
    adReward: 0.05,                          // প্রতি অ্যাডে রিওয়ার্ড (USD)
    adCooldownSec: 60                        // দুটো অ্যাডের মাঝে অপেক্ষা (সেকেন্ড)
  };

  var isConfigured = function (v) {
    return typeof v === 'string' && v.indexOf('YOUR_') !== 0;
  };

  /* ---------- 3. Firebase init ---------- */
  var db = null;
  if (window.firebase && isConfigured(FIREBASE_CONFIG.apiKey)) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = firebase.firestore();
    } catch (e) {
      console.error('Firebase init failed:', e);
    }
  }

  /* ---------- 4. Public helper: টেলিগ্রাম ইউজার সেভ/আপডেট ---------- */
  window.FB = {
    ready: function () { 
      return !!db; 
    },

    saveUser: function (u) {
      if (!db || !u || u.id === undefined) return Promise.resolve(false);

      var ref = db.collection('users').doc(String(u.id));
      var TS = firebase.firestore.FieldValue.serverTimestamp();

      return ref.get().then(function (snap) {
        var data = {
          telegramId: String(u.id),
          firstName: u.first_name || '',
          lastName: u.last_name || '',
          username: u.username || '',
          photoUrl: u.photo_url || '',
          lastSeen: TS
        };
        if (!snap.exists) {
          data.createdAt = TS; // প্রথমবার রেজিস্ট্রেশন
        }
        return ref.set(data, { merge: true });
      }).then(function () {
        return true;
      }).catch(function (err) {
        console.error('User save failed:', err);
        return false;
      });
    },

    /* VIP প্যাকেজ রিকোয়েস্ট (Pending) */
    saveVipRequest: function (req) {
      if (!db) return Promise.resolve(false);
      var TS = firebase.firestore.FieldValue.serverTimestamp();
      
      return db.collection('vip_requests').add({
        uid: String(req.uid || 'guest'),
        plan: req.plan || '',
        price: req.price || 0,
        status: 'Pending',
        createdAt: TS
      }).then(function () {
        return true;
      }).catch(function (err) {
        console.error('VIP request failed:', err);
        return false;
      });
    }
  };
})();