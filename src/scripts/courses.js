import coursesData from "../data/courses.json";

// TODO: does not currently differentiate between AND and OR gen-ed requirements
function filterCourses(numGenEds, genEdRequirements, searchTerm) {
  return coursesData.supporting_courses.filter((course) => {
    let hasCourses = false;
    genEdRequirements.forEach((requirement) => {
      course.geneds.forEach((genEd) => {
        if (genEd.includes(requirement)) {
          hasCourses = true;
        }
      });
    });
    const matchesGenEdFilter =
      (genEdRequirements[0] == "" || hasCourses) &&
      (numGenEds == 0 || course.geneds.length == numGenEds);
    const matchesSearch =
      searchTerm === "" ||
      course.name.toLowerCase().includes(searchTerm) ||
      course.code.toLowerCase().includes(searchTerm) ||
      course.geneds.some((g) => g.toLowerCase().includes(searchTerm));
    return matchesGenEdFilter && matchesSearch;
  });
}


function displayCourses() {
  const activeNumGenEdBtn = document.querySelector("#numGenEds-group .filter-btn--active");
  const numGenEds = activeNumGenEdBtn ? Number(activeNumGenEdBtn.dataset.value) : 0;

  const activeGenEdBtns = document.querySelectorAll("#genEd-group .filter-btn--active");
  const genEdRequirements = Array.from(activeGenEdBtns, (btn) => btn.dataset.value);

  const searchTerm = document.getElementById("course-search").value.toLowerCase().trim();

  const list = document.getElementById("supporting-course-list");
  list.innerHTML = "";

  const courses = filterCourses(numGenEds, genEdRequirements, searchTerm);
  courses.forEach((course) => {
    const listItem = document.createElement("li");
    listItem.id = course.code;

    const name = document.createElement("h4");
    name.innerText = course.code + ": " + course.name;
    listItem.appendChild(name);

    const geneds = document.createElement("p");
    geneds.innerText = course.geneds.join(", ");
    listItem.appendChild(geneds);

    const numGeneds = document.createElement("p");
    numGeneds.innerText = "Number of Gen-Ed Requirements: " + course.geneds.length;
    listItem.appendChild(numGeneds);

    const planet = document.createElement("a");
    planet.href = "https://planetterp.com/course/" + course.code;
    planet.target = "_blank";
    planet.innerText = "See Reviews on PlanetTerp";
    listItem.appendChild(planet);

    listItem.appendChild(document.createElement("br"));

    const schedule = document.createElement("a");
    schedule.href = "https://app.testudo.umd.edu/soc/gen-ed/search?courseId=" + course.code + "&sectionId=&termId=202608&_openSectionsOnly=on&creditCompare=&credits=&genEdCode=ALL&courseLevelFilter=ALL&instructor=&_facetoface=on&_blended=on&_online=on&courseStartCompare=&courseStartHour=&courseStartMin=&courseStartAM=&courseEndHour=&courseEndMin=&courseEndAM=&teachingCenter=ALL&_classDay1=on&_classDay2=on&_classDay3=on&_classDay4=on&_classDay5=on";
    schedule.target = "_blank";
    schedule.innerText = "See on Testudo";
    listItem.appendChild(schedule);

    list.appendChild(listItem);
  });
}

function handleNumGenEdsClick(clickedBtn) {
  document.querySelectorAll("#numGenEds-group .filter-btn").forEach((btn) => {
    btn.classList.remove("filter-btn--active");
  });
  clickedBtn.classList.add("filter-btn--active");
  displayCourses();
}

function handleGenEdClick(clickedBtn) {
  const anyBtn = document.querySelector("#genEd-group [data-value='']");

  if (clickedBtn === anyBtn) {
    document.querySelectorAll("#genEd-group .filter-btn").forEach((btn) => {
      btn.classList.remove("filter-btn--active");
    });
    anyBtn.classList.add("filter-btn--active");
  } else {
    anyBtn.classList.remove("filter-btn--active");
    clickedBtn.classList.toggle("filter-btn--active");

    // If nothing active, fall back to "Any"
    if (document.querySelectorAll("#genEd-group .filter-btn--active").length === 0) {
      anyBtn.classList.add("filter-btn--active");
    }
  }
  displayCourses();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#numGenEds-group .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleNumGenEdsClick(btn));
  });
  document.querySelectorAll("#genEd-group .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleGenEdClick(btn));
  });
  document.getElementById("course-search").addEventListener("input", () => displayCourses());
  displayCourses();
});
