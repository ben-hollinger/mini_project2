class Course {
    constructor(obj) {
        // assign all course fields from the JSON object
        this.id = obj.id;
        this.title = obj.title;
        this.department = obj.department;
        this.level = obj.level;
        this.credits = obj.credits;
        this.instructor = obj.instructor;
        this.semester = obj.semester; // "Fall 2026"
        this.detail = obj.detail;
    }

    isValid() {
        // ensure all required fields exist before using the course
        return (
            this.id != null &&
            this.title != null &&
            this.department != null &&
            this.level != null &&
            this.credits != null &&
            this.instructor != null &&
            this.semester != null &&
            this.detail != null
        );
    }

    getShortHTML() {
        // short HTML used in the course list (left panel)
        return `<div class="course-item" data-id="${this.id}">${this.id}</div>`;
    }

    getFullHTML() {
        // full HTML used for the details panel (right side)
        return `
            <div class="details-title">${this.id}</div>
            <div class="detail-row"><b>Title:</b> ${this.title}</div>
            <div class="detail-row"><b>Department:</b> ${this.department}</div>
            <div class="detail-row"><b>Level:</b> ${this.level}</div>
            <div class="detail-row"><b>Credits:</b> ${this.credits}</div>
            <div class="detail-row"><b>Instructor:</b> ${this.instructor}</div>
            <div class="detail-row"><b>Semester:</b> ${this.semester}</div>
            <div class="detail-desc">${this.detail}</div>
        `;
    }
}

let allCourses = [];
let filteredCourses = [];
let selectedCourseId = null;

// get all required DOM elements
const fileInput = document.getElementById("fileInput");
const fileNameSpan = document.getElementById("fileName");
const errorBox = document.getElementById("errorBox");

const deptFilter = document.getElementById("deptFilter");
const levelFilter = document.getElementById("levelFilter");
const creditsFilter = document.getElementById("creditsFilter");
const instructorFilter = document.getElementById("instructorFilter");
const sortSelect = document.getElementById("sortSelect");

const courseListDiv = document.getElementById("courseList");
const courseDetailsDiv = document.getElementById("courseDetails");

// event listener for uploading JSON
fileInput.addEventListener("change", handleFileUpload);

// events for all filters
[deptFilter, levelFilter, creditsFilter, instructorFilter].forEach(sel => {
    // update results every time the user changes a filter
    sel.addEventListener("change", applyFiltersAndSort);
});

// event for sorting
sortSelect.addEventListener("change", applyFiltersAndSort);

function handleFileUpload(e) {
    clearError();
    const file = e.target.files[0];
    fileNameSpan.textContent = file ? file.name : "";

    if (!file) {
        // no file chosen
        showError("No file selected.");
        return;
    }

    const reader = new FileReader();

    // when file finishes loading
    reader.onload = () => {
        try {
            // try to parse uploaded JSON
            const raw = JSON.parse(reader.result);

            if (!Array.isArray(raw)) {
                // reject anything that isn't an array
                showError("Invalid JSON file format.");
                return;
            }

            // convert raw objects into Course instances
            const tempCourses = raw.map(obj => new Course(obj));

            // keep only valid courses
            const validCourses = tempCourses.filter(c => c.isValid());

            if (validCourses.length === 0) {
                // no usable courses in file
                showError("No valid course entries found.");
                return;
            }

            // store courses in memory
            allCourses = validCourses;
            selectedCourseId = null;

            // enable filters and sorting now that data exists
            enableControls();

            // build unique dropdown choices
            populateDropdowns();

            // show all courses initially
            applyFiltersAndSort();

            // reset details panel
            courseDetailsDiv.classList.remove("details-empty");
            courseDetailsDiv.innerHTML = "Click a course on the left to view details.";

        } catch (err) {
            // JSON.parse failed
            showError("Invalid JSON file format.");
        }
    };

    // handle file read error
    reader.onerror = () => {
        showError("Error reading file.");
    };

    // read file contents as text
    reader.readAsText(file);
}

function enableControls() {
    // allow user to interact with filters/sorting once data is loaded
    deptFilter.disabled = false;
    levelFilter.disabled = false;
    creditsFilter.disabled = false;
    instructorFilter.disabled = false;
    sortSelect.disabled = false;
}

function populateDropdowns() {
    // sets used to collect unique filter values
    const deptSet = new Set();
    const levelSet = new Set();
    const creditsSet = new Set();
    const instructorSet = new Set();

    // gather values from all courses
    allCourses.forEach(c => {
        deptSet.add(c.department);
        levelSet.add(String(c.level));
        creditsSet.add(String(c.credits));
        instructorSet.add(c.instructor);
    });

    // fill each dropdown
    fillSelect(deptFilter, deptSet);
    fillSelect(levelFilter, levelSet);
    fillSelect(creditsFilter, creditsSet);
    fillSelect(instructorFilter, instructorSet);
}

function fillSelect(selectEl, valuesSet) {
    // reset the dropdown
    selectEl.innerHTML = "";

    // add default "All" option
    const allOpt = document.createElement("option");
    allOpt.value = "All";
    allOpt.textContent = "All";
    selectEl.appendChild(allOpt);

    // add each unique value
    Array.from(valuesSet).sort().forEach(val => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        selectEl.appendChild(opt);
    });

    selectEl.value = "All";
}

function applyFiltersAndSort() {
    // get current filter selections
    const deptVal = deptFilter.value;
    const levelVal = levelFilter.value;
    const creditsVal = creditsFilter.value;
    const instructorVal = instructorFilter.value;

    // apply all active filters using filter()
    filteredCourses = allCourses
        .filter(c => deptVal === "All" || c.department === deptVal)
        .filter(c => levelVal === "All" || String(c.level) === levelVal)
        .filter(c => creditsVal === "All" || String(c.credits) === creditsVal)
        .filter(c => instructorVal === "All" || c.instructor === instructorVal);

    // then apply the currently selected sort
    applySort();

    // finally update the list display
    renderCourseList();
}

function applySort() {
    const sortVal = sortSelect.value;

    // id ascending
    if (sortVal === "id-asc") {
        filteredCourses.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    }
    // id descending
    else if (sortVal === "id-desc") {
        filteredCourses.sort((a, b) => String(b.id).localeCompare(String(a.id)));
    }
    // title A–Z
    else if (sortVal === "title-asc") {
        filteredCourses.sort((a, b) => a.title.localeCompare(b.title));
    }
    // title Z–A
    else if (sortVal === "title-desc") {
        filteredCourses.sort((a, b) => b.title.localeCompare(a.title));
    }
    // semester earliest → latest
    else if (sortVal === "sem-asc") {
        filteredCourses.sort((a, b) => parseSemester(a.semester) - parseSemester(b.semester));
    }
    // semester latest → earliest
    else if (sortVal === "sem-desc") {
        filteredCourses.sort((a, b) => parseSemester(b.semester) - parseSemester(a.semester));
    }
}

function parseSemester(str) {
    // assign a numeric ordering to seasons
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };

    // split "Fall 2026" etc.
    const parts = str.split(" ");
    const season = parts[0];
    const year = parseInt(parts[1], 10);

    // map year + season into a sortable number
    return year * 10 + (order[season] || 0);
}

function renderCourseList() {
    // clear previous list
    courseListDiv.innerHTML = "";

    // handle "no matches"
    if (filteredCourses.length === 0) {
        courseListDiv.innerHTML = `<div class="course-item">No matching courses.</div>`;
        courseDetailsDiv.innerHTML = "No course selected.";
        return;
    }

    // render each course item
    filteredCourses.forEach(c => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = c.getShortHTML();
        const item = wrapper.firstElementChild;

        // visually mark the selected course
        if (c.id === selectedCourseId) {
            item.classList.add("selected");
        }

        // clicking an item loads the details
        item.addEventListener("click", () => {
            selectedCourseId = c.id;
            renderCourseList();
            renderCourseDetails(c);
        });

        courseListDiv.appendChild(item);
    });
}

function renderCourseDetails(course) {
    // update the details panel with the course's full info
    courseDetailsDiv.classList.remove("details-empty");
    courseDetailsDiv.innerHTML = course.getFullHTML();
}

function showError(msg) {
    // show an error message in the red box
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
}

function clearError() {
    // hide error box
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
}
