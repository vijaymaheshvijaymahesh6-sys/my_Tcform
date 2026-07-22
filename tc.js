let students = JSON.parse(localStorage.getItem("students")) || [];

// LOGIN FUNCTION - Default Password is now "1234"
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    
    // మునుపు మార్చిన పాస్‌వర్డ్ లేకపోతే డిఫాల్ట్‌గా '1234' తీసుకుంటుంది
    const savedPass = localStorage.getItem("adminPassword") || "1234";

    if (user === "admin" && pass === savedPass) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("mainPage").style.display = "flex";
        showSection("dashboard");
    } else {
        alert("Invalid Username or Password!");
    }
}

function logout() {
    document.getElementById("mainPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

function showSection(sectionId) {
    const sections = document.querySelectorAll(".section");
    sections.forEach(sec => sec.style.display = "none");

    const target = document.getElementById(sectionId);
    if (target) {
        target.style.display = "block";
    }

    document.getElementById("certificate").innerHTML = "";

    if (sectionId === "dashboard") {
        updateDashboard();
    } else if (sectionId === "records") {
        displayRecords(students);
    } else if (["generate", "study", "conductSection"].includes(sectionId)) {
        populateDropdowns();
    }
}

function updateDashboard() {
    const studentCountEl = document.getElementById("studentCount");
    if (studentCountEl) studentCountEl.innerText = students.length;
}

function addStudent() {
    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const course = document.getElementById("course").value.trim();
    const dept = document.getElementById("department").value.trim();
    const admission = document.getElementById("admission").value;
    const leaving = document.getElementById("leaving").value;
    const reason = document.getElementById("reason").value.trim();
    const conduct = document.getElementById("conduct").value.trim() || "Good";

    if (!name || !roll || !course) {
        alert("Please enter Name, Roll Number, and Course.");
        return;
    }

    const exists = students.some(s => s.roll.toLowerCase() === roll.toLowerCase());
    if (exists) {
        alert("A student with this Roll Number already exists!");
        return;
    }

    const student = { name, roll, course, dept, admission, leaving, reason, conduct };
    students.push(student);
    localStorage.setItem("students", JSON.stringify(students));

    alert("Student added successfully!");
    clearForm();
    updateDashboard();
}

function clearForm() {
    document.getElementById("name").value = "";
    document.getElementById("roll").value = "";
    document.getElementById("course").value = "";
    document.getElementById("department").value = "";
    document.getElementById("admission").value = "";
    document.getElementById("leaving").value = "";
    document.getElementById("reason").value = "";
    document.getElementById("conduct").value = "";
}

function deleteStudent(rollNumber) {
    if (confirm("Are you sure you want to delete this record?")) {
        students = students.filter(s => s.roll !== rollNumber);
        localStorage.setItem("students", JSON.stringify(students));
        searchRecords();
        updateDashboard();
    }
}

function populateDropdowns() {
    const dropdownIds = ["tcSelect", "studySelect", "conductSelect"];
    
    dropdownIds.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            select.innerHTML = '<option value="">Select Student</option>';
            students.forEach(s => {
                const opt = document.createElement("option");
                opt.value = s.roll;
                opt.textContent = `${s.name} (${s.roll})`;
                select.appendChild(opt);
            });
        }
    });
}

function displayRecords(studentList) {
    const recordList = document.getElementById("recordList");
    if (!recordList) return;

    recordList.innerHTML = "";

    if (studentList.length === 0) {
        recordList.innerHTML = "<tr><td colspan='6'>No records found.</td></tr>";
        return;
    }

    studentList.forEach(s => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${s.name}</td>
            <td>${s.roll}</td>
            <td>${s.course}</td>
            <td>${s.dept || '-'}</td>
            <td>${s.admission || '-'}</td>
            <td><button onclick="deleteStudent('${s.roll}')" style="background:#d9534f; color:white; border:none; padding:5px 10px; cursor:pointer; border-radius:3px;">Delete</button></td>
        `;
        recordList.appendChild(tr);
    });
}

function searchRecords() {
    const query = document.getElementById("searchBox").value.toLowerCase();
    const filtered = students.filter(s => 
        s.name.toLowerCase().includes(query) || 
        s.roll.toLowerCase().includes(query) ||
        s.course.toLowerCase().includes(query)
    );
    displayRecords(filtered);
}

function getSelectedStudent(selectId) {
    const select = document.getElementById(selectId);
    if (!select || !select.value) {
        alert("Please select a student first.");
        return null;
    }
    return students.find(s => s.roll === select.value);
}

let currentCertificateHTML = "";

function renderPreview(title, content, isTC = false) {
    const previewContainer = document.getElementById("certificate");
    
    const noteHTML = isTC ? `
        <div style="margin-top: 15px; padding: 8px 12px; border: 1px dashed #1e5631; background-color: #fffde7; font-size: 11px; line-height: 1.4; color: #222; border-radius: 4px; position: relative; z-index: 2;">
            <strong>Note:</strong> This Transfer Certificate is an official legal document issued by the institution. Any erasure, alteration, or falsification in this document will render it null and void.
        </div>
    ` : '';

    const cardClass = isTC ? 'tc-card' : 'other-cert-card';
    const primaryColor = isTC ? '#1e5631' : '#0b4f8a';

    const watermarkHTML = isTC ? `
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 38px; font-weight: bold; color: rgba(30, 86, 49, 0.08); text-align: center; width: 100%; pointer-events: none; z-index: 1; text-transform: uppercase;">
            Aditya Polytechnic College
        </div>
    ` : '';

    currentCertificateHTML = `
        <div class="${cardClass}" style="position: relative; font-family: Arial, sans-serif; padding: 25px; border-radius: 8px; max-width: 680px; margin: 20px auto; text-align: left; box-shadow: 0 4px 10px rgba(0,0,0,0.15); overflow: hidden;">
            
            ${watermarkHTML}

            <div style="position: relative; z-index: 2;">
                <div style="display: flex; align-items: center; justify-content: center; gap: 15px; margin-bottom: 10px;">
                    <div style="width: 60px; height: 60px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid ${primaryColor}; font-weight: bold; color: #d9534f; font-size: 10px; text-align: center;">
                        ADITYA
                    </div>
                    <div>
                        <h2 style="margin: 0; color: ${primaryColor}; font-size: 22px;">Aditya Polytechnic College</h2>
                        <p style="margin: 2px 0 0 0; color: #333; font-size: 13px;">Surampalem</p>
                    </div>
                </div>

                <hr style="border: 0.5px solid ${primaryColor}; margin-bottom: 15px;">

                <h3 style="text-decoration: underline; text-align: center; margin-top: 10px; color: ${primaryColor}; text-transform: uppercase; font-size: 16px;">${title}</h3>
                
                <div style="line-height: 1.8; margin: 15px 0; font-size: 13px; color: #000;">
                    ${content}
                </div>

                ${noteHTML}

                <div style="margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 13px; font-weight: bold; color: ${primaryColor};">
                    <span>Date: ${new Date().toLocaleDateString()}</span>
                    <span>Principal Signature</span>
                </div>
            </div>
        </div>
    `;
    if (previewContainer) previewContainer.innerHTML = currentCertificateHTML;
}

function generateTC() {
    const student = getSelectedStudent("tcSelect");
    if (!student) return;

    const tcNum = "TC-" + Math.floor(1000 + Math.random() * 9000);

    const content = `
        <p style="margin: 3px 0;"><strong>TC Serial No :</strong> ${tcNum}</p>
        <p style="margin: 3px 0;"><strong>1. Name of the Student :</strong> ${student.name}</p>
        <p style="margin: 3px 0;"><strong>2. Roll Number / Admission No :</strong> ${student.roll}</p>
        <p style="margin: 3px 0;"><strong>3. Course & Department :</strong> ${student.course} (${student.dept || 'General'})</p>
        <p style="margin: 3px 0;"><strong>4. Father / Guardian Name :</strong> Mentioned in Records</p>
        <p style="margin: 3px 0;"><strong>5. Nationality & Religion :</strong> Indian</p>
        <p style="margin: 3px 0;"><strong>6. Date of Admission :</strong> ${student.admission || 'N/A'}</p>
        <p style="margin: 3px 0;"><strong>7. Class in which Studying :</strong> Final Year / Completed</p>
        <p style="margin: 3px 0;"><strong>8. Medium of Instruction :</strong> English</p>
        <p style="margin: 3px 0;"><strong>9. Date of Leaving College :</strong> ${student.leaving || 'N/A'}</p>
        <p style="margin: 3px 0;"><strong>10. Reason for Leaving :</strong> ${student.reason || 'Course Completed'}</p>
        <p style="margin: 3px 0;"><strong>11. Qualified for Promotion :</strong> Yes</p>
        <p style="margin: 3px 0;"><strong>12. Exam Appeared / Passed :</strong> Passed</p>
        <p style="margin: 3px 0;"><strong>13. Scholarship Received :</strong> As Per Eligibility</p>
        <p style="margin: 3px 0;"><strong>14. Medical Inspection Done :</strong> Yes</p>
        <p style="margin: 3px 0;"><strong>15. Identification Marks :</strong> As Per Records</p>
        <p style="margin: 3px 0;"><strong>16. Conduct & Character :</strong> ${student.conduct || 'Good'}</p>
        <p style="margin: 3px 0;"><strong>17. Attendance Percentage :</strong> Satisfactory</p>
        <p style="margin: 3px 0;"><strong>18. College Fee Dues Paid :</strong> Yes (Clear)</p>
        <p style="margin: 3px 0;"><strong>19. General Remarks :</strong> None</p>
        <p style="margin: 3px 0;"><strong>20. Date of Application for Certificate :</strong> ${new Date().toLocaleDateString()}</p>
    `;
    renderPreview("Transfer Certificate", content, true);
}

function generateStudy() {
    const student = getSelectedStudent("studySelect");
    if (!student) return;

    const content = `
        <p>This is to certify that <strong>${student.name}</strong>, Roll Number <strong>${student.roll}</strong>, is / was a bona fide student of this college in the <strong>${student.course}</strong> program.</p>
        <p>Period of Study: From <strong>${student.admission || 'N/A'}</strong> to <strong>${student.leaving || 'Present'}</strong>.</p>
    `;
    renderPreview("Study Certificate", content, false);
}

function generateConduct() {
    const student = getSelectedStudent("conductSelect");
    if (!student) return;

    const content = `
        <p>This is to certify that <strong>${student.name}</strong>, Roll Number <strong>${student.roll}</strong>, has completed their study in <strong>${student.course}</strong>.</p>
        <p>During their tenure at this institution, their conduct and character have been: <strong>${student.conduct || 'Good'}</strong>.</p>
    `;
    renderPreview("Conduct Certificate", content, false);
}

function printPDF() {
    if (!currentCertificateHTML) {
        alert("No certificate generated to print.");
        return;
    }

    const printWindow = window.open("", "_blank");
    printWindow.document.open();
    printWindow.document.write(`
        <html>
        <head>
            <title>Print Certificate</title>
            <style>
                * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
                }
                body { 
                    margin: 0; 
                    padding: 20px; 
                    font-family: Arial, sans-serif; 
                }
                .tc-card {
                    background-color: #eef8ce !important;
                    border: 2px solid #1e5631 !important;
                }
                .other-cert-card {
                    background-color: #ffffff !important;
                    border: 2px solid #0b4f8a !important;
                }
            </style>
        </head>
        <body>
            ${currentCertificateHTML}
            <script>
                window.onload = function() {
                    window.print();
                    window.close();
                };
            <\/script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Password Change Function
function changePassword() {
    const currentPass = document.getElementById("currentPass").value;
    const newPass = document.getElementById("newPass").value;
    const confirmPass = document.getElementById("confirmPass").value;

    const savedPass = localStorage.getItem("adminPassword") || "1234";

    if (currentPass !== savedPass) {
        alert("Incorrect current password!");
        return;
    }

    if (!newPass) {
        alert("Please enter a new password.");
        return;
    }

    if (newPass !== confirmPass) {
        alert("New password and confirm password do not match!");
        return;
    }

    localStorage.setItem("adminPassword", newPass);
    alert("Password updated successfully!");

    document.getElementById("currentPass").value = "";
    document.getElementById("newPass").value = "";
    document.getElementById("confirmPass").value = "";
}