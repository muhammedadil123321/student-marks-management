// ============================================================
// STEP 1: Grab all the elements we need from the page by ID
// ============================================================

const createExamBtn = document.getElementById("createExamBtn");
const modal          = document.getElementById("examModal");
const closeModal      = document.getElementById("closeModal");
const closeBtn         = document.getElementById("closeBtn");
const examForm        = document.getElementById("examForm");

// This variable remembers WHICH exam we are editing.
// If it is null, that means we are creating a brand-new exam,
// not editing an existing one.
let editIndex = null;


// ============================================================
// STEP 2: Show all exam cards on the dashboard
// ============================================================

function displayExams() {

  // Find the container where all exam cards will be placed.
  const examContainer = document.getElementById("examContainer");

  // Clear out any old cards before drawing new ones.
  examContainer.innerHTML = "";

  // --- Read the exams data fresh from localStorage ---
  // localStorage only stores text, so examsRaw is a string like:
  // '[{"title":"Math Test","students":[...]}, {...}]'
  const examsRaw = localStorage.getItem("exams");

  // Convert that string into a real JavaScript array.
  // If nothing is stored yet, use an empty array instead.
  const exams = JSON.parse(examsRaw) || [];

  // --- If there are no exams at all, show a message and stop ---
  if (exams.length === 0) {
    examContainer.innerHTML = `<p class="empty-msg">No exams yet. Click <strong>Create Exam</strong> to get started.</p>`;
    return;
  }

  // --- Loop through every exam one by one and build a card for it ---
  // Using forEach here: exam = the current exam object,
  // index = its position in the array (used for data-index).
  exams.forEach(function (exam, index) {

    // Build a new card element manually.
    const card = document.createElement("div");
    card.className = "exam-card";

    // Fill the card with the exam's data and three buttons.
    // data-index stores this exam's position in the array, so the
    // button click handlers below know exactly which exam to use.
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

    // Add this card into the page.
    examContainer.appendChild(card);
  });

  // ----------------------------------------------------------
  // Attach a "click" action to every View button.
  // We must do this AFTER the cards are created, because the
  // buttons did not exist before this point.
  // ----------------------------------------------------------
  const viewButtons = examContainer.querySelectorAll(".view-btn");

  viewButtons.forEach(function (btn) {

    btn.addEventListener("click", function () {

      // Save which exam was clicked, so the next page
      // (studentsmarks.html) knows which exam to load.
      // We store only the INDEX, not the whole exam, so the next
      // page always reads the freshest copy of the exam's data
      // straight from localStorage.
      localStorage.setItem("selectedExamIndex", btn.dataset.index);

      // Go to the student marks page.
      window.location.href = "studentsmarks.html";
    });
  });

  // ----------------------------------------------------------
  // Attach a "click" action to every Edit button.
  // ----------------------------------------------------------
  const editButtons = examContainer.querySelectorAll(".editBtn");

  editButtons.forEach(function (btn) {

    btn.addEventListener("click", function () {

      // --- EDIT FLOW: localStorage -> exams -> pick one exam ---

      // 1. Read all exams fresh from localStorage.
      const examsRaw2 = localStorage.getItem("exams");
      const exams2 = JSON.parse(examsRaw2) || [];

      // 2. Find out which exam card this button belongs to.
      const idx = Number(btn.dataset.index);

      // 3. Get that one exam's current data.
      const exam2 = exams2[idx];

      // 4. Put the exam's current values into the form's input boxes,
      //    so the user can see and change them.
      document.getElementById("examTitle").value     = exam2.title;
      document.getElementById("subject").value        = exam2.subject;
      document.getElementById("classDivision").value  = exam2.classDivision;
      document.getElementById("totalMark").value      = exam2.totalMark;
      document.getElementById("passMark").value       = exam2.passMark;
      document.getElementById("examDate").value       = exam2.examDate;

      // 5. Change the modal's title and button text to show "Edit" mode.
      document.getElementById("modalTitle").textContent = "Edit Exam";
      document.getElementById("saveExam").textContent   = "Update Exam";

      // 6. Remember which exam we are editing, so the submit handler
      //    knows to UPDATE this exam instead of creating a new one.
      editIndex = idx;

      // 7. Show the modal on screen.
      modal.classList.add("active");
    });
  });

  // ----------------------------------------------------------
  // Attach a "click" action to every Delete button.
  // ----------------------------------------------------------
  const deleteButtons = examContainer.querySelectorAll(".delete-btn");

  deleteButtons.forEach(function (btn) {

    btn.addEventListener("click", function () {

      // Ask the user to confirm before deleting.
      const isSure = confirm("Delete this exam and all its student records?");
      if (!isSure) {
        return; // user clicked "Cancel", so do nothing
      }

      // --- DELETE FLOW: localStorage -> exams -> remove one -> save ---

      // 1. Read all exams fresh from localStorage.
      const examsRaw3 = localStorage.getItem("exams");
      const exams3 = JSON.parse(examsRaw3) || [];

      // 2. Find out which exam card this button belongs to.
      const deleteIndex = Number(btn.dataset.index);

      // 3. Remove that one exam from the array.
      //    splice(position, howManyToRemove) removes 1 item at deleteIndex.
      //    This also removes all of that exam's students, since the
      //    students array lives INSIDE the exam object.
      exams3.splice(deleteIndex, 1);

      // 4. Save the updated exams array back into localStorage as text.
      localStorage.setItem("exams", JSON.stringify(exams3));

      // 5. Redraw the dashboard so the screen matches the new data.
      displayExams();
    });
  });
}


// ============================================================
// STEP 3: "Create Exam" button — open a BLANK modal form
// ============================================================

createExamBtn.addEventListener("click", function () {

  // Make sure we are NOT in "edit mode" by clearing editIndex.
  editIndex = null;

  // Clear out any old values left in the form's input boxes.
  examForm.reset();

  // Set the modal's title and button text to "Create" wording.
  document.getElementById("modalTitle").textContent = "Create New Exam";
  document.getElementById("saveExam").textContent   = "Create Exam";

  // Show the modal on screen.
  modal.classList.add("active");
});


// ============================================================
// STEP 4: Closing the modal (X button, Close button, or backdrop click)
// ============================================================

// --- Close button inside the modal (the "X") ---
closeModal.addEventListener("click", function () {
  modal.classList.remove("active");  // hide the modal
  examForm.reset();                   // clear the form's input boxes
  editIndex = null;                   // forget any edit-in-progress
});

// --- Second close button (e.g. a "Cancel" button) ---
closeBtn.addEventListener("click", function () {
  modal.classList.remove("active");  // hide the modal
  examForm.reset();                   // clear the form's input boxes
  editIndex = null;                   // forget any edit-in-progress
});

// --- Clicking on the dark backdrop OUTSIDE the modal box also closes it ---
window.addEventListener("click", function (e) {
  // e.target is whatever element was actually clicked.
  // If it's the modal background itself (not something inside it), close.
  if (e.target === modal) {
    modal.classList.remove("active");  // hide the modal
    examForm.reset();                   // clear the form's input boxes
    editIndex = null;                   // forget any edit-in-progress
  }
});


// ============================================================
// STEP 5: Form submit — either CREATE a new exam or UPDATE one
// ============================================================

examForm.addEventListener("submit", function (e) {

  // Stop the page from refreshing (default form behavior).
  e.preventDefault();

  // Read every value the user typed/selected into the form.
  const title         = document.getElementById("examTitle").value.trim();
  const subject       = document.getElementById("subject").value.trim();
  const classDivision = document.getElementById("classDivision").value;
  const totalMark      = document.getElementById("totalMark").value.trim();
  const passMark        = document.getElementById("passMark").value.trim();
  const examDate         = document.getElementById("examDate").value;

  // --- Basic validation: make sure nothing important is empty ---
  if (
    !title ||
    !subject ||
    classDivision === "Select Class" ||
    !totalMark ||
    !passMark ||
    !examDate
  ) {
    alert("Please fill all fields.");
    return;
  }

  // --- Number sanity check: pass mark can't be more than total mark ---
  if (Number(passMark) > Number(totalMark)) {
    alert("Pass Mark cannot be greater than Total Mark.");
    return;
  }

  // --- SAVE FLOW: localStorage -> exams -> modify -> save back ---

  // 1. Read all exams fresh from localStorage.
  const examsRaw = localStorage.getItem("exams");
  const exams = JSON.parse(examsRaw) || [];

  // 2. Check whether we are EDITING an existing exam or CREATING a new one.
  //    editIndex was set earlier by the Edit button click (or left null
  //    by the Create Exam button click).
  if (editIndex === null) {

    // --- CREATE a brand-new exam ---
    // Every new exam starts with an empty students array,
    // since no students have been added to it yet.
    exams.push({
      title: title,
      subject: subject,
      classDivision: classDivision,
      totalMark: totalMark,
      passMark: passMark,
      examDate: examDate,
      students: []
    });

    alert("Exam Created Successfully.");

  } else {

    // --- UPDATE an existing exam ---

    // First, grab the OLD students array from the exam we're editing,
    // so we don't lose any students that were already added to it.
    const existingStudents = exams[editIndex].students || [];

    // Replace the old exam data with the new values from the form,
    // but keep the same students array we just grabbed above.
    exams[editIndex] = {
      title: title,
      subject: subject,
      classDivision: classDivision,
      totalMark: totalMark,
      passMark: passMark,
      examDate: examDate,
      students: existingStudents
    };

    alert("Exam Updated Successfully.");
  }

  // 3. Save the WHOLE exams array back into localStorage.
  //    JSON.stringify converts it from a JS array back into text,
  //    because localStorage can only store strings.
  localStorage.setItem("exams", JSON.stringify(exams));

  // 4. Redraw the dashboard so it shows the new/updated exam.
  displayExams();

  // 5. Close the modal and reset the form, now that we're done.
  modal.classList.remove("active");
  examForm.reset();
  editIndex = null;
});


// ============================================================
// STEP 6: Run this immediately when the page loads,
// so all existing exam cards show up right away.
// ============================================================
displayExams();