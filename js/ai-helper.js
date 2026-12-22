const GEMINI_API_KEY = "AQ.Ab8RN6K3eLpRHs55Z4ewNi-BN3u1U4WH4z6VrTdew9N97qtIiw"; // Optional: Google AI Studio se free key lekar yahan dalein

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

async function sendAIDoubt() {
    const inp = document.getElementById('aiInput');
    const q = inp.value.trim();
    if (!q && !attachedBase64) return;
    const box = document.getElementById('aiChatBox');
    box.innerHTML += `<div class="chat-user">${attachedBase64 ? '📷 [Question Photo]<br>' : ''}${q || 'Please solve this image question.'}</div>`;
    inp.value = '';
    const loadingId = 'ai-load-' + Date.now();
    box.innerHTML += `<div id="${loadingId}" class="chat-ai">⏳ Checking...</div>`;
    box.scrollTop = box.scrollHeight;

    const currentImg = attachedBase64;
    const currentMime = attachedMime;
    clearAIImage();

    if (GEMINI_API_KEY) {
        try {
            const parts = [{ text: "You are BDH AI Tutor & Official Help Center for BIHAR DIPLOMA HUB (SBTE Bihar Polytechnic App). Answer student study doubts (with step-by-step formulas) or app help queries clearly in Hinglish: " + (q || "Solve this question from the image.") }];
            if (currentImg) parts.push({ inline_data: { mime_type: currentMime, data: currentImg } });
            const apiUrl = "https://" + "https://googleapis.com" + GEMINI_API_KEY;
            const res = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts }] })
            });
            const data = await res.json();
            const ans = data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to read response.";
            document.getElementById(loadingId).innerHTML = ans.replace(/\n/g, '<br>');
            box.scrollTop = box.scrollHeight;
            return;
        } catch (err) {}
    }

    const ql = q.toLowerCase();
    let reply = "<b>BDH Help & Study Guide:</b><br>• <b>App Help:</b> Courses kharidne ke liye 'Courses' tab par jayein, PDF ke liye 'Notes/PYQs' dabayein.<br>• <b>Study Doubt:</b> Apne topic ka naam (e.g., Viscosity, Bernoulli, Thermodynamics, DBMS) likhein ya photo upload karein.";
    if (ql.includes('pay') || ql.includes('course') || ql.includes('unlock') || ql.includes('utr') || ql.includes('batch')) {
        reply = "<b>💳 Course Payment & Unlock Help:</b><br>1. Niche <b>Courses</b> tab par jayein aur <b>Buy Now</b> dabayein.<br>2. <b>Pay Now via UPI App</b> par tap karke PhonePe/GPay/Paytm se payment karein.<br>3. Payment ke baad 12-digit <b>UTR / Ref Number</b> box mein daal kar <b>Verify & Unlock</b> dabayein—batch turant khul jayega!";
    } else if (ql.includes('pdf') || ql.includes('download') || ql.includes('note') || ql.includes('pyq')) {
        reply = "<b>📄 Notes & 5-Year PYQ Help:</b><br>1. Home screen par <b>Notes</b> ya <b>PYQs</b> icon par tap karein.<br>2. Apne subject ke niche <b>Open Material</b> dabayein—PDF seedha khul jayega aur upar download icon se save ho jayega.";
    } else if (ql.includes('test') || ql.includes('mock') || ql.includes('score')) {
        reply = "<b>⏱️ Online Mock Test Help:</b><br>Home screen par <b>Mock Test</b> dabayein, saare MCQs tick karein aur <b>Submit Test</b> par click karein—aapka score turant dikhega aur Profile mein save ho jayega.";
    } else if (ql.includes('profile') || ql.includes('logout') || ql.includes('login') || ql.includes('password') || ql.includes('support') || ql.includes('contact')) {
        reply = "<b>👤 Account & Support Help:</b><br>Niche <b>Profile</b> tab par jaakar aap apna Branch, Semester, aur Mock Test score dekh sakte hain, ya Logout karke naya account bana sakte hain.";
    } else if (ql.includes('viscosity')) {
        reply = "<b>Viscosity:</b> Fluid ki woh property jo layers ke beech relative motion ka virodh karti hai.<br>• Formula: τ = μ(du/dy)<br>• SI Unit: Pa·s (N·s/m²).";
    } else if (ql.includes('bernoulli')) {
        reply = "<b>Bernoulli's Theorem:</b> Steady incompressible flow mein Pressure Head + Kinetic Head + Datum Head = Constant (P/ρg + v²/2g + z = C).";
    } else if (ql.includes('thermodynamics')) {
        reply = "<b>Thermodynamics Laws:</b><br>• <b>Zeroth Law:</b> Temperature measurement.<br>• <b>1st Law:</b> Energy conservation (δQ = dU + δW).<br>• <b>2nd Law:</b> Heat flow direction & entropy.";
    } else if (ql.includes('exam') || ql.includes('pass') || ql.includes('tips')) {
        reply = "<b>🎯 SBTE Exam Top Tips:</b><br>1. 70 marks ke paper mein 20 MCQ aate hain—last 5 years PYQs zaroor karein.<br>2. Har long answer mein neat pencil diagram banayein—is se 30% extra marks milte hain!";
    }
    document.getElementById(loadingId).innerHTML = reply;
    box.scrollTop = box.scrollHeight;
}
