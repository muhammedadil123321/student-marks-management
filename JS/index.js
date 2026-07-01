let exams = JSON.parse(localStorage.getItem("exams")) || [];
let totalstudents = 0;

exams.forEach((exam) => {
  totalstudents = totalstudents + exam.students.length;
});


let failedMarks = exams.map((exam)=> {

    return exam.students
        .filter((student)=> {
            return Number(student.marks) < Number(exam.passMark);
        })
        .map((student)=> {
            
            return student.marks;
            
        });
        
     
});

let totalFailed = 0;

failedMarks.forEach(function(marks) {
    totalFailed += marks.length;
});

console.log(totalFailed);

let passedMarks =exams.map((exam)=>{
    return exam.students
    .filter((student)=>{
        return Number(student.marks)>Number(exam.passMark)
    })
    .map(student=>{
       return student.marks
    })
})
let totalpassed=0;
passedMarks.forEach(mark=>{
    totalpassed += mark.length
})


console.log(totalpassed)
document.getElementById("totalstudent").textContent = totalstudents;
document.getElementById("failedstudents").textContent=totalFailed;
document.getElementById("passedstudents").textContent=totalpassed
