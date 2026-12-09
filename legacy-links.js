// Older bookmarks use fragments on the home page or the original reference page.
const previousSections = {
  "chapter-2.html": "academy-halls academy-key chapter-2 grand-library lake-shore quest-ranni quest-thops quest-varre-medal".split(" "),
  "chapter-3.html": "altus-ascent capital-gate chapter-3 leyndell morgott quest-manor".split(" "),
  "chapter-4.html": "ashen-capital chapter-4 endings farum-azula mountaintops quest-millicent quest-secret-medallion".split(" "),
  "chapter-1.html": "chapter filter-status margit no-quests peninsula quest-alexander quest-blaidd quest-boc quest-d quest-incomplete quest-irina quest-kenneth quest-nepheli quest-patches quest-progress quest-region quest-roderika quest-rogier quest-search quest-sellen quest-tools quest-varre quests start stormveil".split(" "),
  "reference.html": ["weapons", "weapons-title"],
  "controls.html": ["controls"],
  "overview.html": ["overview"],
};

function openPreviousSection() {
  const id = location.hash.slice(1);
  if (!id || document.getElementById(id)) return;
  if (id === "quests") { location.replace("./#chapters"); return; }
  const match = Object.entries(previousSections).find(([, ids]) => ids.includes(id));
  if (match) location.replace("./" + match[0] + location.hash);
}

window.addEventListener("hashchange", openPreviousSection);
openPreviousSection();
