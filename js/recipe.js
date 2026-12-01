/* ==========================================================================
   FILE: js/recipe.js   (used only by pages/recipe.html)
   CONNECTED SERVICE - DESTINATION 1:
   The Recipes page sent the visitor here with  recipe.html?dish=khichuri
   This script READS that choice from the address, FINDS the matching record
   in the data, and WRITES the recipe into the page. If the id is missing or
   unknown it shows a friendly fallback instead of a blank page.
   ========================================================================== */

// Strict mode.
"use strict";

// URLSearchParams parses the query string. location.search is the part of the address starting with "?", e.g. "?dish=khichuri".
const params = new URLSearchParams(location.search);
// get("dish") returns the text after "dish=" (a string), or null when the parameter is missing.
const dishId = params.get("dish");
// Look up the record. findDish returns an object or null.
const dish = findDish(dishId);

// Grab the two big containers: the recipe content and the fallback message.
const content = document.querySelector("#content");
const missing = document.querySelector("#missing");

// If a record was found, fill the page. Otherwise show the fallback.
if (dish) {
  // Show the recipe container and hide the fallback.
  content.hidden = false;
  missing.hidden = true;

  // Update the browser tab title so it names the chosen dish.
  document.title = dish.name + " recipe · SpiceBridge Kitchen";
  // Write the dish name into the main heading (textContent treats the value as plain text).
  document.querySelector("#dish-name").textContent = dish.name + " · " + dish.bangla;
  // Write the one-sentence summary.
  document.querySelector("#dish-summary").textContent = dish.summary;

  // Select the picture element and set its file and description.
  const picture = document.querySelector("#dish-image");
  // The images folder is one level above pages/.
  picture.src = "../images/" + dish.image;
  // The alt text describes the image for screen reader users.
  picture.alt = dish.alt;

  // Fill the three info badges: category, time, spice level.
  document.querySelector("#dish-category").textContent = dish.category;
  document.querySelector("#dish-time").textContent = dish.minutes + " minutes";
  document.querySelector("#dish-spice").textContent = spiceLabel(dish.spice);

  // Get the ingredient list element and make sure it is empty before filling it.
  const ingredientList = document.querySelector("#ingredients");
  // Remove any old items.
  ingredientList.replaceChildren();
  // Loop over each ingredient record of this dish.
  for (const item of dish.ingredients) {
    // Create one list item.
    const li = document.createElement("li");
    // Text such as "Potato: 60 g per serving".
    li.textContent = item.name + ": " + item.qty + " " + item.unit + " per serving";
    // Add it to the list.
    ingredientList.appendChild(li);
  }

  // Get the ordered list for the method steps and empty it.
  const stepList = document.querySelector("#steps");
  // Remove old steps.
  stepList.replaceChildren();
  // Loop over the steps array.
  for (const text of dish.steps) {
    // One <li> per step.
    const li = document.createElement("li");
    // Write the step text.
    li.textContent = text;
    // Append it.
    stepList.appendChild(li);
  }

  // CONNECTED SERVICE CONTINUES: build a link to the planner carrying the SAME parameter name "dish".
  const planLink = document.querySelector("#plan-link");
  // Source and destination must use exactly the same parameter name and id spelling.
  planLink.href = "planner.html?dish=" + encodeURIComponent(dish.id);
  // The link text names the dish so the destination is clear.
  planLink.textContent = "Plan a shopping list for " + dish.name;
} else {
  // No matching record: hide the recipe container...
  content.hidden = true;
  // ...and show the fallback explanation with a link back to the recipe list.
  missing.hidden = false;
  // Update the page title so the tab also reflects the situation.
  document.title = "Choose a dish · SpiceBridge Kitchen";
}
