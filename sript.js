/* =========================================
   STUDENT MANAGEMENT SYSTEM
   COMPLETE JAVASCRIPT
   EMPTY DATABASE - NO DEMO RECORDS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. SELECT ELEMENTS
    // =====================================

    const navLinks = document.querySelectorAll(".nav-link");
    const searchInput = document.getElementById("studentSearch");
    const studentForm = document.getElementById("studentForm");
    const studentTableBody = document.getElementById("studentTableBody");
    const editProfileBtn = document.getElementById("editProfileBtn");
    const notificationBtn = document.querySelector(".notification-btn");
    const logoutBtn = document.querySelector(".logout-link");

    // Profile modal elements
    const profileModal = document.getElementById("profileModal");
    const profileForm = document.getElementById("profileForm");
    const closeProfileModal = document.getElementById("closeProfileModal");
    const cancelProfileEdit = document.getElementById("cancelProfileEdit");

    // =====================================
    // 2. LOCAL STORAGE
    // =====================================

    function loadData(key, defaultValue) {
        try {
            const savedData = localStorage.getItem(key);
            return savedData ? JSON.parse(savedData) : defaultValue;
        } catch (error) {
            console.error("Data loading error:", error);
            return defaultValue;
        }
    }

    let students = loadData("studentHubStudents_v1", []);
    let grades = loadData("studentHubGrades_v1", []);
    let attendance = loadData("studentHubAttendance_v1", []);
    let events = loadData("studentHubEvents_v1", []);
    let profile = loadData("studentHubProfile_v1", null);

    function saveData() {
        try {
            localStorage.setItem("studentHubStudents_v1", JSON.stringify(students));
            localStorage.setItem("studentHubGrades_v1", JSON.stringify(grades));
            localStorage.setItem("studentHubAttendance_v1", JSON.stringify(attendance));
            localStorage.setItem("studentHubEvents_v1", JSON.stringify(events));
            localStorage.setItem("studentHubProfile_v1", JSON.stringify(profile));

            return true;
        } catch (error) {
            console.error("Storage error:", error);
            alert("Could not save data. Please check browser storage.");
            return false;
        }
    }

    // =====================================
    // 3. MODAL SYSTEM
    // =====================================

    function openProfileModal() {
        if (!profileModal) return;

        profileModal.hidden = false;
        document.body.style.overflow = "hidden";
    }

    function closeProfile() {
        if (!profileModal) return;

        profileModal.hidden = true;
        document.body.style.overflow = "";
    }

    if (closeProfileModal) {
        closeProfileModal.addEventListener("click", closeProfile);
    }

    if (cancelProfileEdit) {
        cancelProfileEdit.addEventListener("click", closeProfile);
    }

    if (profileModal) {
        profileModal.addEventListener("click", function (event) {
            if (event.target === profileModal) {
                closeProfile();
            }
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeProfile();
        }
    });

    // =====================================
    // 4. GENERAL MODAL FOR NOTIFICATIONS
    // =====================================

    function openMessageModal(title, message) {
        const oldModal = document.querySelector(".custom-modal");
        if (oldModal) oldModal.remove();

        const modal = document.createElement("div");
        modal.className = "custom-modal";

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2></h2>
                    <button type="button" class="modal-close">&times;</button>
                </div>
                <div class="modal-body"></div>
            </div>
        `;

        modal.querySelector("h2").textContent = title;
        modal.querySelector(".modal-body").textContent = message;

        document.body.appendChild(modal);

        modal.querySelector(".modal-close").addEventListener("click", function () {
            modal.remove();
        });

        modal.addEventListener("click", function (event) {
            if (event.target === modal) modal.remove();
        });
    }

    // =====================================
    // 5. DATE FORMAT
    // =====================================

    function formatDate(dateValue) {
        if (!dateValue) return "Not provided";

        const date = new Date(dateValue + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "Not provided";

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric"
        });
    }

    // =====================================
    // 6. NAVIGATION
    // =====================================

    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.forEach(item => item.classList.remove("active"));
            this.classList.add("active");
        });
    });

    // =====================================
    // 7. STUDENT ENROLLMENT
    // =====================================

    function renderStudents(studentArray = students) {
        if (!studentTableBody) return;

        studentTableBody.innerHTML = "";

        const enrollmentCount = document.getElementById("enrollmentCount");

        if (enrollmentCount) {
            enrollmentCount.textContent =
                students.length + (students.length === 1 ? " Student" : " Students");
        }

        if (studentArray.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = students.length === 0
                ? "No students registered yet."
                : "No matching students found.";

            cell.style.textAlign = "center";
            cell.style.padding = "30px";

            row.appendChild(cell);
            studentTableBody.appendChild(row);
            return;
        }

        studentArray.forEach(function (student) {
            const row = document.createElement("tr");

            const studentCell = document.createElement("td");
            const studentInfo = document.createElement("div");
            studentInfo.className = "student-cell";

            const avatar = document.createElement("div");
            avatar.className = "table-avatar cyan";
            avatar.textContent = student.name.trim().substring(0, 2).toUpperCase();

            const name = document.createElement("span");
            name.textContent = student.name;

            studentInfo.append(avatar, name);
            studentCell.appendChild(studentInfo);

            const idCell = document.createElement("td");
            idCell.textContent = "#" + student.id;

            const courseCell = document.createElement("td");
            courseCell.textContent = student.course;

            const dateCell = document.createElement("td");
            dateCell.textContent = formatDate(student.date);

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = "status active-status";
            status.textContent = "Active";
            statusCell.appendChild(status);

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function () {
                deleteStudent(student.id);
            });

            actionCell.appendChild(deleteButton);

            row.append(
                studentCell,
                idCell,
                courseCell,
                dateCell,
                statusCell,
                actionCell
            );

            studentTableBody.appendChild(row);
        });
    }

    // ADD STUDENT - FIXED VERSION

    if (!studentForm) {
        console.error("ERROR: studentForm was not found!");
    } else {
        console.log("Student form connected successfully!");

        studentForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("studentName")?.value.trim();
            const id = document.getElementById("studentId")?.value.trim();
            const email = document.getElementById("studentEmail")?.value.trim();
            const department = document.getElementById("studentDepartment")?.value.trim();
            const course = document.getElementById("studentCourse")?.value.trim();
            const date = document.getElementById("enrollmentDate")?.value;

            // Check all fields
            if (!name || !id || !email || !department || !course || !date) {
                alert("Please fill in all fields.");
                return;
            }

            // Check duplicate ID
            const alreadyExists = students.some(function (student) {
                return String(student.id).toLowerCase() === id.toLowerCase();
            });

            if (alreadyExists) {
                alert("This Student ID already exists!");
                return;
            }

            // Create new student
            const newStudent = {
                name: name,
                id: id,
                email: email,
                department: department,
                course: course,
                date: date
            };

            students.push(newStudent);

            // Save data
            if (!saveData()) {
                students.pop();
                return;
            }

            // Update website
            renderStudents();
            updateDashboard();
            renderEnrollmentChart();

            // Clear form
            studentForm.reset();

            alert("Student successfully registered!");

            console.log("New student added:", newStudent);
        });
    }

    // =====================================
    // 8. DELETE STUDENT
    // =====================================

    function deleteStudent(studentID) {
        if (!confirm("Are you sure you want to delete this student?")) return;

        students = students.filter(student => student.id !== studentID);

        if (!saveData()) return;

        renderStudents();
        updateDashboard();
        renderEnrollmentChart();
    }

    // =====================================
    // 9. SEARCH
    // =====================================

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const searchValue = this.value.toLowerCase().trim();

            const filteredStudents = students.filter(function (student) {
                return (
                    student.name.toLowerCase().includes(searchValue) ||
                    student.id.toLowerCase().includes(searchValue) ||
                    student.email.toLowerCase().includes(searchValue) ||
                    student.department.toLowerCase().includes(searchValue) ||
                    student.course.toLowerCase().includes(searchValue)
                );
            });

            renderStudents(filteredStudents);
        });
    }

    // =====================================
    // 10. DASHBOARD STATISTICS
    // =====================================

    function updateDashboard() {
        const totalStudents = document.getElementById("totalStudents");
        const totalCourses = document.getElementById("totalCourses");
        const attendanceRate = document.getElementById("attendanceRate");
        const averageGPA = document.getElementById("averageGPA");

        if (totalStudents) {
            totalStudents.textContent = students.length;
        }

        if (totalCourses) {
            const uniqueCourses = new Set(students.map(student => student.course));
            totalCourses.textContent = uniqueCourses.size;
        }

        if (attendanceRate) {
            const present = attendance.filter(item => item.status === "Present").length;
            const total = attendance.length;

            attendanceRate.textContent =
                (total === 0 ? 0 : present / total * 100).toFixed(1) + "%";
        }

        if (averageGPA) {
            if (grades.length === 0) {
                averageGPA.textContent = "0.00";
            } else {
                const totalScore = grades.reduce((sum, item) => {
                    return sum + Number(item.score || 0);
                }, 0);

                averageGPA.textContent = (totalScore / grades.length).toFixed(2);
            }
        }
    }

    // =====================================
    // 11. ENROLLMENT CHART
    // =====================================

    function renderEnrollmentChart() {
        const chart = document.getElementById("enrollmentChart");
        if (!chart) return;

        chart.innerHTML = "";

        if (students.length === 0) {
            const message = document.createElement("p");
            message.className = "empty-message";
            message.textContent = "No enrollment data available yet.";
            chart.appendChild(message);
            return;
        }

        const months = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        const monthlyCounts = Array(12).fill(0);

        students.forEach(function (student) {
            const date = new Date(student.date + "T00:00:00");

            if (!Number.isNaN(date.getTime())) {
                monthlyCounts[date.getMonth()]++;
            }
        });

        const maximum = Math.max(...monthlyCounts, 1);

        monthlyCounts.forEach(function (count, index) {
            const bar = document.createElement("div");
            bar.className = "chart-bar";
            bar.style.height = (count / maximum * 100) + "%";
            bar.title = months[index] + ": " + count + " students";

            const label = document.createElement("span");
            label.textContent = months[index];

            bar.appendChild(label);
            chart.appendChild(bar);
        });
    }

    // =====================================
    // 12. ATTENDANCE
    // =====================================

    function renderAttendance() {
        const overview = document.getElementById("attendanceOverview");
        const presentElement = document.getElementById("presentDays");
        const absentElement = document.getElementById("absentDays");
        const progress = document.getElementById("attendanceProgress");

        const present = attendance.filter(item => item.status === "Present").length;
        const absent = attendance.filter(item => item.status === "Absent").length;
        const total = present + absent;

        const percentage = total === 0 ? 0 : present / total * 100;

        if (overview) overview.textContent = percentage.toFixed(1) + "%";
        if (presentElement) presentElement.textContent = "Present: " + present + " Days";
        if (absentElement) absentElement.textContent = "Absent: " + absent + " Days";
        if (progress) progress.style.width = percentage + "%";

        updateDashboard();
    }

    // =====================================
    // 13. GRADES
    // =====================================

    function renderGrades() {
        const gradeList = document.getElementById("gradeList");
        const gradeCount = document.getElementById("gradeCount");

        if (!gradeList) return;

        gradeList.innerHTML = "";

        if (gradeCount) {
            gradeCount.textContent =
                grades.length + (grades.length === 1 ? " Result" : " Results");
        }

        if (grades.length === 0) {
            const message = document.createElement("p");
            message.className = "empty-message";
            message.textContent = "No academic results available yet.";
            gradeList.appendChild(message);
            return;
        }

        grades.forEach(function (grade) {
            const item = document.createElement("div");
            item.className = "grade-item";

            const subject = document.createElement("span");
            subject.textContent = grade.subject;

            const gradeValue = document.createElement("strong");
            gradeValue.textContent = grade.grade;

            const score = document.createElement("span");
            score.textContent = grade.score + "%";

            item.append(subject, gradeValue, score);
            gradeList.appendChild(item);
        });
    }

    // =====================================
    // 14. EVENTS
    // =====================================

    function renderEvents() {
        const eventsContainer = document.getElementById("eventsContainer");
        if (!eventsContainer) return;

        eventsContainer.innerHTML = "";

        if (events.length === 0) {
            const message = document.createElement("p");
            message.className = "empty-message";
            message.textContent = "No upcoming events available.";
            eventsContainer.appendChild(message);
            return;
        }

        events.forEach(function (event) {
            const item = document.createElement("div");
            item.className = "event-item";

            const title = document.createElement("h4");
            title.textContent = event.title;

            const date = document.createElement("p");
            date.textContent = formatDate(event.date);

            item.append(title, date);
            eventsContainer.appendChild(item);
        });
    }

    // =====================================
    // 15. PROFILE DISPLAY
    // =====================================

    function renderProfile() {
        const fields = {
            profileName: profile?.name || "",
            profileId: profile?.id || "",
            profileDepartment: profile?.department || "",
            profileEmail: profile?.email || "",
            profileSemester: profile?.semester || "",
            profileSession: profile?.session || ""
        };

        Object.entries(fields).forEach(function ([id, value]) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value || "—";
            }
        });

        const topbarName = document.querySelector(".user-info h4");

        if (topbarName) {
            topbarName.textContent = profile?.name || "New User";
        }

        const welcomeHeading = document.querySelector(".welcome-section h2");

        if (welcomeHeading) {
            welcomeHeading.textContent = profile?.name
                ? "Welcome, " + profile.name + "!"
                : "Welcome to StudentHub!";
        }

        const avatar = document.querySelector(".user-avatar");

        if (avatar) {
            avatar.textContent = profile?.name
                ? profile.name.trim().split(/\s+/)
                    .map(word => word.charAt(0))
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()
                : "?";
        }
    }

    // =====================================
    // 16. EDIT PROFILE
    // =====================================

    if (editProfileBtn && profileModal) {

        editProfileBtn.addEventListener("click", function () {

            // Load existing information into the form

            document.getElementById("editName").value =
                profile?.name || "";

            document.getElementById("editID").value =
                profile?.id || "";

            document.getElementById("editDepartment").value =
                profile?.department || "";

            document.getElementById("editEmail").value =
                profile?.email || "";

            document.getElementById("editSemester").value =
                profile?.semester || "";

            document.getElementById("editSession").value =
                profile?.session || "";

            openProfileModal();

        });
    }

    // SAVE PROFILE

    if (profileForm) {

        profileForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = document.getElementById("editName").value.trim();
            const id = document.getElementById("editID").value.trim();
            const department = document.getElementById("editDepartment").value.trim();
            const email = document.getElementById("editEmail").value.trim();
            const semester = document.getElementById("editSemester").value.trim();
            const session = document.getElementById("editSession").value.trim();

            if (!name) {
                alert("Please enter your name.");
                return;
            }

            if (email && !document.getElementById("editEmail").checkValidity()) {
                alert("Please enter a valid email address.");
                return;
            }

            profile = {
                name: name,
                id: id,
                department: department,
                email: email,
                semester: semester,
                session: session
            };

            if (!saveData()) return;

            renderProfile();
            closeProfile();

            alert("Profile saved successfully!");

        });
    }

    // =====================================
    // 17. NOTIFICATIONS
    // =====================================

    if (notificationBtn) {
        notificationBtn.addEventListener("click", function () {
            openMessageModal(
                "Notifications",
                "You have no new notifications."
            );
        });
    }

    // =====================================
    // 18. LOGOUT
    // =====================================

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (event) {
            event.preventDefault();
            alert("You are using the StudentHub local system.");
        });
    }

    // =====================================
    // 19. INITIAL RENDER
    // =====================================

    renderStudents();
    updateDashboard();
    renderEnrollmentChart();
    renderAttendance();
    renderGrades();
    renderEvents();
    renderProfile();

    console.log("Student Management System Loaded Successfully!");

});