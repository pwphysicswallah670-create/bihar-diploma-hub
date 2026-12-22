function sanitizeInput(str) {
    const temp = document.createElement('div');
    temp.textContent = str.trim();
    return temp.innerHTML;
}

function showForm(formId) {
    document.getElementById('welcomeButtons').classList.add('hidden');
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('authAlert').classList.add('hidden');
    document.getElementById(formId).classList.remove('hidden');
}

function showAlert(msg, isError = true) {
    const alertBox = document.getElementById('authAlert');
    alertBox.textContent = msg;
    alertBox.className = `mb-4 p-3 rounded-xl text-xs font-semibold text-center ${
        isError ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
    }`;
    alertBox.classList.remove('hidden');
}

function handleRegister(e) {
    e.preventDefault();
    const name = sanitizeInput(document.getElementById('regName').value);
    const email = sanitizeInput(document.getElementById('regEmail').value.toLowerCase());
    const branch = sanitizeInput(document.getElementById('regBranch').value);
    const sem = sanitizeInput(document.getElementById('regSem').value);
    const pass = document.getElementById('regPass').value;

    const userData = { name, email, branch, sem, pass };
    localStorage.setItem('bdh_registered_user', JSON.stringify(userData));
    localStorage.setItem('bdh_session', JSON.stringify(userData));

    showAlert('Account created! Opening App Dashboard...', false);
    setTimeout(() => { window.location.href = 'home.html'; }, 800);
}

function handleLogin(e) {
    e.preventDefault();
    const user = sanitizeInput(document.getElementById('loginUser').value.toLowerCase());
    const pass = document.getElementById('loginPass').value;
    const saved = JSON.parse(localStorage.getItem('bdh_registered_user') || 'null');

    if (saved && saved.email === user && saved.pass === pass) {
        localStorage.setItem('bdh_session', JSON.stringify(saved));
        showAlert('Login successful! Redirecting...', false);
        setTimeout(() => { window.location.href = 'home.html'; }, 800);
    } else {
        showAlert('Account not found or wrong password. Please Register first.');
    }
}
