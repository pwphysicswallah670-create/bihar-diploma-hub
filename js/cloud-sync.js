(function () {
  const SB_URL = 'https://' + ['farwkvotkhoahkwuqpeg', 'supabase', 'co'].join('.');
  const SB_KEY = 'sb_publishable_brUBRSR5bfv03fAgFl0v9Q_qFqZAego';
  const SYNC_KEYS = ['bdh_purchased_sems', 'bdh_saved', 'bdh_last_read'];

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

  async function pushState(extra) {
    const sess = getSession();
    if (!sess || !sess.email) return null;
    const body = {
      p_email: sess.email,
      p_purchased_sems: safeJson('bdh_purchased_sems', []),
      p_saved_items: safeJson('bdh_saved', []),
      p_last_read: safeJson('bdh_last_read', null)
    };
    if (extra && extra.courseKey) body.p_course_key = extra.courseKey;
    if (extra && extra.utr) body.p_utr = extra.utr;
    if (extra && extra.amount !== undefined) body.p_amount = extra.amount;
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

  const origSet = localStorage.setItem;
  localStorage.setItem = function (k, v) {
    origSet.call(localStorage, k, v);
    if (SYNC_KEYS.includes(k)) {
      setTimeout(() => pushState(), 150);
    }
  };

  window.bdhCloudSync = pushState;
  window.addEventListener('load', () => { pushState(); });
})();
