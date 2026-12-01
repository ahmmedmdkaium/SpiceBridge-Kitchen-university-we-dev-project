/* ==========================================================================
   FILE: js/recipes.js   (used only by pages/recipes.html)
   FEATURE 1 of 2: LIVE RECIPE FILTER  ->  data + event + function updates the page
   - DATA   : the DISHES array from recipes-data.js
   - EVENT  : "input" on the search box, "change" on the category menu, "click" on Clear
   - FUNCTION: showDishes() rebuilds the card list from the matching dishes
   ========================================================================== */

// Strict mode for safer code.
"use strict";

// Get the search text box using its id.
const searchBox = document.querySelector("#search");
// Get the category drop-down menu.
const categoryMenu = document.querySelector("#category");
// Get the Clear button.
const clearButton = document.querySelector("#clear");
// Get the <ul> where the dish cards will be placed.
const resultList = document.querySelector("#results");
// Get the paragraph that announces how many dishes match (it is a live region).
const statusLine = document.querySelector("#status");
// Get the box shown when nothing matches (the "empty state").
const emptyBox = document.querySelector("#empty");

/* matches(dish, term, category) decides whether ONE dish passes the current filter.
   It returns true (keep) or false (hide). */
function matches(dish, term, category) {
  // Category passes when the menu is on "all" or when it equals this dish's category.
  const categoryOk = category === "all" || dish.category === category;
  // Build one lowercase text containing the name, Bangla name, summary and every ingredient name, so the visitor can search any of them.
  const haystack = [dish.name, dish.bangla, dish.summary, dish.category]
    // Add all ingredient names after the basic fields.
    .concat(dish.ingredients.map((item) => item.name))
    // Join everything with spaces into a single string.
    .join(" ")
    // Lowercase so the search ignores capital letters.
    .toLowerCase();
  // Text passes when the search term is empty OR it appears anywhere in the haystack.
  const textOk = term === "" || haystack.includes(term);
  // A dish is shown only when BOTH conditions are true.
  return categoryOk && textOk;
}

/* makeCard(dish) builds one <li> card element for a dish using safe DOM methods (no innerHTML, so no injection risk). */
function makeCard(dish) {
  // Create the list item that will hold the card.
  const li = document.createElement("li");
  // Give it the shared card class from the stylesheet.
  li.className = "card";
  // Dishes that are very quick (20 minutes or less) get the featured modifier class, as in the "course-card--featured" example.
  if (dish.minutes <= 20) {
    // Add the modifier class so the card gets the pale green highlight.
    li.classList.add("card--featured");
  }

  // Create the image element.
  const img = document.createElement("img");
  // The picture lives in the images folder, one level above the pages folder.
  img.src = "../images/" + dish.image;
  // Alternative text for screen readers.
  img.alt = dish.alt;
  // Explicit size avoids layout jumping while loading.
  img.width = 320; img.height = 200;
  // Put the image into the card.
  li.appendChild(img);

  // Create the text area of the card.
  const body = document.createElement("div");
  // Style it with the card-body class.
  body.className = "card-body";

  // Title of the card (an h2 keeps heading order after the page's h1).
  const title = document.createElement("h2");
  // Write the dish name and Bangla name using textContent (treated purely as text).
  title.textContent = dish.name + " · " + dish.bangla;
  // Add the title to the body.
  body.appendChild(title);

  // Container for the little badges.
  const meta = document.createElement("p");
  // Give it the "meta" class for spacing.
  meta.className = "meta";
  // Three badge labels: category, time, and spice level.
  for (const text of [dish.category, dish.minutes + " min", spiceLabel(dish.spice)]) {
    // Make one <span> per badge.
    const badge = document.createElement("span");
    // Style it as a chip.
    badge.className = "badge";
    // Set its text.
    badge.textContent = text;
    // Add it to the badge container.
    meta.appendChild(badge);
  }
  // Add the badges under the title.
  body.appendChild(meta);

  // Short description paragraph.
  const summary = document.createElement("p");
  // Fill with the dish summary.
  summary.textContent = dish.summary;
  // Add to the card body.
  body.appendChild(summary);

  // THE CONNECTED SERVICE STARTS HERE: a link that carries the chosen dish id in the query string.
  const link = document.createElement("a");
  // The button look from the shared stylesheet, with the primary modifier.
  link.className = "btn btn--primary";
  // Build the address: recipe.html?dish=<id>. The id identifies the selection.
  link.href = "recipe.html?dish=" + encodeURIComponent(dish.id);
  // Link text names the destination clearly, and includes the dish name for screen reader users.
  link.textContent = "View recipe: " + dish.name;
  // Add the link to the card body.
  body.appendChild(link);

  // Put the body into the card.
  li.appendChild(body);
  // Return the finished card to the caller.
  return li;
}

/* showDishes() reads the current inputs, clears the old list, and draws the matching cards. */
function showDishes() {
  // Read the search text, remove spaces at both ends and make it lowercase.
  const term = searchBox.value.trim().toLowerCase();
  // Read the selected category value from the menu.
  const category = categoryMenu.value;

  // Remove ALL old cards first, otherwise old results would pile up (a mistake mentioned in the lesson).
  resultList.replaceChildren();

  // Counter for how many dishes match.
  let count = 0;
  // Always loop over the FULL data array (never over the displayed cards).
  for (const dish of DISHES) {
    // Ask the helper whether this dish passes the filter.
    if (matches(dish, term, category)) {
      // Build the card and append it to the list.
      resultList.appendChild(makeCard(dish));
      // Increase the counter.
      count = count + 1;
    }
  }

  // Show the empty-state box only when nothing was found.
  emptyBox.hidden = count !== 0;
  // Write a clear status sentence; singular "dish" for exactly one, plural otherwise.
  statusLine.textContent = count + (count === 1 ? " dish found" : " dishes found") + " out of " + DISHES.length + ".";
}

// EVENT 1: every keystroke in the search box fires "input", which reruns the filter.
searchBox.addEventListener("input", showDishes);
// EVENT 2: choosing another category fires "change", which reruns the filter.
categoryMenu.addEventListener("change", showDishes);
// EVENT 3: the Clear button resets both controls and shows all dishes again.
clearButton.addEventListener("click", () => {
  // Empty the search box.
  searchBox.value = "";
  // Go back to the "All dishes" option.
  categoryMenu.value = "all";
  // Redraw the full list.
  showDishes();
  // Return keyboard focus to the search box so the visitor can type again immediately.
  searchBox.focus();
});

// Draw the complete list once when the page first loads.
showDishes();
