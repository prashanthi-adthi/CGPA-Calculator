// Global Configuration / Grading System Mapping
// Standard 10-point scale or 4-point scale compatible based on values entered.
const GRADE_POINTS = {
    'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'P': 4, 'F': 0,
    'A*': 4.0, 'A_4': 4.0, 'B_4': 3.0, 'C_4': 2.0, 'D_4': 1.0, 'F_4': 0.0
};

// Application State Tracking
let academicData = [];
let semesterCounter = 0;

// Initialize App Lifecycle
document.addEventListener("DOMContentLoaded", () => {
    initEventListeners();
    // Default start with one semester rendered
    addSemester();
});

function initEventListeners() {
    document.getElementById("add-semester-btn").addEventListener("click", () => addSemester());
    document.getElementById("simulate-btn").addEventListener("click", runWhatIfSimulation);
}

// Create and insert a clean, managed semester block into the DOM
function addSemester() {
    semesterCounter++;
    const semesterId = `semester-${semesterCounter}`;
    
    const semHtml = `
        <div id="${semesterId}" class="semester-card bg-white rounded-xl shadow-xs border border-slate-200 transition-all duration-200 overflow-hidden">
            <div class="bg-slate-100 px-5 py-4 flex justify-between items-center border-b border-slate-200">
                <div class="flex items-center space-x-2">
                    <span class="w-2 h-2 rounded-full bg-indigo-600"></span>
                    <h3 class="font-bold text-slate-800 text-base">Semester ${semesterCounter}</h3>
                </div>
                <div class="flex items-center space-x-4">
                    <div class="text-sm font-semibold text-slate-600">
                        GPA: <span class="gpa-display text-indigo-600 font-bold">0.00</span>
                    </div>
                    <button onclick="removeSemester('${semesterId}')" class="text-slate-400 hover:text-red-500 transition cursor-pointer">
                        <i class="fa-solid fa-trash-can text-sm"></i>
                    </button>
                </div>
            </div>

            <div class="p-5">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead>
                            <tr class="text-slate-400 font-semibold uppercase text-xs tracking-wider border-b border-slate-100">
                                <th class="pb-2 w-1/2">Subject Name</th>
                                <th class="pb-2 w-1/4 px-2">Credits</th>
                                <th class="pb-2 w-1/4 pl-2">Grade / Points</th>
                                <th class="pb-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody class="subjects-container divide-y divide-slate-100">
                            </tbody>
                    </table>
                </div>

                <button onclick="addSubjectRow('${semesterId}')" class="mt-4 text-indigo-600 hover:text-indigo-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-plus-circle"></i> Add Course Row
                </button>
            </div>
        </div>
    `;

    document.getElementById("semesters-container").insertAdjacentHTML('beforeend', semHtml);
    // Inject two sample rows immediately for user convenience
    addSubjectRow(semesterId);
    addSubjectRow(semesterId);
}

// Safely detach semester frame from operational state
function removeSemester(semesterId) {
    const card = document.getElementById(semesterId);
    if (card) {
        card.remove();
        calculateGlobalMetrics();
    }
}

// Inject individual coarse lines into specific target semesters
function addSubjectRow(semesterId) {
    const tbody = document.querySelector(`#${semesterId} .subjects-container`);
    const rowId = `row-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    const rowHtml = `
        <tr id="${rowId}" class="group">
            <td class="py-3 pr-2">
                <input type="text" placeholder="e.g., Data Structures" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition">
            </td>
            <td class="py-3 px-2">
                <input type="number" min="1" max="10" placeholder="Credits" class="credit-input w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-center focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition">
            </td>
            <td class="py-3 pl-2">
                <select class="grade-input w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition">
                    <option value="">Select</option>
                    <optgroup label="10-Point Scale">
                        <option value="10">O (10)</option>
                        <option value="9">A+ (9)</option>
                        <option value="8">A (8)</option>
                        <option value="7">B+ (7)</option>
                        <option value="6">B (6)</option>
                        <option value="5">C (5)</option>
                        <option value="4">P (4)</option>
                        <option value="0">F (0)</option>
                    </optgroup>
                    <optgroup label="4-Point Scale">
                        <option value="4.0">A (4.0)</option>
                        <option value="3.0">B (3.0)</option>
                        <option value="2.0">C (2.0)</option>
                        <option value="1.0">D (1.0)</option>
                        <option value="0.0">F (0.0)</option>
                    </optgroup>
                </select>
            </td>
            <td class="py-3 pl-2 text-right">
                <button onclick="deleteRow('${rowId}')" class="text-slate-300 hover:text-rose-500 transition opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer">
                    <i class="fa-solid fa-circle-xmark"></i>
                </button>
            </td>
        </tr>
    `;

    tbody.insertAdjacentHTML('beforeend', rowHtml);
    bindRowCalculationTriggers(rowId);
}

function deleteRow(rowId) {
    const row = document.getElementById(rowId);
    if (row) {
        row.remove();
        calculateGlobalMetrics();
    }
}

// Hook reactive parsing metrics dynamically to input nodes
function bindRowCalculationTriggers(rowId) {
    const row = document.getElementById(rowId);
    const creditInput = row.querySelector('.credit-input');
    const gradeInput = row.querySelector('.grade-input');

    creditInput.addEventListener('input', calculateGlobalMetrics);
    gradeInput.addEventListener('change', calculateGlobalMetrics);
}

// Central processing function calculation pipeline
function calculateGlobalMetrics() {
    const semesterCards = document.querySelectorAll('.semester-card');
    
    let totalGlobalPoints = 0;
    let totalGlobalCredits = 0;

    semesterCards.forEach(card => {
        const rows = card.querySelectorAll('.subjects-container tr');
        let semPoints = 0;
        let semCredits = 0;

        rows.forEach(row => {
            const creditVal = parseFloat(row.querySelector('.credit-input').value);
            const gradeVal = parseFloat(row.querySelector('.grade-input').value);

            if (!isNaN(creditVal) && !isNaN(gradeVal)) {
                semPoints += (creditVal * gradeVal);
                semCredits += creditVal;
            }
        });

        // Compute Single Semester GPA
        const semGpa = semCredits > 0 ? (semPoints / semCredits) : 0;
        card.querySelector('.gpa-display').textContent = semGpa.toFixed(2);

        totalGlobalPoints += semPoints;
        totalGlobalCredits += semCredits;
    });

    // Compute Overall Global CGPA
    const globalCgpa = totalGlobalCredits > 0 ? (totalGlobalPoints / totalGlobalCredits) : 0;
    
    // Save to global runtime state for cross-module accessibility
    window.currentCgpa = globalCgpa;
    window.currentCredits = totalGlobalCredits;

    // Render Global Updates
    document.getElementById('summary-cgpa').textContent = globalCgpa.toFixed(2);
    document.getElementById('summary-credits').textContent = totalGlobalCredits;
}

// "What-If" Prototyping Mathematical Simulation Matrix Engine
function runWhatIfSimulation() {
    const targetCgpa = parseFloat(document.getElementById('target-cgpa').value);
    const remainingSems = parseInt(document.getElementById('remaining-sems').value);
    const avgCredits = parseFloat(document.getElementById('avg-credits').value);
    const outputBox = document.getElementById('simulation-result');

    // Validation Guard Rails
    if (isNaN(targetCgpa) || isNaN(remainingSems) || isNaN(avgCredits) || remainingSems <= 0 || avgCredits <= 0) {
        outputBox.className = "mt-4 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium";
        outputBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Please fill in all configuration properties to evaluate targets accurately.`;
        outputBox.classList.remove('hidden');
        return;
    }

    const currentCgpa = window.currentCgpa || 0;
    const currentCredits = window.currentCredits || 0;
    
    const futureCredits = remainingSems * avgCredits;
    const totalTargetCredits = currentCredits + futureCredits;
    
    // Core Formula Configuration:
    // Required Total Quality Points = Total Target Credits * Target CGPA
    // Target Future Points = Required Total Quality Points - Current Accumulated Points
    const requiredTotalPoints = totalTargetCredits * targetCgpa;
    const currentAccumulatedPoints = currentCredits * currentCgpa;
    const requiredFuturePoints = requiredTotalPoints - currentAccumulatedPoints;
    
    // Required Average Target GPA over future cycles
    const requiredFutureGpa = requiredFuturePoints / futureCredits;

    outputBox.classList.remove('hidden');

    if (requiredFutureGpa <= 0) {
        // Already achieved or target is below current running tier
        outputBox.className = "mt-4 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm";
        outputBox.innerHTML = `
            <div class="font-bold text-base mb-1"><i class="fa-solid fa-circle-check"></i> Target Secured!</div>
            Your current academic status matches or surpasses this target metric line. Maintain performance!
        `;
    } else if (requiredFutureGpa > 10.0) {
        // Mathematically out of reach given standard constraints
        outputBox.className = "mt-4 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm";
        outputBox.innerHTML = `
            <div class="font-bold text-base mb-1"><i class="fa-solid fa-ban"></i> Mathematically Impossible</div>
            To hit <span class="font-bold">${targetCgpa.toFixed(2)}</span>, you need an average GPA of <span class="font-bold text-rose-600">${requiredFutureGpa.toFixed(2)}</span> over the next ${remainingSems} semesters. Consider adjusting targets or credit loads.
        `;
    } else {
        // Realistic target projection window achieved
        outputBox.className = "mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm";
        outputBox.innerHTML = `
            <div class="font-bold text-base text-amber-800 mb-1"><i class="fa-solid fa-chart-line"></i> Simulation Roadmap Plan</div>
            To graduate with a <span class="font-bold text-slate-900">${targetCgpa.toFixed(2)}</span>, you must secure an average minimum score of **${requiredFutureGpa.toFixed(2)} GPA** across each of your remaining ${remainingSems} semesters.
        `;
    }
}