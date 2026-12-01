/* ==========================================================================
   FILE: js/planner.js   (used only by pages/planner.html)
   FEATURE 2 of 2: MEAL PLANNER CALCULATOR  ->  processes visitor input and
   gives a useful result (shopping list, total cost, cost per person, budget check).
   ALSO: CONNECTED SERVICE - DESTINATION 2. If the address is
   planner.html?dish=murgir-jhol the dish menu is already set to that dish.
   ========================================================================== */

// Strict mode.
"use strict";

// ---------- Get every element we need, once, at the top ----------
// The form itself.
const form = document.querySelector("#planner-form");
// Dish drop-down menu.
const dishSelect = document.querySelector("#dish");
// Number box: how many people.
const peopleInput = document.querySelector("#people");
// Number box: how many meals each.
const mealsInput = document.querySelector("#meals");
// Optional budget box.
const budgetInput = document.querySelector("#budget");
// The container that shows results.
const resultBox = document.querySelector("#result");
// The notice shown before any calculation (empty state).
const emptyNotice = document.querySelector("#empty-notice");

// Spice multipliers: how much the "hot" ingredients are scaled for each choice of the radio buttons.
const SPICE_FACTOR = { mild: 0.5, medium: 1, hot: 1.5 };

// ---------- Fill the dish drop-down from the data ----------
// First option: an empty placeholder so the visitor must choose deliberately.
dishSelect.add(new Option("Choose a dish…", ""));
// Then one option per dish: the text is the name, the value is the id.
for (const dish of DISHES) {
  // new Option(text, value) creates an <option>; add() puts it in the select.
  dishSelect.add(new Option(dish.name + " (" + dish.minutes + " min)", dish.id));
}

// ---------- Read the selection that was carried in the link ----------
// Parse the current address's query string.
const params = new URLSearchParams(location.search);
// Read the value of "dish" (string or null).
const incomingId = params.get("dish");
// Look it up in the data.
const incomingDish = findDish(incomingId);
// Get the paragraph that tells the visitor where the choice came from.
const carried = document.querySelector("#carried");
// If a valid dish arrived in the link...
if (incomingDish) {
  // ...select it in the menu automatically.
  dishSelect.value = incomingDish.id;
  // ...and explain that to the visitor so the connection is visible.
  carried.textContent = "You chose " + incomingDish.name + " on the previous page, so it is already selected.";
} else {
  // No choice carried over (or unknown id): ask the visitor to pick one.
  carried.textContent = "No dish was chosen yet. Select one below, or browse the recipes first.";
}

// ---------- Small helper functions ----------

/* showError(input, message) writes a message beside a field and marks it invalid. */
function showError(input, message) {
  // Every field has a matching <p id="<fieldid>-error"> under it.
  const errorEl = document.querySelector("#" + input.id + "-error");
  // Put the specific correction text there.
  errorEl.textContent = message;
  // Show the message element.
  errorEl.hidden = false;
  // Tell assistive technology the field is invalid.
  input.setAttribute("aria-invalid", "true");
}

/* clearErrors() removes all messages and invalid markers (called before each new check). */
function clearErrors() {
  // Loop over every field that can be invalid.
  for (const input of [dishSelect, peopleInput, mealsInput, budgetInput]) {
    // Find its message element.
    const errorEl = document.querySelector("#" + input.id + "-error");
    // Empty the text.
    errorEl.textContent = "";
    // Hide it again.
    errorEl.hidden = true;
    // Remove the invalid marker.
    input.removeAttribute("aria-invalid");
  }
}

/* wholeNumberInRange(text, min, max) returns the integer if the text is a whole number within range, otherwise null. */
function wholeNumberInRange(text, min, max) {
  // Number("") is 0, so an empty field must be rejected separately.
  if (text.trim() === "") return null;
  // Convert the text to a number (becomes NaN if it is not numeric).
  const value = Number(text);
  // Reject non-integers (like 2.5 or NaN) and values outside the allowed range.
  if (!Number.isInteger(value) || value < min || value > max) return null;
  // Everything fine: return the number.
  return value;
}

/* formatAmount(amount, unit) prints quantities neatly: whole pieces, rounded grams, one decimal for tiny amounts. */
function formatAmount(amount, unit) {
  // Pieces (eggs) are always whole numbers.
  if (unit === "pcs") return amount + " pcs";
  // Amounts of 10 or more are rounded to the nearest whole unit.
  if (amount >= 10) return Math.round(amount) + " " + unit;
  // Small amounts keep one decimal; the "+" converts "1.0" back to "1".
  return +amount.toFixed(1) + " " + unit;
}

/* buildList(dish, servings, factor) returns the scaled shopping list and the total cost for a dish. */
function buildList(dish, servings, factor) {
  // Will hold one row object per ingredient.
  const rows = [];
  // Running total of the cost.
  let total = 0;
  // Visit each ingredient.
  for (const item of dish.ingredients) {
    // Amount for all servings; hot ingredients are multiplied by the spice factor.
    let amount = item.qty * servings * (item.hot ? factor : 1);
    // Pieces cannot be fractions: round UP so the visitor never buys too few eggs.
    if (item.unit === "pcs") amount = Math.ceil(amount);
    // Prices are per 100 g/ml, or per single piece.
    const base = item.unit === "pcs" ? 1 : 100;
    // Cost of this row.
    const cost = (amount / base) * item.price;
    // Add to the grand total.
    total += cost;
    // Save the row for display.
    rows.push({ name: item.name, amount: amount, unit: item.unit, store: item.store, cost: cost });
  }
  // Return both the rows and the total in one object.
  return { rows: rows, total: total };
}

/* cheapestDish(servings, factor) finds the dish with the lowest total cost for the same servings (used for budget advice). */
function cheapestDish(servings, factor) {
  // Start with the first dish as the best so far.
  let best = DISHES[0];
  // Its cost.
  let bestCost = buildList(best, servings, factor).total;
  // Compare against all other dishes.
  for (const dish of DISHES) {
    // Cost of this candidate.
    const cost = buildList(dish, servings, factor).total;
    // If it is cheaper, remember it.
    if (cost < bestCost) { best = dish; bestCost = cost; }
  }
  // Return the winner and its cost.
  return { dish: best, cost: bestCost };
}

/* makeCell(tag, text) creates a <td> or <th> containing plain text. */
function makeCell(tag, text) {
  // Create the cell element.
  const cell = document.createElement(tag);
  // Set the text safely.
  cell.textContent = text;
  // Return it.
  return cell;
}

// ---------- Main behaviour: the form is submitted ----------
form.addEventListener("submit", (event) => {
  // Stop the browser from reloading the page; we handle the form with JavaScript.
  event.preventDefault();
  // Remove messages from any previous attempt.
  clearErrors();

  // Collect the first invalid field here so we can move focus to it.
  let firstInvalid = null;

  // --- Check 1: a dish must be chosen ---
  if (dishSelect.value === "") {
    // Specific message: tells the visitor exactly what to change.
    showError(dishSelect, "Choose a dish from the list.");
    // Remember the first problem.
    firstInvalid = firstInvalid || dishSelect;
  }

  // --- Check 2: number of people, whole number 1 to 30 ---
  const people = wholeNumberInRange(peopleInput.value, 1, 30);
  if (people === null) {
    showError(peopleInput, "Enter a whole number of people from 1 to 30.");
    firstInvalid = firstInvalid || peopleInput;
  }

  // --- Check 3: number of meals, whole number 1 to 14 ---
  const meals = wholeNumberInRange(mealsInput.value, 1, 14);
  if (meals === null) {
    showError(mealsInput, "Enter a whole number of meals from 1 to 14.");
    firstInvalid = firstInvalid || mealsInput;
  }

  // --- Check 4: budget is OPTIONAL, but if filled it must be a number of at least 1 ---
  let budget = null;
  if (budgetInput.value.trim() !== "") {
    // Convert the text to a number.
    budget = Number(budgetInput.value);
    // Reject NaN, zero and negatives.
    if (!Number.isFinite(budget) || budget < 1) {
      showError(budgetInput, "Enter a budget of ¥1 or more, or leave this box empty.");
      firstInvalid = firstInvalid || budgetInput;
      budget = null;
    }
  }

  // If any field was invalid: hide old results, move focus to the first problem and stop. Valid entries stay in the form.
  if (firstInvalid) {
    // Hide the old result so it cannot disagree with the corrected form.
    resultBox.hidden = true;
    // Show the empty notice again.
    emptyNotice.hidden = false;
    // Keyboard and screen reader users land on the first field to correct.
    firstInvalid.focus();
    // Leave the handler.
    return;
  }

  // ---------- All inputs are valid: do the calculation ----------
  // Find the chosen dish record.
  const dish = findDish(dishSelect.value);
  // Which spice radio button is selected? (querySelector with :checked finds it.)
  const spiceChoice = form.querySelector('input[name="spice"]:checked').value;
  // Convert the choice into a multiplier.
  const factor = SPICE_FACTOR[spiceChoice];
  // Total servings = people x meals each.
  const servings = people * meals;
  // Build the scaled shopping list and total cost.
  const list = buildList(dish, servings, factor);

  // ---------- Show the result ----------
  // Hide the empty-state notice.
  emptyNotice.hidden = true;
  // Fill the result heading.
  document.querySelector("#result-title").textContent = dish.name + " for " + people + (people === 1 ? " person" : " people") + ", " + meals + (meals === 1 ? " meal" : " meals");
  // Fill the summary sentence with servings, spice and total cost.
  document.querySelector("#result-summary").textContent = servings + " servings at " + spiceChoice + " spice. Estimated total " + formatYuan(list.total) + ", about " + formatYuan(list.total / people) + " per person.";

  // Budget feedback sentence (only when a budget was entered).
  const budgetLine = document.querySelector("#budget-line");
  if (budget !== null) {
    // Within budget? Use <= so a total exactly equal to the budget is accepted (inclusive limit).
    if (list.total <= budget) {
      // Positive message, with how much is left.
      budgetLine.textContent = "Within budget: you would have " + formatYuan(budget - list.total) + " left from " + formatYuan(budget) + ".";
    } else {
      // Over budget: suggest the cheapest dish for the same servings.
      const cheap = cheapestDish(servings, factor);
      // Correction message says what to change.
      budgetLine.textContent = "Over budget by " + formatYuan(list.total - budget) + ". For the same servings, " + cheap.dish.name + " would cost about " + formatYuan(cheap.cost) + ".";
    }
    // Make sure the line is visible.
    budgetLine.hidden = false;
  } else {
    // No budget entered: hide the line so an old message can never remain.
    budgetLine.hidden = true;
    budgetLine.textContent = "";
  }

  // Get the table body and clear old rows (so rows never accumulate).
  const tbody = document.querySelector("#list-body");
  tbody.replaceChildren();
  // Add one table row per ingredient.
  for (const row of list.rows) {
    // Create the row.
    const tr = document.createElement("tr");
    // Ingredient name cell.
    tr.appendChild(makeCell("td", row.name));
    // Scaled amount cell.
    tr.appendChild(makeCell("td", formatAmount(row.amount, row.unit)));
    // Store cell: contains a link to the matching section of the pantry guide (FRAGMENT connection).
    const storeCell = document.createElement("td");
    // The link element.
    const storeLink = document.createElement("a");
    // pantry.html#spices jumps to <section id="spices">.
    storeLink.href = "pantry.html#" + row.store;
    // The visible text is the readable store title.
    storeLink.textContent = STORES[row.store];
    // Put the link in the cell and the cell in the row.
    storeCell.appendChild(storeLink);
    tr.appendChild(storeCell);
    // Cost cell.
    tr.appendChild(makeCell("td", formatYuan(row.cost)));
    // Add the row to the table.
    tbody.appendChild(tr);
  }
  // Write the total into the table footer.
  document.querySelector("#list-total").textContent = formatYuan(list.total);

  // Build the "request this pack" link: it carries the dish AND the numbers to the contact page.
  const requestLink = document.querySelector("#request-link");
  // Three parameters joined with &.
  requestLink.href = "contact.html?dish=" + encodeURIComponent(dish.id) + "&people=" + people + "&meals=" + meals;

  // Remember the plain-text version of the list for the Copy button.
  resultBox.dataset.text = dish.name + " shopping list (" + servings + " servings)\n" + list.rows.map((r) => "- " + r.name + ": " + formatAmount(r.amount, r.unit)).join("\n") + "\nTotal: " + formatYuan(list.total);
  // Clear any old "copied" message.
  document.querySelector("#copy-status").textContent = "";

  // Reveal the result box and move focus to it so the visitor (and screen reader) notices the change.
  resultBox.hidden = false;
  resultBox.focus();
});

// ---------- Clear the old result whenever an input changes (prevents stale results) ----------
form.addEventListener("input", () => {
  // Hide the result because it no longer matches the form.
  resultBox.hidden = true;
  // Show the empty notice again.
  emptyNotice.hidden = false;
});

// ---------- Copy button ----------
document.querySelector("#copy-btn").addEventListener("click", async () => {
  // Paragraph used to tell the visitor what happened.
  const status = document.querySelector("#copy-status");
  // try/catch because clipboard access can be refused by the browser.
  try {
    // Write the saved plain-text list to the clipboard.
    await navigator.clipboard.writeText(resultBox.dataset.text);
    // Success message.
    status.textContent = "Shopping list copied to the clipboard.";
  } catch (error) {
    // Failure message tells the visitor what to do instead.
    status.textContent = "Copy was not allowed by the browser. Select the table and copy it manually.";
  }
});
