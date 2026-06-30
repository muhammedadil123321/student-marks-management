

const createExamBtn = document.getElementById("createExamBtn");
const modal         = document.getElementById("examModal");
const closeModal    = document.getElementById("closeModal");
const closeBtn      = document.getElementById("closeBtn");
const examForm      = document.getElementById("examForm");

// Tracks which exam is being edited (null = creating a new one)
let editIndex = null;



/** Read the exams array from localStorage (never returns null). */
function getExams() {
  return JSON.parse(localStorage.getItem("exams")) || [];
}

/** Persist the exams array to localStorage. */
function saveExams(exams) {
  localStorage.setItem("exams", JSON.stringify(exams));
}

/** Close the modal and reset form + editIndex. */
function closeExamModal() {
  modal.classList.remove("active");
  examForm.reset();
  editIndex = null;
}



function displayExams() {
  const examContainer = document.getElementById("examContainer");
  examContainer.innerHTML = "";
  const exams = getExams();

  if (exams.length === 0) {
    examContainer.innerHTML = `<p class="empty-msg">No exams yet. Click <strong>Create Exam</strong> to get started.</p>`;
    return;
  }

  exams.forEach((exam, index) => {
    // Build card HTML; data-index carries the array position
    const card = document.createElement("div");
    card.className = "exam-card";
    card.innerHTML = `
      <div class="main-head">
        <h2>${exam.title}</h2>
        <p><i class="fa-solid fa-book-open"></i>${exam.subject}</p>
      </div>
      <div class="exam-info">
        <p><strong>Class :</strong> ${exam.classDivision}</p>
        <p><strong>Total Mark :</strong> ${exam.totalMark}</p>
        <p><strong>Pass Mark :</strong> ${exam.passMark}</p>
        <p><strong>Exam Date :</strong> ${exam.examDate}</p>
      </div>
      <div class="card-buttons">
        <button class="view-btn"   data-index="${index}">View</button>
        <button class="editBtn"    data-index="${index}">Edit</button>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </div>
    `;
    examContainer.appendChild(card);
  });

  // ── View ──
  // Store only the exam INDEX so studentsmarks.js always reads
  // the freshest copy of that exam (including its students array).
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.setItem("selectedExamIndex", btn.dataset.index);
      window.location.href = "studentsmarks.html";
    });
  });

  // ── Edit ──
  document.querySelectorAll(".editBtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx  = Number(btn.dataset.index);
      const exam = getExams()[idx];

      // Populate the form with existing values
      document.getElementById("examTitle").value    = exam.title;
      document.getElementById("subject").value       = exam.subject;
      document.getElementById("classDivision").value = exam.classDivision;
      document.getElementById("totalMark").value     = exam.totalMark;
      document.getElementById("passMark").value      = exam.passMark;
      document.getElementById("examDate").value      = exam.examDate;

      document.getElementById("modalTitle").textContent = "Edit Exam";
      document.getElementById("saveExam").textContent   = "Update Exam";

      editIndex = idx;           // remember which exam we're editing
      modal.classList.add("active");
    });
  });

  // ── Delete ──
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("Delete this exam and all its student records?")) return;
      const exams = getExams();
      exams.splice(Number(btn.dataset.index), 1);
      saveExams(exams);
      displayExams();
    });
  });
}

createExamBtn.addEventListener("click", () => {
  editIndex = null;                    // ensure we're in "create" mode
  examForm.reset();
  document.getElementById("modalTitle").textContent = "Create New Exam";
  document.getElementById("saveExam").textContent   = "Create Exam";
  modal.classList.add("active");
});

// ── Close modal ──────────────────────────────────────────────
closeModal.addEventListener("click", closeExamModal);
closeBtn.addEventListener("click",   closeExamModal);

// Close when clicking the backdrop (outside the modal box)
window.addEventListener("click", (e) => {
  if (e.target === modal) closeExamModal();
});

// ── Form submit (Create / Update) ────────────────────────────
examForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title        = document.getElementById("examTitle").value.trim();
  const subject      = document.getElementById("subject").value.trim();
  const classDivision = document.getElementById("classDivision").value;
  const totalMark    = document.getElementById("totalMark").value.trim();
  const passMark     = document.getElementById("passMark").value.trim();
  const examDate     = document.getElementById("examDate").value;

  // Basic validation
  if (!title || !subject || classDivision === "Select Class" ||
      !totalMark || !passMark || !examDate) {
    alert("Please fill all fields.");
    return;
  }

  // Number sanity check
  if (Number(passMark) > Number(totalMark)) {
    alert("Pass Mark cannot be greater than Total Mark.");
    return;
  }

  const exams = getExams();

  if (editIndex === null) {
    // ── CREATE: push a fresh exam with an empty students array ──
    exams.push({ title, subject, classDivision, totalMark, passMark, examDate, students: [] });
    alert("Exam Created Successfully.");
  } else {
    // ── UPDATE: preserve the existing students array ──
    const existingStudents = exams[editIndex].students || [];
    exams[editIndex] = { title, subject, classDivision, totalMark, passMark, examDate, students: existingStudents };
    alert("Exam Updated Successfully.");
  }

  saveExams(exams);
  displayExams();
  closeExamModal();
});

// ── Initial render ───────────────────────────────────────────
displayExams();