const SERVER = "http://127.0.0.1:5000";

let courses = [];

let students = [];

function showScreen(id) {

    document.querySelectorAll('.screen').forEach(screen => {

        screen.classList.remove('active');
    });

    document.getElementById(id).classList.add('active');
}

async function goFacultyPanel() {

    try {

        const id =
            document.getElementById('faculty-id').value.trim();

        const pass =
            document.getElementById('faculty-pass').value.trim();

        if (!id || !pass) {

            alert("Enter Credentials");

            return;
        }

        const response = await fetch(
            `${SERVER}/faculty.json`
        );

        const facultyList = await response.json();

        const faculty = facultyList.find(f => {

            return f.id === id &&
                   f.password === pass;
        });

        if (!faculty) {

            alert("Invalid Credentials");

            return;
        }

        alert(`Welcome ${faculty.name}`);

        showScreen('facultyPanel');

        renderCourseTable();
    }

    catch(error) {

        console.log(error);

        alert("Server Error");
    }
}

async function addCourse() {

    const id =
        document.getElementById('course-id').value.trim();

    const name =
        document.getElementById('course-name').value.trim();

    const cap =
        parseInt(
            document.getElementById('course-cap').value
        );

    if (!id || !name || !cap) {

        alert("Fill all fields");

        return;
    }

    const exists =
        courses.find(c => c.id === id);

    if (exists) {

        alert("Course already exists");

        return;
    }

    courses.push({

        numId: parseInt(id),

        id,

        name,

        cap
    });

    try {

        await fetch(`${SERVER}/save_courses`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(courses)
        });

        renderCourseTable();

        document.getElementById('course-id').value = "";

        document.getElementById('course-name').value = "";

        document.getElementById('course-cap').value = "";

        alert("Course Added");
    }

    catch(error) {

        console.log(error);

        alert("Error Saving Course");
    }
}

async function renderCourseTable() {

    try {

        const response =
            await fetch(`${SERVER}/get_courses`);

        courses = await response.json();

        const tbody =
            document.getElementById('course-tbody');

        tbody.innerHTML = "";

        courses.forEach(course => {

            tbody.innerHTML += `

            <tr>

                <td>${course.id}</td>

                <td>${course.name}</td>

                <td>${course.cap}</td>

                <td>

                    <button onclick="deleteCourse('${course.id}')">

                        Delete

                    </button>

                </td>

            </tr>
            `;
        });
    }

    catch(error) {

        console.log(error);

        alert("Error Loading Courses");
    }
}

async function deleteCourse(id) {

    courses = courses.filter(c => c.id !== id);

    try {

        await fetch(`${SERVER}/save_courses`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(courses)
        });

        renderCourseTable();
    }

    catch(error) {

        console.log(error);

        alert("Delete Failed");
    }
}

async function goStudentPanel() {

    const id =
        document.getElementById('student-id').value.trim();

    const name =
        document.getElementById('student-name').value.trim();

    if (!id || !name) {

        alert("Enter Student Details");

        return;
    }

    await renderCourseTable();

    if (courses.length === 0) {

        alert("No Courses Available");

        return;
    }

    window.currentStudent = {

        id,

        name
    };

    loadDropdowns();

    showScreen('studentPanel');
}

function loadDropdowns() {

    ['pref1', 'pref2', 'pref3'].forEach(selectId => {

        const sel =
            document.getElementById(selectId);

        sel.innerHTML =
            '<option value="">Select Course</option>';

        courses.forEach(c => {

            sel.innerHTML += `

            <option value="${c.id}">

                ${c.name}

            </option>
            `;
        });
    });
}

async function submitStudent() {

    const prefs = [

        document.getElementById('pref1').value,

        document.getElementById('pref2').value,

        document.getElementById('pref3').value

    ].filter(Boolean);

    if (prefs.length === 0) {

        alert("Select Preferences");

        return;
    }

    const prefNums = prefs.map(id => {

        return courses.find(c => c.id === id).numId;
    });

    students.push({

        numId: students.length + 1,

        name: currentStudent.name,

        prefs: prefNums
    });

    try {

        const res = await fetch(`${SERVER}/run`, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({

                courses,

                students
            })
        });

        const result = await res.json();

        loadResult(result);

        showScreen('resultPanel');
    }

    catch(error) {

        console.log(error);

        alert("Backend Error");
    }
}

function loadResult(data) {

    const body =
        document.getElementById('result-body');

    body.innerHTML = "";

    if (!data.assigned || data.assigned.length === 0) {

        body.innerHTML =
            "<h3>No Allocation Found</h3>";

        return;
    }

    data.assigned.forEach(a => {

        body.innerHTML += `

        <div class="result-card">

            <h3>${a.student}</h3>

            <p>
                Allocated Course:
                <strong>${a.course}</strong>
            </p>

        </div>
        `;
    });
}

function logout() {

    showScreen('roleSelect');
}