const storageKey = "elden-ring-guide.quests.v1";
const cards = [...document.querySelectorAll(".quest")].map(element => ({
  element,
  input: element.querySelector("[data-quest]"),
  content: element.textContent.normalize("NFKC").toLowerCase()
}));
const tools = document.querySelector("#quest-tools");
const search = document.querySelector("#quest-search");
const region = document.querySelector("#quest-region");
const incomplete = document.querySelector("#quest-incomplete");
const resultCount = document.querySelector("#filter-status");
const empty = document.querySelector("#no-quests");
const progress = document.querySelector("#quest-progress");
const navLinks = [...document.querySelectorAll(".nav a")];

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored) ? new Set(stored) : new Set();
  } catch {
    return new Set();
  }
}

function updateProgress() {
  const checked = cards.filter(({ input }) => input.checked);
  progress.value = checked.length;
  progress.max = cards.length;
  const count = checked.length + " / " + cards.length;
  document.querySelectorAll("[data-progress]").forEach(label => {
    label.textContent = count;
  });
  cards.forEach(({ input }) => {
    input.nextElementSibling.textContent = input.checked ? "已完成" : "标记完成";
  });
}

function updateResults() {
  const terms = search.value.normalize("NFKC").trim().toLowerCase().split(/\s+/);
  let matches = 0;
  cards.forEach(({ element, input, content }) => {
    const locationMatches = !region.value || element.dataset.region === region.value;
    const statusMatches = !incomplete.checked || !input.checked;
    const searchMatches = terms.every(term => content.includes(term));
    element.hidden = !(locationMatches && statusMatches && searchMatches);
    if (!element.hidden) matches += 1;
  });
  resultCount.textContent = "显示 " + matches + " 项支线";
  empty.hidden = matches !== 0;
}

function restoreProgress() {
  const completed = readProgress();
  cards.forEach(({ input }) => {
    input.checked = completed.has(input.dataset.quest);
  });
  updateProgress();
  updateResults();
}

function saveProgress() {
  try {
    const completed = cards.filter(({ input }) => input.checked)
      .map(({ input }) => input.dataset.quest);
    localStorage.setItem(storageKey, JSON.stringify(completed));
  } catch {
    document.querySelector(".quest-heading p").textContent = "浏览器未允许保存，勾选进度仅在本次打开期间有效。";
  }
  updateProgress();
  updateResults();
}

function updateNavigation() {
  const hash = window.location.hash;
  const quest = cards.find(({ element }) => "#" + element.id === hash)?.element;
  const active = navLinks.find(link => link.hash === (quest ? "#quests" : hash)) ?? navLinks[0];
  navLinks.forEach(link => {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if (!quest) return;

  if (quest.hidden) {
    search.value = "";
    region.value = "";
    incomplete.checked = false;
    updateResults();
  }
  quest.querySelector(".quest-route").open = true;
  requestAnimationFrame(() => quest.scrollIntoView({ block: "start", behavior: "instant" }));
}

search.addEventListener("input", updateResults);
region.addEventListener("change", updateResults);
incomplete.addEventListener("change", updateResults);
cards.forEach(({ input }) => input.addEventListener("change", saveProgress));
window.addEventListener("hashchange", updateNavigation);
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) restoreProgress();
});
tools.hidden = false;
restoreProgress();
updateNavigation();
