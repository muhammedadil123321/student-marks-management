

const examIndex = Number(localStorage.getItem("selectedExamIndex"));

/** Always read the freshest version of the exam from storage. */
function getExam() {
  const exams = JSON.parse(localStorage.getItem("exams")) || [];
  return exams[examIndex] || null;
}

/** Persist a modified exam back into the exams array. */
function saveExam(updatedExam) {
  const exams = JSON.parse(localStorage.getItem("exams")) || [];
  exams[examIndex] = updatedExam;
  localStorage.setItem("exams", JSON.stringify(exams));
}

// ── Render exam header info ───────────────────────────────────
function renderExamInfo() {
  const exam = getExam();
  if (!exam) {
    alert("Exam not found. Returning to dashboard.");
    window.location.href = "index.html";   // adjust to your dashboard filename
    return;
  }

  document.getElementById("examTitle").textContent    = exam.title;
  document.getElementById("subject").textContent       = exam.subject;
  document.getElementById("classDivision").textContent = exam.classDivision;
  document.getElementById("totalMark").textContent     = exam.totalMark;
  document.getElementById("passMark").textContent      = exam.passMark;
  document.getElementById("examDate").textContent      = exam.examDate;
}

// ── Student table ────────────────────────────────────────────

function displayStudents() {
  const exam      = getExam();
  const students  = exam.students || [];
  const passMark  = Number(exam.passMark);
  const tableBody = document.getElementById("studentTableBody");

  tableBody.innerHTML = "";

  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No students added yet.</td></tr>`;
    return;
  }

  students.forEach((student, index) => {
    const status = Number(student.marks) >= passMark ? "Pass" : "Fail";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${student.rollNo}</td>
      <td>${student.studentName}</td>
      <td>${student.marks}</td>
      <td class="status ${status.toLowerCase()}">${status}</td>
      <td>
        <button class="edit-btn"   data-index="${index}">Edit</button>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  // ── Delete student ──
  tableBody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("Delete this student record?")) return;
      const exam = getExam();
      exam.students.splice(Number(btn.dataset.index), 1);
      saveExam(exam);
      displayStudents();
    });
  });

  // ── Edit student ──
  tableBody.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx     = Number(btn.dataset.index);
      const student = getExam().students[idx];

      // Pre-fill the form with the student's current values
      document.getElementById("rollNumber").value  = student.rollNo;
      document.getElementById("studentName").value = student.studentName;
      document.getElementById("studentMark").value = student.marks;

      // Mark the form as "editing" so submit knows to update, not push
      studentForm.dataset.editIndex = idx;
      document.getElementById("studentFormTitle").textContent  = "Edit Student";  // optional heading
      document.getElementById("studentSubmitBtn").textContent  = "Update Student"; // optional label

      studentFormContainer.style.display = "block";
    });
  });
}

// ── Student form (Add / Edit) ────────────────────────────────

const addStudentBtn        = document.getElementById("addStudentBtn");
const studentFormContainer = document.getElementById("studentFormContainer");
const closeStudentForm     = document.getElementById("closeStudentForm");
const studentForm          = document.getElementById("studentForm");

/** Open the form in "add" mode (clear any leftover edit state). */
addStudentBtn.addEventListener("click", () => {
  studentForm.reset();
  delete studentForm.dataset.editIndex;                // not editing
  // Reset button/heading labels if you have them
  if (document.getElementById("studentFormTitle"))
    document.getElementById("studentFormTitle").textContent = "Add Student";
  if (document.getElementById("studentSubmitBtn"))
    document.getElementById("studentSubmitBtn").textContent = "Add Student";

  studentFormContainer.style.display = "block";
});

/** Close the form without saving. */
closeStudentForm.addEventListener("click", () => {
  studentFormContainer.style.display = "none";
  studentForm.reset();
  delete studentForm.dataset.editIndex;
});

/** Submit handler: creates a new student OR updates an existing one. */
studentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const rollNo      = document.getElementById("rollNumber").value.trim();
  const studentName = document.getElementById("studentName").value.trim();
  const marks       = document.getElementById("studentMark").value.trim();

  if (!rollNo || !studentName || marks === "") {
    alert("Please fill all student fields.");
    return;
  }

  const exam     = getExam();
  const students = exam.students || [];

  if (studentForm.dataset.editIndex !== undefined) {
    // ── UPDATE existing student ──
    const idx = Number(studentForm.dataset.editIndex);
    students[idx] = { rollNo, studentName, marks };
    alert("Student Updated Successfully.");
    delete studentForm.dataset.editIndex;
  } else {
    // ── ADD new student ──
    students.push({ rollNo, studentName, marks });
    alert("Student Added Successfully.");
  }

  exam.students = students;
  saveExam(exam);
  displayStudents();
  studentForm.reset();
  studentFormContainer.style.display = "none";
});

// ── Back button (if present) ─────────────────────────────────
const backBtn = document.getElementById("backBtn");
if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "index.html"; // adjust to your dashboard filename
  });
}

// ── Initial render ───────────────────────────────────────────
renderExamInfo();
displayStudents();