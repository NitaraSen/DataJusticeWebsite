"use strict";
//The purpose of this program is to filter through courses based on the user's selection for
//number of gen-ed requirements and specific gen ed requirements.

displayCourses(0);

// this retrieves courses from the courses.json file and filters them
// based on the number of minimum gen-eds and specific gen-ed requirements
// TODO: does not currently differentiate between AND and OR gen-edrequirements, will need to add this functionality in the future
function filterCourses(numGenEds, genEdRequirements) {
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
          return (
            (genEdRequirements[0] == "" || hasCourses) &&
            course.geneds.length >= numGenEds
          );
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
  displayCourses(
    document.getElementById("numGenEds").value,
    document.getElementById("genEd").value,
  );
}

async function displayCourses(numGenEds) {
  const genEdReqs = document.getElementById("genEd");
  let genEdRequirements = Array.from(genEdReqs.selectedOptions, (o) => o.value);
  console.log(genEdRequirements);

  const list = document.getElementById("supporting-course-list");
  list.innerHTML = "";
  await filterCourses(numGenEds, genEdRequirements)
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
