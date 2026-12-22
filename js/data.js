const SUPABASE_URL = "https://" + "farwkvotkhoahkwuqpeg.supabase.co";
const SUPABASE_KEY = "sb_publishable_brUBRSR5bfv03fAgFl0v9Q_qFqZAego";

const BDH_DATA = {
    courses: [
        {
            id: "sbte-3sem-all",
            title: "SBTE 3rd Sem Complete Mastery Batch",
            branch: "All Branches",
            sem: "3rd Sem",
            type: "Paid",
            price: 199,
            originalPrice: 999,
            tag: "TRENDING",
            features: ["Full Syllabus PDF Notes", "Chapter-wise Video Lectures", "Last 5 Years Solved PYQs", "15 Online Mock Tests"]
        },
        {
            id: "sbte-4sem-cse",
            title: "CSE 4th Sem OS, DBMS & Python Batch",
            branch: "CSE",
            sem: "4th Sem",
            type: "Paid",
            price: 149,
            originalPrice: 799,
            tag: "BESTSELLER",
            features: ["Handwritten Notes PDF", "Practical Lab Programs", "VVI Exam Guess Questions", "Doubt Support"]
        },
        {
            id: "sbte-free-pyq",
            title: "SBTE Last 5 Years Question Bank (2021-2025)",
            branch: "All Branches",
            sem: "All Sem",
            type: "Free",
            price: 0,
            originalPrice: 0,
            tag: "100% FREE",
            features: ["1st to 6th Semester Papers", "Branch-wise Sorted PDFs", "Direct Download Access"]
        }
    ],
    materials: [
        { title: "Applied Physics-I Unit 1-4 Handwritten Notes", category: "Notes", branch: "1st Year", sem: "1st Sem", link: "#" },
        { title: "Operating System (OS) Complete SBTE Notes", category: "Notes", branch: "CSE", sem: "4th Sem", link: "#" },
        { title: "Strength of Materials (SOM) 2024 Solved Paper", category: "PYQs", branch: "Civil", sem: "3rd Sem", link: "#" },
        { title: "Thermodynamics VVI 20 Guess Questions", category: "VVI", branch: "Mechanical", sem: "3rd Sem", link: "#" }
    ],
    mockQuestions: [
        { q: "1. What is the SI unit of Dynamic Viscosity?", options: ["Poise", "Pascal-second (Pa·s)", "Newton/meter", "Stoke"], ans: 1 },
        { q: "2. Which scheduling algorithm gives the minimum average waiting time in OS?", options: ["FCFS", "Round Robin", "SJF (Shortest Job First)", "Priority"], ans: 2 },
        { q: "3. Sum of interior angles of a closed traverse of 'n' sides is:", options: ["(2n - 4) × 90°", "(2n + 4) × 90°", "(n - 2) × 90°", "360° always"], ans: 0 }
    ]
};

async function fetchLiveMaterials() {
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/materials?select=*&order=created_at.desc`, {
            headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` }
        });
        if (!res.ok) return BDH_DATA.materials;
        const liveRows = await res.json();
        return [...liveRows, ...BDH_DATA.materials];
    } catch (e) {
        return BDH_DATA.materials;
    }
}
