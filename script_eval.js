// ============================================
// MOCK DATA: Simulating Database of Assigned Papers
// ============================================
const mockPapers = [
    {
        id: "PAPER-101",
        title: "AI in Early Diagnosis of Diabetes",
        author: "Dr. Sarah Benali",
        institution: "University of Constantine 2",
        type: "Oral",
        abstract: "This study explores the application of machine learning algorithms in detecting early-stage diabetes using non-invasive monitoring data...",
        status: "pending", // pending or done
        evaluation: null
    },
    {
        id: "PAPER-102",
        title: "Impact of Telemedicine in Rural Algeria",
        author: "Prof. Ahmed K.",
        institution: "Hospital of Batna",
        type: "Poster",
        abstract: "A comprehensive survey of 500 patients in rural areas regarding their access to healthcare via new telemedicine platforms deployed in 2024...",
        status: "pending",
        evaluation: null
    },
    {
        id: "PAPER-103",
        title: "Robotics in Surgery: A Case Study",
        author: "Dr. Y. Messaoudi",
        institution: "Algiers Medical Faculty",
        type: "Oral",
        abstract: "Analyzing the recovery time and precision of robotic-assisted surgeries compared to traditional laparoscopic methods...",
        status: "done", // Already evaluated
        evaluation: { score: 14, decision: "Accepted" }
    }
];

// ============================================
// DOM ELEMENTS
// ============================================
const papersContainer = document.getElementById('papersContainer');
const dashboardView = document.getElementById('dashboardView');
const evaluationView = document.getElementById('evaluationView');
const pendingCount = document.getElementById('pendingCount');

// Form Elements
const gradingForm = document.getElementById('gradingForm');
const modal = document.getElementById('successModal');

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    renderPaperList();
});

// ============================================
// RENDER LIST (DASHBOARD)
// ============================================
function renderPaperList() {
    papersContainer.innerHTML = '';
    let pending = 0;

    mockPapers.forEach(paper => {
        if(paper.status === 'pending') pending++;

        const card = document.createElement('div');
        card.className = `paper-card status-${paper.status}`;
        
        // Determine button style
        const btnText = paper.status === 'pending' ? 'Evaluate Now' : 'Edit Review';
        const btnClass = paper.status === 'pending' ? 'btn-evaluate' : 'btn-view';

        card.innerHTML = `
            <div class="card-header">
                <span class="badge type-badge">${paper.type}</span>
                <span class="status-indicator">${paper.status === 'pending' ? 'To Review' : 'Evaluated'}</span>
            </div>
            <h3>${paper.title}</h3>
            <p class="author"><i class="fa-solid fa-user"></i> ${paper.author}</p>
            <p style="font-size:13px; color:#666; margin-bottom:15px;">
                ${paper.abstract.substring(0, 80)}...
            </p>
            <button class="action-btn ${btnClass}" onclick="openEvaluation('${paper.id}')">
                <i class="fa-solid fa-pen-fancy"></i> ${btnText}
            </button>
        `;
        papersContainer.appendChild(card);
    });

    pendingCount.textContent = pending;
}

// ============================================
// EVALUATION LOGIC
// ============================================

// 1. Open the Evaluation Form
function openEvaluation(paperId) {
    const paper = mockPapers.find(p => p.id === paperId);
    if (!paper) return;

    // Populate Paper Info
    document.getElementById('currentPaperId').value = paper.id;
    document.getElementById('evalID').textContent = paper.id;
    document.getElementById('evalTitle').textContent = paper.title;
    document.getElementById('evalAuthor').textContent = `By ${paper.author} (${paper.institution})`;
    document.getElementById('evalType').textContent = paper.type;
    document.getElementById('evalAbstract').textContent = paper.abstract;

    // Reset Form
    gradingForm.reset();
    resetSliders();

    // If already edited, could theoretically pre-fill, but keeping simple for now
    
    // Switch Views
    dashboardView.classList.add('hidden');
    evaluationView.classList.remove('hidden');
}

// 2. Slider Logic (Real-time updates)
function updateSlider(index) {
    const val = document.getElementById(`criteria${index}`).value;
    document.getElementById(`scoreDisp${index}`).textContent = `${val}/5`;
}

function resetSliders() {
    [1, 2, 3].forEach(i => {
        document.getElementById(`scoreDisp${i}`).textContent = "0/5";
    });
}

// 3. Go Back
function goBack() {
    evaluationView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
}

// ============================================
// SUBMISSION LOGIC
// ============================================
gradingForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const id = document.getElementById('currentPaperId').value;
    
    // Get Data
    const c1 = parseInt(document.getElementById('criteria1').value);
    const c2 = parseInt(document.getElementById('criteria2').value);
    const c3 = parseInt(document.getElementById('criteria3').value);
    const comments = document.getElementById('comments').value;
    const decision = document.querySelector('input[name="decision"]:checked').value;

    // Validation (Sliders must be > 0 ideally, but 0 is allowed technically)
    if(c1 === 0 && c2 === 0 && c3 === 0) {
        if(!confirm("You are submitting a score of 0 for all criteria. Continue?")) return;
    }

    // Update Mock Database
    const paperIndex = mockPapers.findIndex(p => p.id === id);
    if(paperIndex > -1) {
        mockPapers[paperIndex].status = "done";
        mockPapers[paperIndex].evaluation = {
            scores: [c1, c2, c3],
            comments: comments,
            decision: decision
        };
    }

    // Show Success Modal
    modal.style.display = 'flex';
});

// Close Modal and return to list
function closeModal() {
    modal.style.display = 'none';
    goBack();
    renderPaperList(); // Re-render to show updated status
}