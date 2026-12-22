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

let attachedBase64 = null;
let attachedMime = null;

function quickAsk(text) {
  document.getElementById('aiInput').value = text;
  sendAIDoubt();
}

function handleAIImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  attachedMime = file.type;
  const reader = new FileReader();
  reader.onload = () => {
    attachedBase64 = reader.result.split(',')[1];
    document.getElementById('imgFileName').textContent = '📷 ' + file.name.slice(0, 22);
    document.getElementById('imgPreviewBox').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

function clearAIImage() {
  attachedBase64 = null;
  attachedMime = null;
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

async function getActiveGroqModel(baseUrl, isVision) {
  try {
    const r = await fetch(baseUrl + "/models", {
      headers: { 'Authorization': 'Bearer ' + GROQ_API_KEY }
    });
    const d = await r.json();
    const list = (d.data || []).map(m => m.id);
    if (isVision) {
      return list.find(id => id.includes('vision') || id.includes('scout') || id.includes('maverick') || id.includes('llama-4')) || list[0];
    }
    return list.find(id => id.includes('llama-3.3') || id.includes('llama-3.1') || id.includes('llama') || id.includes('gpt') || id.includes('qwen')) || list[0];
  } catch (e) {
    return isVision ? "meta-llama/llama-4-scout-17b-16e-instruct" : "llama-3.1-8b-instant";
  }
}

async function sendAIDoubt() {
  const inp = document.getElementById('aiInput');
  const q = inp.value.trim();
  if (!q && !attachedBase64) return;
  const box = document.getElementById('aiChatBox');
  box.innerHTML += `<div class="chat-user">${attachedBase64 ? '📷 [Question Photo]<br>' : ''}${q || 'Please solve this image question.'}</div>`;
  inp.value = '';
  const loadingId = 'ai-load-' + Date.now();
  box.innerHTML += `<div id="${loadingId}" class="chat-ai">⏳ Solving...</div>`;
  box.scrollTop = box.scrollHeight;

  const currentImg = attachedBase64;
  const currentMime = attachedMime;
  clearAIImage();

  if (GROQ_API_KEY) {
    try {
      const sysPrompt = "You are BDH AI Tutor & Official Help Center for BIHAR DIPLOMA HUB (SBTE Bihar Polytechnic App). Reply politely to greetings (Hi/Hello). For study doubts, give exact, clear step-by-step exam-oriented solutions with formulas in simple Hinglish. For app help: Courses are in Courses tab (pay via UPI & enter 12-digit UTR to unlock), PDFs/PYQs are in Home tab under Notes/PYQs, Mock Tests are on Home tab.";
      const userContent = currentImg
        ? [
            { type: "text", text: q || "Solve this question from the image step-by-step for SBTE Polytechnic exam." },
            { type: "image_url", image_url: { url: `data:${currentMime};base64,${currentImg}` } }
          ]
        : q;

      const baseUrl = "https://" + ["api", "groq", "com"].join(".") + "/openai/v1";
      const modelName = await getActiveGroqModel(baseUrl, !!currentImg);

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
            { role: "user", content: userContent }
          ]
        })
      });
      const data = await res.json();
      if (data.choices && data.choices[0]) {
        const ans = data.choices[0].message.content;
        document.getElementById(loadingId).innerHTML = ans.replace(/\n/g, '<br>');
        box.scrollTop = box.scrollHeight;
        return;
      } else if (data.error) {
        document.getElementById(loadingId).innerHTML = "⚠️ AI Error: " + data.error.message;
        box.scrollTop = box.scrollHeight;
        return;
      }
    } catch (err) {
      document.getElementById(loadingId).innerHTML = "⚠️ Network Error: " + err.message;
      box.scrollTop = box.scrollHeight;
      return;
    }
  }

  document.getElementById(loadingId).innerHTML = "<b>BDH Help Center:</b><br>• <b>Courses & UPI:</b> Courses tab par Buy Now dabayein aur payment ke baad UTR number daal kar unlock karein.<br>• <b>Notes & PYQs:</b> Home screen par Notes/PYQs icon dabayein.";
  box.scrollTop = box.scrollHeight;
}
