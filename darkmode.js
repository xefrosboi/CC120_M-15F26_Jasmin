// Fallback project data in case index/projects is opened via file:// without a local HTTP server
const FALLBACK_PROJECTS = [
  {
    id: 1,
    title: "Corner 2 Corner Blanket",
    craft: "Crochet",
    yarn: "ILTY Teal, Brown, Gold, Orange",
    completed: 100,
    total: 100,
    unit: "percent",
    statusText: "Complete!",
    notes: "Cat blanket for Dollie."
  },
  {
    id: 2,
    title: "Ripple Blanket",
    craft: "Crochet",
    yarn: "Red Heart Red, Black, Heather, White",
    completed: 10,
    total: 66,
    unit: "rows",
    statusText: "In progress (10 rows / 66 rows completed)",
    notes: "Currently shelved, Comic-Con project is higher priority. Focus for Christmas after con."
  },
  {
    id: 3,
    title: "Project: Hail Mary Fox Cardigan",
    craft: "Knit",
    yarn: "Baby Bee Bulky in Vanilla Bean, Pumpkin, Grey, Black, White, Red",
    completed: 1,
    total: 5,
    unit: "panels",
    statusText: "In progress (1 panel / 5 panels)",
    notes: "Highest priority! 60 days until Comic-Con! Rebought yarn."
  }
];

let allProjects = [];

document.addEventListener("DOMContentLoaded", function () {
  // 1. Dark Mode Toggle with Accessibility (aria-pressed) & Persistence
  const toggleButton = document.getElementById("themeToggleButton");
  const savedTheme = localStorage.getItem("craftingArchiveTheme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (toggleButton) {
      toggleButton.textContent = "Light Mode";
      toggleButton.setAttribute("aria-pressed", "true");
    }
  }

  if (toggleButton) {
    toggleButton.addEventListener("click", function () {
      const isDark = document.body.classList.toggle("dark-mode");
      toggleButton.textContent = isDark ? "Light Mode" : "Dark Mode";
      toggleButton.setAttribute("aria-pressed", isDark ? "true" : "false");
      localStorage.setItem("craftingArchiveTheme", isDark ? "dark" : "light");
    });
  }

  // 2. Home Page: Interactive SVG Goal Ring & Style/Content Modifier
  const boostGoalBtn = document.getElementById("boostGoalBtn");
  const resetGoalBtn = document.getElementById("resetGoalBtn");
  const goalRing = document.getElementById("goalRingProgress");
  const goalPercentText = document.getElementById("goalPercentText");
  const goalStatusMsg = document.getElementById("goalStatusMsg");

  if (boostGoalBtn && goalRing) {
    let currentPanels = 1;
    const totalPanels = 5;
    const circumference = 2 * Math.PI * 52;

    function updateSvgRing(panels) {
      const pct = Math.round((panels / totalPanels) * 100);
      const offset = circumference - (pct / 100) * circumference;
      goalRing.style.strokeDashoffset = offset;
      goalRing.style.stroke = pct === 100 ? "#fa973a" : "#608a18";
      goalPercentText.textContent = pct + "%";
      goalStatusMsg.textContent =
        pct === 100
          ? "Fox Cardigan panels complete! Ready for Comic-Con!"
          : `Fox Cardigan Progress: ${panels} of ${totalPanels} panels finished.`;
    }

    boostGoalBtn.addEventListener("click", function () {
      if (currentPanels < totalPanels) {
        currentPanels++;
        updateSvgRing(currentPanels);
      }
    });

    resetGoalBtn.addEventListener("click", function () {
      currentPanels = 1;
      updateSvgRing(currentPanels);
    });
  }

  // 3. Projects Page: AJAX (fetch JSON), DOM Rendering, Filtering & Form with RegEx
  const projectListContainer = document.getElementById("projectListContainer");
  if (projectListContainer) {
    loadProjects();
    setupProjectFilters();
    setupAddProjectForm();
  }

  // 4. Patterns Page: Filter Cards & Add New Video/Pattern Link with RegEx
  const patternGrid = document.getElementById("patternGrid");
  if (patternGrid) {
    setupPatternPage();
  }

  const contactForm = document.getElementById("contactForm");
  const senderName = document.getElementById("senderName");
  const senderEmail = document.getElementById("senderEmail");
  const senderMsg = document.getElementById("senderMsg");
  const contactFeedback = document.getElementById("contactFeedback");

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameVal = senderName.value.trim();
      var emailVal = senderEmail.value.trim();
      var msgVal = senderMsg.value.trim();

      // Simple regular expressions
      var namePattern = /^[A-Za-z -]{2,}$/;
      var emailPattern = /^[^@]+@[^@]+\.[a-z]{2,}$/i;

      if (!namePattern.test(nameVal)) {
        contactFeedback.style.color = "red";
        contactFeedback.textContent = "Please enter a valid name (at least 2 letters).";
        return;
      }

      if (!emailPattern.test(emailVal)) {
        contactFeedback.style.color = "red";
        contactFeedback.textContent = "Please enter a valid email address.";
        return;
      }

      if (msgVal === "") {
        contactFeedback.style.color = "red";
        contactFeedback.textContent = "Please write a message before sending.";
        return;
      }

      // If all checks pass:
      contactFeedback.style.color = "green";
      contactFeedback.textContent = "Thanks, " + nameVal + "! Your crafting note has been sent.";
      contactForm.reset();
    });
  }
});

// Patterns Page Logic
function setupPatternPage() {
  const filterBtns = document.querySelectorAll("[data-pattern-filter]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      filterBtns.forEach((b) => b.classList.remove("active-filter"));
      btn.classList.add("active-filter");

      const chosen = btn.getAttribute("data-pattern-filter");
      const items = document.querySelectorAll(".pattern-item");
      items.forEach((item) => {
        if (chosen === "all" || item.getAttribute("data-craft") === chosen) {
          item.classList.remove("d-none");
        } else {
          item.classList.add("d-none");
        }
      });
    });
  });

  const addPatternForm = document.getElementById("addPatternForm");
  if (addPatternForm) {
    addPatternForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("patTitle").value.trim();
      const craft = document.getElementById("patCraft").value;
      const url = document.getElementById("patUrl").value.trim();
      const msgEl = document.getElementById("patternFormMsg");

      const urlRegex = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
      if (!title || !urlRegex.test(url)) {
        msgEl.className = "alert alert-danger py-1 px-2 mt-2 small";
        msgEl.textContent = "Please enter a title and a valid URL starting with http:// or https://.";
        return;
      }

      const grid = document.getElementById("patternGrid");
      const col = document.createElement("div");
      col.className = "col-md-6 col-lg-4 pattern-item";
      col.setAttribute("data-craft", craft);

      col.innerHTML = `
        <article class="card h-100 d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h3 class="h5 mb-0">${title}</h3>
            <span class="badge bg-dark">${craft}</span>
          </div>
          <p class="small mb-2"><strong>Source:</strong> Custom Saved Link</p>
          <p class="flex-grow-1">Saved reference pattern/video link added to the archive.</p>
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="button mt-auto">Open Resource</a>
        </article>
      `;

      grid.prepend(col);
      addPatternForm.reset();
      msgEl.className = "alert alert-success py-1 px-2 mt-2 small";
      msgEl.textContent = `Added "${title}" to your patterns!`;
    });
  }
}

const showPhotoBtn = document.getElementById("showPhotoBtn");
const craftPhotoBox = document.getElementById("craftPhotoBox");
if (showPhotoBtn && craftPhotoBox) {
  showPhotoBtn.addEventListener("click", function () {
    const isHidden = craftPhotoBox.classList.toggle("d-none");
    showPhotoBtn.textContent = isHidden ? "Show Crafting Photo" : "Hide Crafting Photo";
    showPhotoBtn.setAttribute("aria-expanded", isHidden ? "false" : "true");
  });
}

// AJAX fetch from projects.json
async function loadProjects() {
  const statusEl = document.getElementById("ajaxStatus");
  try {
    const response = await fetch("projects.json");
    if (!response.ok) throw new Error("Network response was not ok");
    allProjects = await response.json();
    if (statusEl) statusEl.textContent = "Loaded live from projects.json via AJAX.";
  } catch (error) {
    allProjects = [...FALLBACK_PROJECTS];
    if (statusEl) statusEl.textContent = "Loaded archive data.";
  }
  renderProjects(allProjects);
}

// Modifies the DOM to render project cards
function renderProjects(projectArray) {
  const container = document.getElementById("projectListContainer");
  if (!container) return;

  container.innerHTML = "";

  if (projectArray.length === 0) {
    container.innerHTML = '<p class="project-card">No projects match that filter.</p>';
    return;
  }

  projectArray.forEach((proj) => {
    const pct = Math.min(100, Math.round((proj.completed / proj.total) * 100));
    const isComplete = pct === 100;

    const article = document.createElement("article");
    article.className = "project-card";

    article.innerHTML = `
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
        <h3>${proj.title}</h3>
        <span class="badge bg-dark">${proj.craft}</span>
      </div>
      <p><strong>Yarn:</strong> ${proj.yarn}</p>
      <p><strong>Status:</strong> ${proj.statusText}</p>
      <div class="prog-bar-cont" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${proj.title} completion">
        <div class="progress-bar ${isComplete ? "complete" : ""}" style="width: ${pct}%">${pct}%</div>
      </div>
      <p class="mb-2"><strong>Notes:</strong> ${proj.notes}</p>
      ${
        !isComplete
          ? `<button type="button" class="btn-craft btn-sm" onclick="incrementProject(${proj.id})">+ Log 1 ${proj.unit.slice(0, -1) || "step"}</button>`
          : ""
      }
    `;

    container.appendChild(article);
  });
}

function incrementProject(id) {
  const project = allProjects.find((p) => p.id === id);
  if (project && project.completed < project.total) {
    project.completed += 1;
    if (project.completed === project.total) {
      project.statusText = "Complete!";
    } else {
      project.statusText = `In progress (${project.completed} ${project.unit} / ${project.total} ${project.unit})`;
    }
    renderProjects(allProjects);
  }
}

function setupProjectFilters() {
  const filterButtons = document.querySelectorAll("[data-filter]");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      filterButtons.forEach((b) => b.classList.remove("active-filter"));
      btn.classList.add("active-filter");

      const filterValue = btn.getAttribute("data-filter");
      if (filterValue === "all") {
        renderProjects(allProjects);
      } else {
        const filtered = allProjects.filter(
          (p) => p.craft.toLowerCase() === filterValue.toLowerCase()
        );
        renderProjects(filtered);
      }
    });
  });
}

function setupAddProjectForm() {
  const form = document.getElementById("newProjectForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const title = document.getElementById("projTitle").value.trim();
    const craft = document.getElementById("projCraft").value;
    const yarn = document.getElementById("projYarn").value.trim();
    const progressRatio = document.getElementById("projProgress").value.trim();
    const notes = document.getElementById("projNotes").value.trim();
    const msgEl = document.getElementById("formMessage");

    const ratioRegex = /^(\d+)\s*\/\s*(\d+)$/;
    const match = progressRatio.match(ratioRegex);

    if (!match) {
      msgEl.className = "alert alert-danger mt-2";
      msgEl.textContent = "Progress must follow the format 'completed/total' (e.g., 2/10).";
      return;
    }

    const completed = parseInt(match[1], 10);
    const total = parseInt(match[2], 10);

    if (total === 0 || completed > total) {
      msgEl.className = "alert alert-danger mt-2";
      msgEl.textContent = "Completed count cannot exceed total count, and total must be greater than 0.";
      return;
    }

    const newProj = {
      id: Date.now(),
      title: title,
      craft: craft,
      yarn: yarn,
      completed: completed,
      total: total,
      unit: "rows",
      statusText:
        completed === total
          ? "Complete!"
          : `In progress (${completed} rows / ${total} rows)`,
      notes: notes || "Added via archive tracker."
    };

    allProjects.unshift(newProj);
    renderProjects(allProjects);
    form.reset();
    msgEl.className = "alert alert-success mt-2";
    msgEl.textContent = `Added "${title}" to your archive!`;
  });
}
