/* ==========================================================================
   FILE: js/main.js  (shared script loaded on EVERY page)
   PROJECT: SpiceBridge Kitchen   AUTHOR: AHMMED MD KAIUM (ID 2025510423)
   PURPOSE: 1) Make the phone "Menu" button open and close the navigation.
            2) Write the current year into the footer automatically.
   ========================================================================== */

// Strict mode: report coding mistakes instead of silently ignoring them.
"use strict";

// Find the Menu button element on the page (it has the class "menu-toggle").
const menuButton = document.querySelector(".menu-toggle");
// Find the navigation list that the button controls (the <ul> inside the main nav).
const navList = document.querySelector(".main-nav ul");

// Only run the menu code if BOTH elements exist (protects against errors on a page without them).
if (menuButton && navList) {
  // Listen for a click on the Menu button. Native <button> also fires "click" for Enter and Space, so keyboard users are covered.
  menuButton.addEventListener("click", () => {
    // classList.toggle adds the class "open" if it is missing, or removes it if present. It returns true when the class is now present.
    const isOpen = navList.classList.toggle("open");
    // Tell assistive technology whether the menu is expanded (true) or collapsed (false).
    menuButton.setAttribute("aria-expanded", String(isOpen));
    // Change the button text so sighted users also see what the next click will do.
    menuButton.textContent = isOpen ? "Close menu" : "Menu";
  });
}

// Find the footer element that should display the year.
const yearSpot = document.querySelector("#year");
// If the footer has that element...
if (yearSpot) {
  // ...write the current four-digit year into it (new Date() is "now", getFullYear() extracts the year).
  yearSpot.textContent = new Date().getFullYear();
}
