
const examIndex = Number(localStorage.getItem("selectedExamIndex"));


// ============================================================
// STEP 2: Show the exam's basic info (title, subject, etc.)
// ============================================================

function renderExamInfo() {

  // Read the raw text of all exams from localStorage.
  // localStorage only stores text (strings), so "examsRaw" is a string like:
  // '[{"title":"Math Test","students":[...]}, {...}]'
  const examsRaw = localStorage.getItem("exams");

  // Convert that string into a real JavaScript array of exam objects.
  // If there is nothing stored yet, use an empty array instead.
  const exams = JSON.parse(examsRaw) || [];

  // Pick out the ONE exam we care about, using examIndex.
  // This is the exam object for the page you're currently on.
  const exam = exams[examIndex];

  // If there is no exam at that position, something went wrong.
  // Tell the user and send them back to the dashboard.
  if (!exam) {
    alert("Exam not found. Returning to dashboard.");
    window.location.href = "index.html";
    return;
  }

  // Now we manually put each piece of exam info into the matching
  // HTML element on the page, using their IDs.
  document.getElementById("examTitle").textContent    = exam.title;
  document.getElementById("subject").textContent       = exam.subject;
  document.getElementById("classDivision").textContent = exam.classDivision;
  document.getElementById("totalMark").textContent     = exam.totalMark;
  document.getElementById("passMark").textContent      = exam.passMark;
  document.getElementById("examDate").textContent      = exam.examDate;
}


// ============================================================
// STEP 3: Show the table of students for this exam
// ============================================================

function displayStudents() {

  // --- Read from localStorage again (fresh data every time) ---
  const examsRaw = localStorage.getItem("exams");
  const exams = JSON.parse(examsRaw) || [];

  // --- Get our specific exam using the saved index ---
  const exam = exams[examIndex];

  // --- Get the list of students inside that exam ---
  // If exam.students doesn't exist yet, use an empty array.
  const students = exam.students || [];

  // --- Get the pass mark as a number, so we can compare it to marks ---
  const passMark = Number(exam.passMark);

  // --- Find the table body where rows will be placed ---
  const tableBody = document.getElementById("studentTableBody");

  // --- Clear out any old rows before drawing new ones ---
  tableBody.innerHTML = "";

  // --- If there are no students, show a message and stop here ---
  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No students added yet.</td></tr>`;
    return;
  }

  // --- Loop through every student one by one using forEach ---
  // student = the current student object
  // index   = the position of this student in the array (0, 1, 2 ...)
  students.forEach(function (student, index) {

    // Decide Pass or Fail by comparing this student's marks to passMark.
    let status;
    if (Number(student.marks) >= passMark) {
      status = "Pass";
    } else {
      status = "Fail";
    }

    // Build a new table row element manually.
    const row = document.createElement("tr");

    // Fill the row with the student's data and two buttons.
    // data-index stores the student's position so Delete/Edit
    // buttons below know exactly which student to work on.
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


  const deleteButtons = tableBody.querySelectorAll(".delete-btn");

  deleteButtons.forEach(function (btn) {

    btn.addEventListener("click", function () {

      // Ask the user to confirm before deleting.
      const isSure = confirm("Delete this student record?");
      if (!isSure) {
        return; // user clicked "Cancel", so do nothing
      }

      // --- DELETE FLOW: localStorage -> exams -> exam -> students -> save ---

      // 1. Read all exams fresh from localStorage.
      const examsRaw2 = localStorage.getItem("exams");
      const exams2 = JSON.parse(examsRaw2) || [];

      // 2. Get our specific exam.
      const exam2 = exams2[examIndex];

      // 3. Get the students array inside it.
      const students2 = exam2.students || [];

      // 4. Find out which student row this button belongs to.
      const deleteIndex = Number(btn.dataset.index);

      // 5. Remove that one student from the array.
      //    splice(position, howManyToRemove) removes 1 item at deleteIndex.
      students2.splice(deleteIndex, 1);

      // 6. Put the updated students array back into the exam object.
      exam2.students = students2;

      // 7. Put the updated exam object back into the exams array.
      exams2[examIndex] = exam2;

      // 8. Save the whole exams array back into localStorage as text.
      localStorage.setItem("exams", JSON.stringify(exams2));

      // 9. Redraw the table so the screen matches the new data.
      displayStudents();
    });
  });


  const editButtons = tableBody.querySelectorAll(".edit-btn");

  editButtons.forEach(function (btn) {

    btn.addEventListener("click", function () {

     
   
      const examsRaw3 = localStorage.getItem("exams");
      const exams3 = JSON.parse(examsRaw3) || [];

      // 2. Get our specific exam.
      const exam3 = exams3[examIndex];

      // 3. Get the students array inside it.
      const students3 = exam3.students || [];

      // 4. Find out which student row this Edit button belongs to.
      const editIndex = Number(btn.dataset.index);

      // 5. Get that one student's current data.
      const student = students3[editIndex];

      // 6. Put the student's current values into the form's input boxes,
      //    so the user can see and change them.
      document.getElementById("rollNumber").value  = student.rollNo;
      document.getElementById("studentName").value = student.studentName;
      document.getElementById("studentMark").value = student.marks;

      // 7. Remember which student we are editing by storing the index
      //    directly on the form. The submit handler checks this later.
      studentForm.dataset.editIndex = editIndex;

      // 8. Change the form's title and button text to show "Edit" mode.
      document.getElementById("studentFormTitle").textContent = "Edit Student";
      document.getElementById("studentSubmitBtn").textContent = "Update Student";

      // 9. Show the form on screen.
      studentFormContainer.style.display = "block";
    });
  });
}


// ============================================================
// STEP 4: Set up the Add Student form (open/close/submit)
// ============================================================

// Grab the buttons and form elements we need, by their HTML IDs.
const addStudentBtn        = document.getElementById("addStudentBtn");
const studentFormContainer = document.getElementById("studentFormContainer");
const closeStudentForm     = document.getElementById("closeStudentForm");
const studentForm          = document.getElementById("studentForm");


// --- When "Add Student" button is clicked, open a BLANK form ---
addStudentBtn.addEventListener("click", function () {

  // Make sure we are NOT in "edit mode" by removing any leftover
  // editIndex from a previous edit action.
  delete studentForm.dataset.editIndex;

  // Set the form's title and button back to "Add" wording.
  if (document.getElementById("studentFormTitle")) {
    document.getElementById("studentFormTitle").textContent = "Add Student";
  }
  if (document.getElementById("studentSubmitBtn")) {
    document.getElementById("studentSubmitBtn").textContent = "Add Student";
  }

  // Show the form.
  studentFormContainer.style.display = "block";
});


// --- When the form's close (X) button is clicked, hide and clear it ---
closeStudentForm.addEventListener("click", function () {
  studentFormContainer.style.display = "none";
  studentForm.reset();                       // clears all input boxes
  delete studentForm.dataset.editIndex;      // forget any edit-in-progress
});


// --- When the form is submitted, either ADD a new student or UPDATE one ---
studentForm.addEventListener("submit", function (e) {

  // Stop the page from refreshing (default form behavior).
  e.preventDefault();

  // Read the values the user typed into the form, and trim extra spaces.
  const rollNo      = document.getElementById("rollNumber").value.trim();
  const studentName = document.getElementById("studentName").value.trim();
  const marks       = document.getElementById("studentMark").value.trim();

  // Make sure none of the fields are empty before continuing.
  if (!rollNo || !studentName || marks === "") {
    alert("Please fill all student fields.");
    return;
  }

  // --- SAVE FLOW: localStorage -> exams -> exam -> students -> modify -> save ---

  // 1. Read all exams fresh from localStorage.
  const examsRaw = localStorage.getItem("exams");
  const exams = JSON.parse(examsRaw) || [];

  // 2. Get our specific exam using the saved index.
  const exam = exams[examIndex];

  // 3. Get the students array inside that exam (or start a new one).
  const students = exam.students || [];

  // 4. Check whether we are EDITING an existing student or ADDING a new one.
  //    studentForm.dataset.editIndex was set earlier by the Edit button click.
  if (studentForm.dataset.editIndex !== undefined) {

    // --- UPDATE existing student ---
    const editIndex = Number(studentForm.dataset.editIndex);

    // Replace that student's old data with the new values from the form.
    students[editIndex] = {
      rollNo: rollNo,
      studentName: studentName,
      marks: marks
    };

    alert("Student Updated Successfully.");

    // Forget that we were editing, now that it's done.
    delete studentForm.dataset.editIndex;

  } else {

    // --- ADD a brand-new student to the end of the array ---
    students.push({
      rollNo: rollNo,
      studentName: studentName,
      marks: marks
    });

    alert("Student Added Successfully.");
  }

  // 5. Put the updated students array back into the exam object.
  exam.students = students;

  // 6. Put the updated exam object back into the exams array,
  //    at the same position (examIndex) it came from.
  exams[examIndex] = exam;

  
  localStorage.setItem("exams", JSON.stringify(exams));

  // 8. Redraw the student table so it shows the new/updated data.
  displayStudents();

  // 9. Clear the form and hide it again.
  studentForm.reset();
  studentFormContainer.style.display = "none";
});


// ============================================================
// STEP 5: Back button — go back to the dashboard page
// ============================================================

const backBtn = document.getElementById("backBtn");
if (backBtn) {
  backBtn.addEventListener("click", function () {
    window.location.href = "index.html";
  });
}


// ============================================================
// STEP 6: Run these two functions immediately when the page loads,
// so the exam info and student table show up right away.
// ============================================================
renderExamInfo();
displayStudents();