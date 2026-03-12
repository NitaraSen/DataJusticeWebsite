"use strict";
//The purpose of this program is to filter through courses based on the user's selection for
//number of gen-ed requirements and specific gen ed requirements.

// this retrieves courses from the courses.json file and filters them
// based on the number of gen-eds and specific gen-ed requirements
// TODO: does not currently differentiate between AND and OR gen-edrequirements, will need to add this functionality in the future
function filterCourses(numGenEds, genEdRequirements, searchTerm) {
  const filterPromise = new Promise((resolve, reject) => {
    fetch("../../data/courses.json")
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        var filteredCourses = data.supporting_courses.filter((course) => {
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
        resolve(filteredCourses);
      })
      .catch((error) => {
        reject(error);
      });
  });
  return filterPromise;
}

async function displayCourses() {
  const activeNumGenEdBtn = document.querySelector("#numGenEds-group .filter-btn--active");
  const numGenEds = activeNumGenEdBtn ? Number(activeNumGenEdBtn.dataset.value) : 0;

  const activeGenEdBtns = document.querySelectorAll("#genEd-group .filter-btn--active");
  const genEdRequirements = Array.from(activeGenEdBtns, (btn) => btn.dataset.value);

  const searchTerm = document.getElementById("course-search").value.toLowerCase().trim();

  const list = document.getElementById("supporting-course-list");
  list.innerHTML = "";

  await filterCourses(numGenEds, genEdRequirements, searchTerm)
    .then((courses) => {
      courses.forEach((course) => {
        //creating the list item for the course
        const listItem = document.createElement("li");
        listItem.id = course.code;

        //add name, geneds, and link to each course item
        const name = document.createElement("h4");
        name.innerText = course.code + ": " + course.name;
        listItem.appendChild(name);

        const geneds = document.createElement("p");
        geneds.innerText = course.geneds.join(", ");
        listItem.appendChild(geneds);

        const numGeneds = document.createElement("p");
        numGeneds.innerText =
          "Number of Gen-Ed Requirements: " + course.geneds.length;
        listItem.appendChild(numGeneds);

        const link = document.createElement("a");
        link.href = "https://planetterp.com/course/" + course.code;
        link.target = "_blank";
        link.innerText = "See on PlanetTerp";
        listItem.appendChild(link);

        //add list item to the list
        list.appendChild(listItem);
      });
    })
    .catch((error) => {
      console.error("Error filtering courses:", error);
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
