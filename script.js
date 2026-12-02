"use strict";

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const compactScreen = window.matchMedia("(max-width: 47rem)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.dataset.collapsed = String(!open);
}

menu.hidden = false;
setMenu(false);
menu.addEventListener("click", () => {
  setMenu(menu.getAttribute("aria-expanded") !== "true");
});
navigation.addEventListener("click", (event) => {
  if (compactScreen.matches && event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && compactScreen.matches && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
compactScreen.addEventListener("change", () => setMenu(false));

const search = document.querySelector(".catalog-search");
const searchInput = document.querySelector("#catalog-query");
const categories = [...document.querySelectorAll(".category")];
const emptyCatalog = document.querySelector(".catalog-empty");

function normalize(value) {
  return value.toLocaleLowerCase("ru").replaceAll("ё", "е").trim();
}

function filterCategories() {
  const terms = normalize(searchInput.value).split(/\s+/).filter(Boolean);
  for (const category of categories) {
    const keywords = normalize(category.dataset.search);
    category.hidden = !terms.every((term) => keywords.includes(term));
  }
  emptyCatalog.hidden = categories.some((category) => !category.hidden);
}

search.hidden = false;
searchInput.addEventListener("input", filterCategories);
search.addEventListener("submit", (event) => {
  event.preventDefault();
  filterCategories();
});

const film = document.querySelector(".film");
const video = document.querySelector("#company-video");
const play = document.querySelector("#film-play");
const unavailable = document.querySelector("#film-error");

video.controls = false;
play.hidden = false;

async function playFilm() {
  unavailable.hidden = true;
  play.hidden = true;
  video.controls = true;
  film.classList.add("is-playing");
  try {
    await video.play();
    video.focus({ preventScroll: true });
  } catch {
    unavailable.hidden = false;
  }
}

play.addEventListener("click", playFilm);
video.addEventListener("error", () => {
  unavailable.hidden = false;
});
