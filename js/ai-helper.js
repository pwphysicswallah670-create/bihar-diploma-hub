(function () {
  if (window.location.pathname.includes('ai-doubt.html')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.innerHTML = '🤖 AI';
  btn.title = 'Open BDH Exam AI Tutor';
  btn.style.cssText = 'position:fixed;right:16px;bottom:76px;z-index:90;background:linear-gradient(135deg,#0A3D91,#2563eb);color:#fff;border:2px solid #fff;border-radius:50px;padding:12px 16px;font-size:13px;font-weight:900;box-shadow:0 6px 18px rgba(10,61,145,0.35);cursor:pointer;';
  btn.onclick = function () {
    window.location.href = 'ai-doubt.html';
  };
  document.body.appendChild(btn);
})();
