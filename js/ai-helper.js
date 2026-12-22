const GROQ_API_KEY = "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";

function openBDHAI() {
  const m = document.getElementById('aiModal');
  if (m) m.style.setProperty('display', 'flex', 'important');
}

function closeBDHAI() {
  const m = document.getElementById('aiModal');
  if (m) m.style.setProperty('display', 'none', 'important');
}

(function initBDHAIAssistant() {
  const btn = document.createElement('button');
  btn.id = 'aiSideBtn';
  btn.innerHTML = '🤖<span>AI</span>';
  btn.onclick = openBDHAI;
  document.body.appendChild(btn);

  const modal = document.createElement('div');
  modal.id = 'aiModal';
  modal.style.setProperty('display', 'none', 'important');
  modal.onclick = (e) => { if (e.target === modal) closeBDHAI(); };
  modal.innerHTML = `
  <div style="position:relative;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <h2 style="margin:0;">🤖 BDH AI Tutor & Help Center</h2>
      <button type="button" onclick="closeBDHAI()" style="width:32px; height:32px; padding:0; border-radius:50%; background:#fee2e2; color:#b91c1c; font-weight:bold; font-size:15px;">✕</button>
    </div>
    <div style="margin-bottom:6px;">
      <button type="button" class="quick-chip" onclick="quickAsk('Course payment kaise kare?')">💳 Payment Help</button>
      <button type="button" class="quick-chip" onclick="quickAsk('PDF notes download kaise kare?')">📄 PDF Help</button>
      <button type="button" class="quick-chip" onclick="quickAsk('SBTE exam pass tips')">🎯 Exam Tips</button>
    </div>
    <div id="aiChatBox" style="height:220px; overflow-y:auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:10px; margin-bottom:8px;">
      <div class="chat-ai">Namaste! Main <b>BDH AI Assistant & Help Center</b> hoon.<br>• <b>Study Doubt:</b> Text likhein, Mic (🎤) se bolein, ya Question Photo (📷) bhejein.<br>• <b>App Help:</b> Payment, Course Unlock, PDF Download, ya Test se judi koi bhi query poochein!</div>
    </div>
    <div id="imgPreviewBox" style="display:none; margin-bottom:8px; align-items:center; justify-content:space-between; background:#eff6ff; padding:6px 10px; border-radius:10px; font-size:11px;">
      <span id="imgFileName">📷 Photo attached</span>
      <button type="button" onclick="clearAIImage()" style="padding:2px 8px; background:#fee2e2; color:#b91c1c;">Remove</button>
    </div>
    <div style="display:flex; gap:6px; align-items:center;">
      <input type="file" id="aiImageInput" accept="image/*" style="display:none;" onchange="handleAIImage(event)">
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
  document.getElementById('imgPreviewBox').style.display = 'flex';
}

function clearAIImage() {
  attachedFile = null;
  document.getElementById('aiImageInput').value = '';
  document.getElementById('imgPreviewBox').style.display = 'none';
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

function formatCleanExamReply(text) {
  return text
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\eta/g, 'η')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\approx/g, '≈')
    .replace(/###\s*(.+)/g, '<b style="color:#0A3D91; font-size:13px;">$1</b>')
    .replace(/##\s*(.+)/g, '<b style="color:#0A3D91; font-size:14px;">$1</b>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\n/g, '<br>');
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
  const preferred = ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'qwen/qwen3-32b', 'llama-3.1-8b-instant'];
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
  box.innerHTML += `<div class="chat-user">${imgFile ? '📷 [Question Photo]<br>' : ''}${q || 'Solve exact question in SBTE exam format.'}</div>`;
  inp.value = '';
  clearAIImage();

  const loadingId = 'ai-load-' + Date.now();
  box.innerHTML += `<div id="${loadingId}" class="chat-ai">${imgFile ? '🔍 Reading exact question from photo...' : '⏳ Preparing SBTE exam answer...'}</div>`;
  box.scrollTop = box.scrollHeight;

  let finalPrompt = q;
  if (imgFile) {
    try {
      const ocrText = await readTextFromImage(imgFile);
      if (!ocrText || ocrText.length < 4) {
        document.getElementById(loadingId).innerHTML = "⚠️ Photo clear nahi hai. Kripya saaf photo dalein ya question type karein.";
        return;
      }
      document.getElementById(loadingId).innerHTML = "⏳ Writing SBTE exam-oriented solution...";
      finalPrompt = "Extracted text from student's question photo:\n\"\"\"\n" + ocrText + "\n\"\"\"\n\nStudent instruction: " + (q || "Solve ONLY the exact question(s) shown in the extracted text in strict SBTE Bihar Polytechnic exam answer-sheet format.");
    } catch (e) {
      document.getElementById(loadingId).innerHTML = "⚠️ Photo read error. Kripya question type karein.";
      return;
    }
  }

  try {
    const sysPrompt = "You are BDH AI Tutor & Official Help Center for BIHAR DIPLOMA HUB (SBTE Bihar Polytechnic). Rules: 1) For casual chat (Hi/How are you) or app help, reply warmly and briefly in Hinglish. 2) For ANY academic/engineering question or numerical, write the answer strictly in SBTE Bihar Semester Exam Answer-Sheet format so a student can copy it directly into their exam copy for full marks: use clear sections -> **1. Definition / Principle** (or **1. Given Data** for numericals), **2. Formula Used**, **3. Step-by-Step Solution / Explanation** (numbered points), **4. Exam Diagram Tip** (tell what neat pencil block diagram to draw in exam), and **5. Final Answer** (highlighted with SI unit). 3) NEVER use LaTeX backslashes like \\frac, \\(, \\), or $. Write plain fractions like (T_c / T_h) and symbols like η, ×, ÷. 4) For app help: Courses & UPI payment are in Courses tab (enter 12-digit UTR to unlock), PDFs/PYQs are in Home tab, Mock Tests are on Home tab.";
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
        temperature: 0.15,
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: finalPrompt }
        ]
      })
    });
    const data = await res.json();
    if (data.choices && data.choices[0]) {
      const ans = data.choices[0].message.content;
      document.getElementById(loadingId).innerHTML = formatCleanExamReply(ans);
    } else if (data.error) {
      document.getElementById(loadingId).innerHTML = "⚠️ AI Error: " + data.error.message;
    }
  } catch (err) {
    document.getElementById(loadingId).innerHTML = "⚠️ Network Error: " + err.message;
  }
  box.scrollTop = box.scrollHeight;
}
