/* ==========================================================================
   FILE: js/contact.js   (used only by pages/contact.html)
   PURPOSE: A pack-request form that KEEPS THE VISITOR'S CHOICE.
   - Reads ?dish=...&people=...&meals=... from the address (carried from the
     planner or the recipe page) and pre-fills the form.
   - Validates name, email and dish, shows specific messages, and moves focus
     to the first field that needs correcting.
   - On success shows a LOCAL confirmation (no email is really sent).
   ========================================================================== */

// Strict mode.
"use strict";

// Form and fields.
const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const dishSelect = document.querySelector("#dish");
// Confirmation area and the line describing the carried numbers.
const confirmBox = document.querySelector("#confirm");
const carried = document.querySelector("#carried");

// Fill the dish menu: a placeholder option first, then one option per dish from the data file.
dishSelect.add(new Option("Choose a dish…", ""));
// Loop over the data and add each dish.
for (const dish of DISHES) {
  // value = id (used for lookups), text = visible name.
  dishSelect.add(new Option(dish.name, dish.id));
}

// Read the query string of the current address.
const params = new URLSearchParams(location.search);
// Look up the dish id that arrived (may be null).
const incoming = findDish(params.get("dish"));
// Read the optional numbers; Number(null) would be 0, so they are validated below.
const incomingPeople = Number(params.get("people"));
const incomingMeals = Number(params.get("meals"));
// Text describing the pack size, empty unless both numbers are valid whole numbers.
let packText = "";
// Check that both numbers are positive whole numbers.
if (Number.isInteger(incomingPeople) && incomingPeople > 0 && Number.isInteger(incomingMeals) && incomingMeals > 0) {
  // Build a readable description of the plan.
  packText = incomingPeople + (incomingPeople === 1 ? " person" : " people") + " × " + incomingMeals + (incomingMeals === 1 ? " meal" : " meals");
}

// If a valid dish arrived, select it and explain it to the visitor.
if (incoming) {
  // Preselect in the menu.
  dishSelect.value = incoming.id;
  // Tell the visitor which choice was carried and, if present, the pack size.
  carried.textContent = "Your choice from the previous page is selected: " + incoming.name + (packText ? " (" + packText + ")" : "") + ".";
} else {
  // Nothing carried over.
  carried.textContent = "Choose the dish you want a pack for.";
}

/* setError(input, message) shows a message beside a field and marks it invalid. */
function setError(input, message) {
  // The matching message element is "<fieldid>-error".
  const el = document.querySelector("#" + input.id + "-error");
  // Write the correction text.
  el.textContent = message;
  // Make the message visible.
  el.hidden = false;
  // Mark the field as invalid for assistive technology.
  input.setAttribute("aria-invalid", "true");
}

/* resetErrors() hides every message and removes invalid markers. */
function resetErrors() {
  // For each field that can have an error...
  for (const input of [nameInput, emailInput, dishSelect]) {
    // ...find its message element,
    const el = document.querySelector("#" + input.id + "-error");
    // ...clear and hide it,
    el.textContent = ""; el.hidden = true;
    // ...and remove the invalid flag.
    input.removeAttribute("aria-invalid");
  }
}

// Handle the form submission.
form.addEventListener("submit", (event) => {
  // Stop the page reload.
  event.preventDefault();
  // Remove old messages and old confirmation.
  resetErrors();
  confirmBox.hidden = true;

  // First invalid field (for focus).
  let firstInvalid = null;
  // Trim spaces from the typed name and email.
  const visitorName = nameInput.value.trim();
  const email = emailInput.value.trim();

  // Name must have at least 2 characters.
  if (visitorName.length < 2) {
    setError(nameInput, "Enter your name (at least 2 letters).");
    firstInvalid = firstInvalid || nameInput;
  }
  // Email must look like something@something.something (a simple pattern; no spaces, one @, a dot after it).
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError(emailInput, "Enter an email address like name@example.com.");
    firstInvalid = firstInvalid || emailInput;
  }
  // A dish must be selected.
  if (dishSelect.value === "") {
    setError(dishSelect, "Choose a dish from the list.");
    firstInvalid = firstInvalid || dishSelect;
  }

  // If anything failed: focus the first problem field and stop. Valid values stay typed in.
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Success: look up the chosen dish and write a confirmation that names the visitor and the dish.
  const dish = findDish(dishSelect.value);
  // Write the confirmation sentence; it says clearly that this is local and no email is sent.
  document.querySelector("#confirm-text").textContent = "Thank you, " + visitorName + ". Your request for a " + dish.name + " ingredient pack" + (packText ? " (" + packText + ")" : "") + " is saved on this page only. No email was sent, because this is a student demonstration site.";
  // Show the confirmation box and move focus to it so the change is noticed.
  confirmBox.hidden = false;
  confirmBox.focus();
});

// If the visitor changes any field after a confirmation, hide the old confirmation (so it cannot contradict the form).
form.addEventListener("input", () => { confirmBox.hidden = true; });
