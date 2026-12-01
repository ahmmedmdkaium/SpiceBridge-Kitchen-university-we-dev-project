/* ==========================================================================
   FILE: js/recipes-data.js
   PROJECT: SpiceBridge Kitchen (Web Programming - Class 15 individual project)
   AUTHOR: AHMMED MD KAIUM  |  Student ID 2025510423  |  Class 2551801
   PURPOSE: This file holds ALL the data for the website (the dishes, their
            ingredients, prices and shop categories) and one lookup function.
            It is loaded BEFORE the page scripts so that they can use the data.
   ========================================================================== */

// "use strict" turns on strict mode: JavaScript will report silly mistakes (like using an undeclared variable) instead of hiding them.
"use strict";

// STORES describes the shop sections used on the "Pantry guide" page. The key (left side) is also the HTML id of the matching section, so a link such as pantry.html#spices jumps to it.
const STORES = {
  // Section id "staples": things like rice, lentils, sugar and nuts. The value is the human readable title shown to the visitor.
  staples: "Rice, lentils & staples",
  // Section id "halal-meat": halal butcher items.
  "halal-meat": "Halal meat",
  // Section id "fresh": fresh vegetables, herbs, garlic and ginger.
  fresh: "Fresh vegetables & herbs",
  // Section id "spices": dry spices and spice mixes.
  spices: "Spices",
  // Section id "dairy": milk, eggs, oil and ghee.
  dairy: "Dairy, eggs & oil"
};

/* DISHES is the main data array. Each item is one dish "record" (an object).
   Fields of a record:
     id          - short unique text used in links, e.g. recipe.html?dish=khichuri
     name        - dish name shown to visitors
     bangla      - the name written in Bangla (only for cultural flavour)
     category    - used by the filter on the Recipes page
     spice       - heat level: 0 = not spicy, 1 = mild, 2 = medium, 3 = hot
     minutes     - cooking time in minutes
     image       - file name of the illustration inside /images
     alt         - text alternative for the image (accessibility)
     summary     - one sentence description
     ingredients - list of ingredient objects (see below)
     steps       - list of cooking steps (strings)
   Ingredient fields:
     name  - ingredient name
     qty   - amount needed for ONE serving
     unit  - "g", "ml" or "pcs" (pieces)
     price - price in yuan (RMB): per 100 g / 100 ml, or per 1 piece when unit is "pcs"
     store - key of STORES telling where to buy it
     hot   - true when this ingredient makes the dish hotter (scaled by the spice choice)
*/
const DISHES = [
  // ---------------------------------------------------------------- Dish 1
  {
    id: "khichuri",                                   // unique id for links
    name: "Khichuri",                                 // display name
    bangla: "খিচুড়ি",                                  // Bangla spelling
    category: "Rice",                                 // filter category
    spice: 1,                                         // mild
    minutes: 45,                                      // cooking time
    image: "khichuri.svg",                            // picture file
    alt: "Illustration of a steaming bowl of golden khichuri rice and lentils", // image description
    summary: "A comforting one-pot meal of rice and lentils, perfect for a rainy dormitory evening.", // short text
    ingredients: [                                    // list of ingredients per serving
      { name: "Basmati rice", qty: 70, unit: "g", price: 1.8, store: "staples" },
      { name: "Moong dal (split mung beans)", qty: 30, unit: "g", price: 1.6, store: "staples" },
      { name: "Potato", qty: 60, unit: "g", price: 0.6, store: "fresh" },
      { name: "Onion", qty: 30, unit: "g", price: 0.5, store: "fresh" },
      { name: "Green chilli", qty: 3, unit: "g", price: 2.0, store: "fresh", hot: true },
      { name: "Cooking oil", qty: 8, unit: "ml", price: 1.2, store: "dairy" },
      { name: "Turmeric powder", qty: 1, unit: "g", price: 4.0, store: "spices" },
      { name: "Cumin seeds", qty: 1, unit: "g", price: 6.0, store: "spices" }
    ],
    steps: [                                          // method
      "Wash the rice and dal together, then drain them.",
      "Fry the sliced onion and cumin in oil until golden.",
      "Add potato cubes, turmeric and chilli and stir for two minutes.",
      "Add the rice and dal with three times their volume of hot water.",
      "Cover and simmer on low heat for 25 minutes until soft and porridge-like."
    ]
  },
  // ---------------------------------------------------------------- Dish 2
  {
    id: "murgir-jhol",
    name: "Murgir Jhol",
    bangla: "মুরগির ঝোল",
    category: "Curry",
    spice: 2,                                         // medium
    minutes: 50,
    image: "murgir-jhol.svg",
    alt: "Illustration of a bowl of orange chicken curry with potatoes",
    summary: "A light home-style halal chicken curry with potato, ideal with plain rice.",
    ingredients: [
      { name: "Halal chicken (bone-in)", qty: 150, unit: "g", price: 2.6, store: "halal-meat" },
      { name: "Potato", qty: 60, unit: "g", price: 0.6, store: "fresh" },
      { name: "Onion", qty: 50, unit: "g", price: 0.5, store: "fresh" },
      { name: "Tomato", qty: 40, unit: "g", price: 0.8, store: "fresh" },
      { name: "Garlic-ginger paste", qty: 10, unit: "g", price: 3.0, store: "fresh" },
      { name: "Cooking oil", qty: 10, unit: "ml", price: 1.2, store: "dairy" },
      { name: "Chilli powder", qty: 2, unit: "g", price: 8.0, store: "spices", hot: true },
      { name: "Turmeric powder", qty: 1, unit: "g", price: 4.0, store: "spices" },
      { name: "Coriander powder", qty: 2, unit: "g", price: 5.0, store: "spices" }
    ],
    steps: [
      "Fry sliced onion in oil until light brown.",
      "Add garlic-ginger paste, chilli, turmeric and coriander powder and fry for one minute.",
      "Add the chicken and tomato and cook for ten minutes, stirring often.",
      "Add potato pieces and enough hot water to just cover everything.",
      "Simmer for 25 minutes until the chicken is tender and the gravy is thin and rich."
    ]
  },
  // ---------------------------------------------------------------- Dish 3
  {
    id: "dim-bhuna",
    name: "Dim Bhuna",
    bangla: "ডিম ভুনা",
    category: "Curry",
    spice: 2,
    minutes: 30,
    image: "dim-bhuna.svg",
    alt: "Illustration of a bowl of spicy egg curry in thick red masala",
    summary: "Boiled eggs fried and simmered in a thick onion-tomato masala: cheap, quick and filling.",
    ingredients: [
      { name: "Eggs", qty: 2, unit: "pcs", price: 0.8, store: "dairy" },
      { name: "Onion", qty: 60, unit: "g", price: 0.5, store: "fresh" },
      { name: "Tomato", qty: 50, unit: "g", price: 0.8, store: "fresh" },
      { name: "Garlic paste", qty: 8, unit: "g", price: 3.0, store: "fresh" },
      { name: "Cooking oil", qty: 10, unit: "ml", price: 1.2, store: "dairy" },
      { name: "Chilli powder", qty: 2, unit: "g", price: 8.0, store: "spices", hot: true },
      { name: "Turmeric powder", qty: 1, unit: "g", price: 4.0, store: "spices" },
      { name: "Cumin powder", qty: 1, unit: "g", price: 6.0, store: "spices" }
    ],
    steps: [
      "Boil the eggs for ten minutes, cool them and peel them.",
      "Lightly fry the eggs in oil with a pinch of turmeric until the skin blisters, then set aside.",
      "In the same oil fry onion until deep brown, then add garlic, chilli and cumin.",
      "Add chopped tomato and cook into a thick paste.",
      "Return the eggs with a little water and simmer for five minutes."
    ]
  },
  // ---------------------------------------------------------------- Dish 4
  {
    id: "masoor-dal",
    name: "Masoor Dal",
    bangla: "মসুর ডাল",
    category: "Vegetarian",
    spice: 1,
    minutes: 25,
    image: "masoor-dal.svg",
    alt: "Illustration of a bowl of orange red-lentil soup",
    summary: "Silky red lentil soup with a sizzling garlic-chilli finish. Ready in 25 minutes.",
    ingredients: [
      { name: "Red lentils (masoor dal)", qty: 60, unit: "g", price: 1.4, store: "staples" },
      { name: "Onion", qty: 25, unit: "g", price: 0.5, store: "fresh" },
      { name: "Garlic", qty: 5, unit: "g", price: 3.0, store: "fresh" },
      { name: "Dried red chilli", qty: 1, unit: "g", price: 10.0, store: "spices", hot: true },
      { name: "Turmeric powder", qty: 1, unit: "g", price: 4.0, store: "spices" },
      { name: "Cooking oil", qty: 6, unit: "ml", price: 1.2, store: "dairy" }
    ],
    steps: [
      "Wash the lentils and boil them with turmeric and chopped onion for 15 minutes.",
      "Mash the lentils with a spoon until smooth and add salt.",
      "Heat oil in a small pan and fry sliced garlic and dried chilli until dark golden.",
      "Pour the sizzling mixture over the dal and cover for one minute before serving."
    ]
  },
  // ---------------------------------------------------------------- Dish 5
  {
    id: "mixed-bhaji",
    name: "Mixed Vegetable Bhaji",
    bangla: "সবজি ভাজি",
    category: "Vegetarian",
    spice: 1,
    minutes: 20,
    image: "mixed-bhaji.svg",
    alt: "Illustration of a bowl of green stir-fried mixed vegetables",
    summary: "Quick dry-fried cabbage, carrot, potato and peas; easy to make with campus-market vegetables.",
    ingredients: [
      { name: "Cabbage", qty: 80, unit: "g", price: 0.5, store: "fresh" },
      { name: "Carrot", qty: 40, unit: "g", price: 0.6, store: "fresh" },
      { name: "Potato", qty: 60, unit: "g", price: 0.6, store: "fresh" },
      { name: "Green peas", qty: 30, unit: "g", price: 1.2, store: "fresh" },
      { name: "Green chilli", qty: 3, unit: "g", price: 2.0, store: "fresh", hot: true },
      { name: "Cooking oil", qty: 8, unit: "ml", price: 1.2, store: "dairy" },
      { name: "Turmeric powder", qty: 1, unit: "g", price: 4.0, store: "spices" },
      { name: "Panch phoron (or cumin)", qty: 1, unit: "g", price: 9.0, store: "spices" }
    ],
    steps: [
      "Cut all vegetables into thin, even pieces.",
      "Heat oil and crackle the panch phoron or cumin for ten seconds.",
      "Add potato and carrot with turmeric and fry for five minutes.",
      "Add cabbage, peas and chilli, cover, and cook on low heat for eight minutes.",
      "Uncover, add salt and stir-fry until the water has dried."
    ]
  },
  // ---------------------------------------------------------------- Dish 6
  {
    id: "shemai",
    name: "Shemai",
    bangla: "সেমাই",
    category: "Dessert",
    spice: 0,                                         // not spicy at all
    minutes: 20,
    image: "shemai.svg",
    alt: "Illustration of a bowl of sweet milk vermicelli with raisins",
    summary: "Sweet milky vermicelli with cardamom, raisins and cashews, often cooked for Eid.",
    ingredients: [
      { name: "Roasted vermicelli", qty: 25, unit: "g", price: 1.5, store: "staples" },
      { name: "Milk", qty: 150, unit: "ml", price: 0.7, store: "dairy" },
      { name: "Sugar", qty: 15, unit: "g", price: 0.8, store: "staples" },
      { name: "Ghee or butter", qty: 5, unit: "g", price: 6.0, store: "dairy" },
      { name: "Raisins", qty: 8, unit: "g", price: 4.0, store: "staples" },
      { name: "Cashew nuts", qty: 6, unit: "g", price: 6.0, store: "staples" },
      { name: "Cardamom pods", qty: 0.3, unit: "g", price: 60.0, store: "spices" }
    ],
    steps: [
      "Melt the ghee and gently fry the vermicelli with crushed cardamom until pale gold.",
      "Add the milk and sugar and bring to a slow boil.",
      "Simmer for eight minutes, stirring often, until the vermicelli is soft.",
      "Stir in raisins and cashews and serve warm."
    ]
  }
];

/* findDish(id) searches the DISHES array for a dish whose id matches.
   It returns the dish object, or null when nothing matches (the "fallback" case). */
function findDish(id) {
  // Loop through every dish in the array, one at a time.
  for (const dish of DISHES) {
    // If this dish's id is exactly equal to the requested id...
    if (dish.id === id) {
      // ...return the whole record immediately and stop searching.
      return dish;
    }
  }
  // No dish matched (or id was null), so tell the caller by returning null.
  return null;
}

/* formatYuan(number) turns a number such as 12.5 into the text "¥12.50",
   so all prices in the website look the same. */
function formatYuan(amount) {
  // toFixed(2) keeps exactly two decimal places; the "¥" sign is put in front.
  return "¥" + amount.toFixed(2);
}

/* spiceLabel(level) converts a spice number (0-3) into readable words. */
function spiceLabel(level) {
  // An array of labels; the index in the array equals the spice level number.
  const labels = ["Not spicy", "Mild", "Medium", "Hot"];
  // Return the label that matches the level.
  return labels[level];
}
