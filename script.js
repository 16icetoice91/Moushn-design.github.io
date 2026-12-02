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

const filmFrame = document.querySelector(".film-frame");
const video = document.querySelector("#company-video");
const sound = document.querySelector("#film-sound");
const unavailable = document.querySelector("#film-error");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let wantsPlayback = !reducedMotion.matches;
let filmInView = true;

video.muted = true;
sound.hidden = false;

function playFilm() {
  wantsPlayback = true;
  video.play().catch((error) => {
    if (error.name === "AbortError") return;
    wantsPlayback = false;
  });
}

function enableFilmSound() {
  sound.hidden = true;
  video.muted = false;
  if (video.volume === 0) video.volume = 1;
  if (video.paused) playFilm();
}

sound.addEventListener("click", () => {
  enableFilmSound();
  video.focus({ preventScroll: true });
});
video.addEventListener("click", (event) => {
  if (sound.hidden) return;
  event.preventDefault();
  enableFilmSound();
});
video.addEventListener("play", () => {
  wantsPlayback = true;
});
video.addEventListener("pause", () => {
  if (filmInView) wantsPlayback = false;
});
video.addEventListener("ended", () => {
  wantsPlayback = false;
});
video.addEventListener("volumechange", () => {
  if (!video.muted && video.volume > 0) sound.hidden = true;
});
video.addEventListener("error", () => {
  unavailable.hidden = false;
});

if ("IntersectionObserver" in window) {
  const filmObserver = new IntersectionObserver(([entry]) => {
    filmInView = entry.isIntersecting;
    if (!filmInView) video.pause();
    else if (wantsPlayback && video.paused && !video.ended) playFilm();
  });
  filmObserver.observe(filmFrame);
} else if (wantsPlayback) {
  playFilm();
}

let filmFadeFrame = 0;

function updateFilmFade() {
  filmFadeFrame = 0;
  if (reducedMotion.matches) return;
  const bottom = filmFrame.getBoundingClientRect().bottom;
  const distance = Math.min(window.scrollY, window.innerHeight - bottom + 48);
  const progress = Math.max(0, Math.min(1, distance / 140));
  filmFrame.style.setProperty("--film-fade", progress);
}

function queueFilmFade() {
  if (!reducedMotion.matches && !filmFadeFrame) {
    filmFadeFrame = window.requestAnimationFrame(updateFilmFade);
  }
}

window.addEventListener("scroll", queueFilmFade, { passive: true });
window.addEventListener("resize", queueFilmFade);
reducedMotion.addEventListener("change", queueFilmFade);
updateFilmFade();
