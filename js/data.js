const DEFAULT_SBTE_MATERIALS = [
  { title: "Applied Mathematics-I Complete Handwritten Notes", subject: "1st Sem • Common to All Branches", branch: "1st Year", sem: "1st Sem", type: "Notes", url: "https://bihar.gov.in" },
  { title: "SBTE Last 5 Years Question Bank (2021–2025)", subject: "All Semester Solved & Unsolved PYQs", branch: "All", sem: "All", type: "PYQ", url: "https://bihar.gov.in" },
  { title: "Operating System & DBMS VVI Exam Guess Paper", subject: "CSE 4th Semester • Exam Special", branch: "CSE", sem: "4th Sem", type: "VVI", url: "https://bihar.gov.in" },
  { title: "Fluid Mechanics & Thermodynamics Video Series", subject: "Mechanical & Civil Engineering", branch: "Mechanical", sem: "3rd Sem", type: "Lecture", url: "https://youtube.com" },
  { title: "SBTE Bihar Latest Official Syllabus E-Book PDF", subject: "Updated Polytechnic Curriculum", branch: "All", sem: "All", type: "EBook", url: "https://bihar.gov.in" }
];

async function fetchMaterials() {
  try {
    if (typeof SUPABASE_URL !== 'undefined' && typeof SUPABASE_KEY !== 'undefined') {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/materials?select=*&order=id.desc`, {
        headers: { 'apikey': SUPABASE_KEY }
      });
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        return rows;
      }
    }
  } catch (e) {}
  return DEFAULT_SBTE_MATERIALS;
}
