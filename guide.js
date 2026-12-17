const storageKey = "elden-ring-guide.quests.v1";
const cards = [...document.querySelectorAll(".quest")].map(element => ({
  element,
  routeLink: document.querySelector('.along-route a[href="#' + element.id + '"]'),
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
// Earlier editions stored one check for an entire multi-chapter quest.
const previousQuestStages = {
  ranni: ["ranni-tower", "ranni-moon"],
  manor: ["manor-invite", "manor-contracts", "manor-snow"],
  "secret-medallion": ["secret-right", "secret-snow"],
  millicent: ["millicent-arm", "millicent-needle"]
};

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    const completed = new Set(Array.isArray(stored) ? stored : []);
    for (const [oldId, stages] of Object.entries(previousQuestStages)) {
      if (completed.delete(oldId)) stages.forEach(id => completed.add(id));
    }
    return completed;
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
  cards.forEach(({ input, routeLink }) => {
    routeLink?.classList.toggle("done", input.checked);
    input.nextElementSibling.textContent = input.checked ? "已完成" : "标记完成";
  });
}

function updateResults() {
  const terms = search.value.normalize("NFKC").trim().toLowerCase().split(/\s+/);
  let matches = 0;
  cards.forEach(({ element, input, content }) => {
    const locationMatches = !region?.value || element.dataset.region === region.value;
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

function saveProgress(event) {
  try {
    const { checked, dataset } = event.currentTarget;
    const completed = readProgress();
    if (checked) completed.add(dataset.quest);
    else completed.delete(dataset.quest);
    localStorage.setItem(storageKey, JSON.stringify([...completed]));
  } catch {
    document.querySelector(".quest-heading p").textContent = "浏览器未允许保存，勾选进度仅在本次打开期间有效。";
  }
  updateProgress();
  updateResults();
}

function updateNavigation() {
  const hash = window.location.hash;
  const quest = cards.find(({ element }) => "#" + element.id === hash)?.element;
  if (!quest) return;

  if (quest.hidden) {
    search.value = "";
    if (region) region.value = "";
    incomplete.checked = false;
    updateResults();
  }
  quest.querySelector(".quest-route").open = true;
  requestAnimationFrame(() => quest.scrollIntoView({ block: "start", behavior: "instant" }));
}

search.addEventListener("input", updateResults);
region?.addEventListener("change", updateResults);
incomplete.addEventListener("change", updateResults);
cards.forEach(({ input }) => input.addEventListener("change", saveProgress));
// A quest can be linked from several stops in the same chapter.
document.querySelectorAll('.step a[href^="#quest-"]').forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const quest = document.getElementById(link.hash.slice(1));
    const back = quest?.querySelector('.source a[href^="#"]');
    if (back) back.href = "#" + link.closest(".step").id;
  });
});
window.addEventListener("hashchange", updateNavigation);
window.addEventListener("pageshow", event => {
  if (event.persisted) restoreProgress();
});
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) restoreProgress();
});
tools.hidden = false;
restoreProgress();
updateNavigation();
