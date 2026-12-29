const items = [
  ...(window.RAMSAR_DATA || []),
  ...(window.PARKS_DATA || []),
  ...(window.HQ_DATA || []),
  ...(window.GI_DATA || []),
  ...(window.SANCTUARIES_DATA || [])
];

const results = document.getElementById("results");
const search = document.getElementById("search");
const stateFilter = document.getElementById("stateFilter");
const sublistsEl = document.getElementById("sublists");
const statsEl = document.getElementById("stats");
const tabs = [...document.querySelectorAll(".tab-btn[data-cat]")];
let activeCat = "All", activeSub = "All";

[...new Set(items.map(i => i.state))].sort().forEach(st => {
  const opt = document.createElement("option");
  opt.value = st; opt.textContent = st;
  stateFilter.appendChild(opt);
});

function renderSublists() {
  const pool = activeCat === "All" ? items : items.filter(i => i.cat === activeCat);
  const subs = ["All", ...new Set(pool.map(i => i.sub).filter(Boolean))];
  sublistsEl.innerHTML = "<span>Trending Sublists:</span>" + subs.map(s =>
    `<button class="pill ${activeSub === s ? "active" : ""}" data-sub="${s}">${s === "All" ? "All Sublists" : s}</button>`
  ).join("");
  sublistsEl.querySelectorAll(".pill").forEach(p => p.addEventListener("click", () => {
    activeSub = p.dataset.sub; renderSublists(); render();
  }));
}

function render() {
  const q = search.value.trim().toLowerCase();
  const st = stateFilter.value;
  const filtered = items.filter(i =>
    (activeCat === "All" || i.cat === activeCat) &&
    (activeSub === "All" || i.sub === activeSub) &&
    (st === "All" || i.state === st) &&
    (!q || `${i.name} ${i.cat} ${i.sub} ${i.state} ${i.loc} ${i.note}`.toLowerCase().includes(q))
  );
  statsEl.textContent = `Showing ${filtered.length} of ${items.length} exam entries`;
  results.innerHTML = filtered.map(i => `
    <article class="card">
      <div class="badges">
        <span class="badge">${i.cat}</span>
        ${i.sub ? `<span class="badge sub">${i.sub}</span>` : ""}
      </div>
      <h3>${i.name}</h3>
      <div class="meta"><strong>Location:</strong> ${i.loc}</div>
      <div class="meta">${i.note}</div>
    </article>
  `).join("") || "<p>No matching entries found.</p>";
}

tabs.forEach(btn => btn.addEventListener("click", () => {
  tabs.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  activeCat = btn.dataset.cat; activeSub = "All";
  renderSublists(); render();
  if (quizBox.classList.contains("open")) loadQuestion();
}));
search.addEventListener("input", render);
stateFilter.addEventListener("change", render);

const quizToggle = document.getElementById("quizToggle");
const quizBox = document.getElementById("quizBox");
const questionText = document.getElementById("questionText");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const quizTag = document.getElementById("quizTag");
const scoreEl = document.getElementById("score");
const totalQEl = document.getElementById("totalQ");
let score = 0, totalQ = 0, answered = false;

quizToggle.addEventListener("click", () => {
  quizBox.classList.toggle("open");
  if (quizBox.classList.contains("open")) loadQuestion();
});

function loadQuestion() {
  answered = false; quizFeedback.textContent = "";
  const pool = activeCat === "All" ? items : items.filter(i => i.cat === activeCat);
  if (pool.length < 4) return;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const wrongStates = [...new Set(items.map(i => i.state).filter(s => s !== target.state))].sort(() => 0.5 - Math.random()).slice(0, 3);
  const choices = [target.state, ...wrongStates].sort(() => 0.5 - Math.random());
  quizTag.textContent = `${target.cat} Quiz`;
  questionText.textContent = `Where is "${target.name}" located?`;
  quizOptions.innerHTML = choices.map(c => `<button class="opt-btn">${c}</button>`).join("");
  quizOptions.querySelectorAll(".opt-btn").forEach(btn => btn.addEventListener("click", () => {
    if (answered) return; answered = true; totalQ++;
    if (btn.textContent === target.state) {
      btn.classList.add("correct"); score++;
      quizFeedback.textContent = `Correct! Exam Note: ${target.note}`;
    } else {
      btn.classList.add("wrong");
      quizOptions.querySelectorAll(".opt-btn").forEach(b => { if (b.textContent === target.state) b.classList.add("correct"); });
      quizFeedback.textContent = `Incorrect — Answer: ${target.state}. (${target.note})`;
    }
    scoreEl.textContent = score; totalQEl.textContent = totalQ;
  }));
}
document.getElementById("nextQBtn").addEventListener("click", loadQuestion);
renderSublists();
render();
