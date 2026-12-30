(function () {
  (function lockBottomNav() {
    var st = document.createElement('style');
    st.textContent = 'nav{position:fixed!important;bottom:0!important;left:0!important;right:0!important;width:100%!important;max-width:100%!important;height:66px!important;background:rgba(255,255,255,0.98)!important;backdrop-filter:blur(12px)!important;display:flex!important;justify-content:space-around!important;align-items:center!important;padding:6px 0!important;margin:0!important;border-top:1px solid #E2E8F0!important;box-shadow:0 -4px 18px rgba(15,23,42,0.06)!important;z-index:999!important;}nav a{text-decoration:none!important;color:#64748B!important;font-size:11.5px!important;font-weight:700!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;flex:1!important;max-width:130px!important;padding:0!important;margin:0!important;}nav a.active{color:#0A3D91!important;font-weight:900!important;}nav a span{display:block!important;font-size:20px!important;line-height:1!important;margin:0!important;}';
    document.head.appendChild(st);
  })();

  const SB_URL = 'https://' + ['farwkvotkhoahkwuqpeg', 'supabase', 'co'].join('.');
  const SB_KEY = 'sb_publishable_brUBRSR5bfv03fAgFl0v9Q_qFqZAego';
  const SYNC_KEYS = ['bdh_purchased_sems', 'bdh_saved', 'bdh_last_read'];
  const origSet = localStorage.setItem;

  function getSession() {
    try { return JSON.parse(localStorage.getItem('bdh_session') || 'null'); }
    catch (e) { return null; }
  }

  function safeJson(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }

  async function pushState() {
    const sess = getSession();
    if (!sess || !sess.email) return null;
    const bought = safeJson('bdh_purchased_sems', []);
    const body = {
      p_email: sess.email,
      p_purchased_sems: Array.isArray(bought) ? bought : [],
      p_saved_items: safeJson('bdh_saved', []),
      p_last_read: safeJson('bdh_last_read', null)
    };
    try {
      const r = await fetch(SB_URL + '/rest/v1/rpc/bdh_sync_student_state', {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const res = await r.json();
      if (res && res.ok) {
        if (Array.isArray(res.purchased_sems)) {
          origSet.call(localStorage, 'bdh_purchased_sems', JSON.stringify(res.purchased_sems));
        }
        if (Array.isArray(res.saved_items) && res.saved_items.length > 0) {
          origSet.call(localStorage, 'bdh_saved', JSON.stringify(res.saved_items));
        }
        if (res.last_read && !localStorage.getItem('bdh_last_read')) {
          origSet.call(localStorage, 'bdh_last_read', JSON.stringify(res.last_read));
        }
      }
      return res;
    } catch (e) { return null; }
  }

  localStorage.setItem = function (k, v) {
    origSet.call(localStorage, k, v);
    if (SYNC_KEYS.includes(k)) {
      setTimeout(() => pushState(), 150);
    }
  };

  window.bdhCloudSync = pushState;
  window.addEventListener('load', () => { pushState(); });
})();

