(function () {
  if (window.location.pathname.includes('ai-doubt.html')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>';
  btn.title = 'Ask BDH AI Tutor';
  btn.style.cssText = 'position:fixed;right:16px;bottom:76px;z-index:999;width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#0A3D91,#2563eb);color:#ffffff;border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(10,61,145,0.4);cursor:pointer;padding:0;margin:0;';
  btn.onclick = function () {
    window.location.href = 'ai-doubt.html';
  };
  document.body.appendChild(btn);
})();
