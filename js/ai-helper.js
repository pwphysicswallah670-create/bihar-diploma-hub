const GROQ_API_KEY = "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";

(function initBDHAIAssistant() {
  const btn = document.createElement('button');
  btn.id = 'aiSideBtn';
  btn.innerHTML = '🤖<span>AI</span>';
  btn.onclick = () => document.getElementById('aiModal').classList.remove('hidden');
  document.body.appendChild(btn);

  const modal = document.createElement('div');
  modal.id = 'aiModal';
  modal.className = 'hidden';
  modal.innerHTML = `
  <div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <h2>🤖 BDH AI Tutor & Help Center</h2>
      <button type="button" onclick="document.getElementById('aiModal').classList.add('hidden')">✕</button>
    </div>
    <div style="margin-bottom:6px;">
      <button type="button" class="quick-chip" onclick="quickAsk('Course payment kaise kare?')">💳 Payment Help</button>
      <button type="button" class="quick-chip" onclick="quickAsk('PDF notes download kaise kare?')">📄 PDF Help</button>
      <button type="button" class="quick-chip" onclick="quickAsk('SBTE exam pass tips')">🎯 Exam Tips</button>
    </div>
    <div id="aiChatBox" style="height:210px; overflow-y:auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:10px; margin-bottom:8px;">
      <div class="chat-ai">Namaste! Main <b>BDH AI Assistant & Help Center</b> hoon.<br>• <b>Study Doubt:</b> Text likhein, Mic (🎤) se bolein, ya Question Photo (📷) bhejein.<br>• <b>App Help:</b> Payment, Course Unlock, PDF Download, ya Test se judi koi bhi query poochein!</div>
    </div>
    <div id="imgPreviewBox" class="hidden" style="margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; background:#eff6ff; padding:6px 10px; border-radius:10px; font-size:11px;">
      <span id="imgFileName">📷 Photo attached</span>
      <button type="button" onclick="clearAIImage()" style="padding:2px 8px; background:#fee2e2; color:#b91c1c;">Remove</button>
    </div>
    <div style="display:flex; gap:6px; align-items:center;">
      <input type="file" id="aiImageInput" accept="image/*" class="hidden" onchange="handleAIImage(event)">
      <button type="button" class="ai-tool-btn" onclick="document.getElementById('aiImageInput').click()" title="Upload Photo">📷</button>
      <button type="button" id="aiMicBtn" class="ai-tool-btn" onclick="startAIVoice()" title="Speak">🎤</button>
      <input type="text" id="aiInput" placeholder="Ask study doubt or app help..." style="margin:0;">
      <button onclick="sendAIDoubt()" style="width:auto; padding:0 14px; margin:0; height:38px;">Send</button>
    </div>
  </div>`;
  document.body.appendChild(modal);
})();

let attachedFile = null;

function quickAsk(text) {
  document.getElementById('aiInput').value = text;
  sendAIDoubt();
}

function handleAIImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  attachedFile = file;
  document.getElementById('imgFileName').textContent = '📷 ' + file.name.slice(0, 22);
  document.getElementById('imgPreviewBox').classList.remove('hidden');
}

function clearAIImage() {
  attachedFile = null;
  document.getElementById('aiImageInput').value = '';
  document.getElementById('imgPreviewBox').classList.add('hidden');
}

function startAIVoice() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) { alert('Aapke browser mein voice typing support nahi hai, kripya type karein.'); return; }
  const rec = new SpeechRec();
  rec.lang = 'hi-IN';
  const micBtn = document.getElementById('aiMicBtn');
  micBtn.textContent = '🔴';
  rec.onresult = (e) => {
    document.getElementById('aiInput').value = e.results[0][0].transcript;
    micBtn.textContent = '🎤';
  };
  rec.onerror = () => { micBtn.textContent = '🎤'; };
  rec.onend = () => { micBtn.textContent = '🎤'; };
  rec.start();
}

async function readTextFromImage(file) {
  if (!window.Tesseract) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = "https://" + ["cdn", "jsdelivr", "net"].join(".") + "/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  const worker = await window.Tesseract.createWorker('eng');
  const ret = await worker.recognize(file);
  await worker.terminate();
  return ret.data.text.trim();
}

async function getChatModel(baseUrl) {
  const r = await fetch(baseUrl + "/models", {
    headers: { 'Authorization': 'Bearer ' + GROQ_API_KEY }
  });
  const d = await r.json();
  const ids = (d.data || []).map(m => m.id);
  const preferred = ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3-32b', 'gemma2-9b-it'];
  for (const p of preferred) {
    if (ids.includes(p)) return p;
  }
  return ids.find(id => !id.includes('guard') && !id.includes('whisper') && !id.includes('tts') && !id.includes('playai')) || 'llama-3.1-8b-instant';
}

async function sendAIDoubt() {
  const inp = document.getElementById('aiInput');
  const q = inp.value.trim();
  const imgFile = attachedFile;
  if (!q && !imgFile) return;

  const box = document.getElementById('aiChatBox');
  box.innerHTML += `<div class="chat-user">${imgFile ? '📷 [Question Photo]<br>' : ''}${q || 'Solve this question from photo.'}</div>`;
  inp.value = '';
  clearAIImage();

  const loadingId = 'ai-load-' + Date.now();
  box.innerHTML += `<div id="${loadingId}" class="chat-ai">${imgFile ? '🔍 Reading question from photo...' : '⏳ Thinking...'}</div>`;
  box.scrollTop = box.scrollHeight;

  let finalPrompt = q;
  if (imgFile) {
    try {
      const ocrText = await readTextFromImage(imgFile);
      if (!ocrText) {
        document.getElementById(loadingId).innerHTML = "⚠️ Photo saaf nahi padha gaya. Kripya clear photo dalein ya question type karein.";
        return;
      }
      document.getElementById(loadingId).innerHTML = "⏳ Solving extracted question...";
      finalPrompt = (q ? q + "\n\n" : "Solve this SBTE Polytechnic exam question step-by-step:\n") + ocrText;
    } catch (e) {
      document.getElementById(loadingId).innerHTML = "⚠️ Photo read error. Kripya question type karke poochein.";
      return;
    }
  }

  try {
    const sysPrompt = "You are BDH AI Tutor & Official Help Center for BIHAR DIPLOMA HUB (SBTE Bihar Polytechnic App). Reply politely to greetings (Hi/Hello). For study doubts, give exact, clear step-by-step exam-oriented solutions with formulas in simple Hinglish. For app help: Courses are in Courses tab (pay via UPI & enter 12-digit UTR to unlock), PDFs/PYQs are in Home tab under Notes/PYQs, Mock Tests are on Home tab.";
    const baseUrl = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1";
    const modelName = await getChatModel(baseUrl);

    const res = await fetch(baseUrl + "/chat/completions", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + GROQ_API_KEY
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: finalPrompt }
        ]
      })
    });
    const data = await res.json();
    if (data.choices && data.choices[0]) {
      const ans = data.choices[0].message.content;
      document.getElementById(loadingId).innerHTML = ans.replace(/\n/g, '<br>');
    } else if (data.error) {
      document.getElementById(loadingId).innerHTML = "⚠️ AI Error: " + data.error.message;
    }
  } catch (err) {
    document.getElementById(loadingId).innerHTML = "⚠️ Network Error: " + err.message;
  }
  box.scrollTop = box.scrollHeight;
}
