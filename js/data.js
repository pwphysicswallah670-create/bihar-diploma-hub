const SUPABASE_URL = "https://farwkvotkhoahkwuqpeg.supabase.co";
const SUPABASE_KEY = "sb_publishable_brUBRSR5bfv03fAgFl0v9Q_qFqZAego";

const DEFAULT_SBTE_MATERIALS = [
  { title: "Applied Mathematics-I Complete Handwritten Notes", subject: "1st Sem • Common to All Branches", branch: "All", sem: "1st Sem", type: "Notes", url: "https://bihar.gov.in" },
  { title: "SBTE Last 5 Years Question Bank (2021–2025)", subject: "All Semester Solved & Unsolved PYQs", branch: "All", sem: "All", type: "PYQ", url: "https://bihar.gov.in" },
  { title: "Operating System & DBMS VVI Exam Guess Paper", subject: "CSE 4th Semester • Exam Special", branch: "CSE", sem: "4th Sem", type: "VVI", url: "https://bihar.gov.in" },
  { title: "Fluid Mechanics & Thermodynamics Video Series", subject: "Mechanical & Civil Engineering", branch: "Mechanical", sem: "3rd Sem", type: "Lecture", url: "https://youtube.com" },
  { title: "SBTE Bihar Latest Official Syllabus E-Book PDF", subject: "Updated Polytechnic Curriculum", branch: "All", sem: "All", type: "EBook", url: "https://bihar.gov.in" }
];

async function fetchMaterials() {
  try {
    if (SUPABASE_URL && SUPABASE_KEY) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/materials?select=*&order=id.desc`, {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
      });
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) return rows;
    }
  } catch (e) {}
  return DEFAULT_SBTE_MATERIALS;
}

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem('bdh_all_users') || '[]');
  } catch (e) {
    return [];
  }
}

function saveLocalUser(user) {
  const users = getLocalUsers().filter(u => u.email !== user.email);
  users.push(user);
  localStorage.setItem('bdh_all_users', JSON.stringify(users));
}

async function registerStudent(payload) {
  const cleanUser = {
    name: (payload.name || '').trim(),
    email: (payload.email || '').trim().toLowerCase(),
    branch: payload.branch || 'CSE',
    sem: payload.sem || '1st Sem',
    password: payload.password
  };

  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const checkRes = await fetch(`${SUPABASE_URL}/rest/v1/students?email=eq.${encodeURIComponent(cleanUser.email)}&select=email`, {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
      });
      const existing = await checkRes.json();
      if (Array.isArray(existing) && existing.length > 0) {
        return { success: false, message: 'This email is already registered. Please Login.' };
      }

      const insRes = await fetch(`${SUPABASE_URL}/rest/v1/students`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(cleanUser)
      });
      if (insRes.ok) {
        saveLocalUser(cleanUser);
        return { success: true, user: cleanUser };
      }
    } catch (e) {}
  }

  const localUsers = getLocalUsers();
  if (localUsers.some(u => u.email === cleanUser.email)) {
    return { success: false, message: 'This email is already registered. Please Login.' };
  }
  saveLocalUser(cleanUser);
  return { success: true, user: cleanUser };
}

async function loginStudent(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/students?email=eq.${encodeURIComponent(cleanEmail)}&password=eq.${encodeURIComponent(password)}&select=*`, {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
      });
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        saveLocalUser(rows[0]);
        return rows[0];
      }
    } catch (e) {}
  }

  const localMatch = getLocalUsers().find(u => u.email === cleanEmail && u.password === password);
  if (localMatch) return localMatch;

  const legacy = JSON.parse(localStorage.getItem('bdh_registered_user') || 'null');
  if (legacy && legacy.email === cleanEmail && legacy.pass === password) {
    return { name: legacy.name, email: legacy.email, branch: legacy.branch, sem: legacy.sem };
  }
  return null;
}
