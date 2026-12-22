// All text and pictures on the page.
// Facts come from the current site (db.sqlite3) and the CV (cv/data/cv.yaml, 2026-12-22).

const SITE = {
  intro:
    "I am an AI engineer at Novartis. I take agentic AI applications from proof of concept to production, with a background in software engineering and bioinformatics.",
  about: [
    "I work at Novartis. I built the first agentic prototype of PAIR TFL, and I lead its technical development as it scales across the organisation.",
    "After my PhD in bioinformatics, I moved into industry as a bioinformatics engineer and worked in diagnostics and drug discovery.",
    "I like to keep learning through my work and my side projects. Several of my open-source projects are on this website.",
  ],
  award:
    "I won the CDISC AI Innovation Challenge for TFL generation with the PAIR team, and the Applied AI Impact category at the Novartis AI & Systems Excellence Awards.",
  languages: ["Python", "R", "Rust", "Bash"],
  technologies: ["Claude Code", "Codex", "Agentic workflows", "Git", "Nextflow", "Docker", "AWS", "Kubernetes"],
  links: [
    ["GitHub", "https://github.com/dzhang32"],
    ["LinkedIn", "https://www.linkedin.com/in/david-zhang32/"],
    ["Google Scholar", "https://scholar.google.com/citations?user=PAcm4wUAAAAJ&hl=en"],
    ["CV", "https://dzhang32.github.io/cv/"],
  ],
  // The three stages in the picture. open: the roles that a click shows.
  stages: [
    { name: "Biology", text: "PhD in bioinformatics at UCL", years: "2017 to 2022", open: ["ucl"] },
    { name: "Software", text: "Congenica, then CoSyne", years: "2022 to 2025", open: ["cosyne", "congenica"] },
    { name: "AI agents", text: "Novartis", years: "2025 to now", open: ["novartis"] },
  ],
  path: [
    {
      id: "novartis", org: "Novartis", role: "Senior Expert, AI Engineer", years: "2025 to now",
      text: "I lead the delivery of agentic AI applications, from proof of concept to production, in the regulated environment of pharma. I also help colleagues to use and build their own agents and skills.",
    },
    {
      id: "cosyne", org: "CoSyne Therapeutics", role: "Senior bioinformatics engineer", years: "2024 to 2025",
      text: "I scaled machine learning tools for single-cell perturb-seq data with millions of cells. I also designed and deployed the data pipeline for the CoSyne knowledge graph.",
    },
    {
      id: "congenica", org: "Congenica", role: "Senior bioinformatics software engineer", years: "2022 to 2024",
      text: "I developed Nextflow pipelines for solid tumour DNA-sequencing data, from alignment and variant calling to therapy matching.",
    },
    {
      id: "ucl", org: "University College London", role: "PhD, Bioinformatics", years: "2017 to 2022",
      text: "I analysed RNA-sequencing data to improve the diagnosis rate of rare disease patients. I also released R/Bioconductor packages and taught workshops on software development.",
    },
  ],
  projects: [
    {
      id: "pair", name: "PAIR TFL", tools: ["Agentic workflow"],
      text: "The winning entry of the CDISC AI Innovation Challenge. An agentic workflow drafts clinical tables, figures and listings. I built the first prototype, and I lead its technical development.",
      links: [["Read about PAIR", "https://zenodo.org/records/22657362"]],
    },
    {
      id: "ccsc", name: "ccsc", tools: ["Claude Code"],
      text: "A Claude Code mod that adds a source control pane beside the transcript. You can stage files, read diffs, commit and push while Claude works.",
      links: [["GitHub", "https://github.com/dzhang32/ccsc"]],
    },
    {
      id: "synadam", name: "synadam", tools: ["R"],
      text: "Generates synthetic ADaM clinical trial data from real data, with patient identifiers masked. It supports compliant use of AI.",
      links: [["GitHub", "https://github.com/Novartis/synadam"]],
    },
    {
      id: "tuni", name: "tuni", tools: ["Rust"],
      text: "Transcript assembly tools give each sample its own transcript IDs, which makes long-read sequencing data hard to compare. tuni unifies the IDs across samples. It is built in Rust, so it is fast and uses little memory.",
      links: [["GitHub", "https://github.com/dzhang32/tuni"]],
    },
    {
      id: "ggtranscript", name: "ggtranscript", tools: ["R", "ggplot2"],
      text: "Long-read sequencing created a need for tools that show full-length transcripts. ggtranscript extends ggplot2, so you can plot transcript structure and annotation with a few lines of code.",
      links: [["GitHub", "https://github.com/dzhang32/ggtranscript"], ["Paper", "https://academic.oup.com/bioinformatics/article/38/15/3844/6617821"]],
    },
    {
      id: "megadepth", name: "megadepth", tools: ["R"],
      text: "Many bioinformatic workflows need to measure coverage. megadepth does this faster, and with less memory, than competing tools. I developed its R interface.",
      links: [["GitHub", "https://github.com/LieberInstitute/megadepth"], ["Paper", "https://academic.oup.com/bioinformatics/article/37/18/3014/6162880"]],
    },
    {
      id: "autogroceries", name: "autogroceries", tools: ["Python", "Playwright"],
      text: "I cook from a rotation of about 25 meals, so my weekly order became repetitive. autogroceries uses Playwright to add the ingredients to a Sainsbury’s basket.",
      links: [["GitHub", "https://github.com/dzhang32/autogroceries"], ["Demo", "assets/autogroceries.mp4"]],
    },
    {
      id: "chess", name: "Chess blog post", tools: ["Python"],
      text: "The Queen’s Gambit brought back my interest in chess. I used the chess.com API to find out if other people reacted in the same way, and wrote up the result.",
      links: [["GitHub", "https://github.com/dzhang32/chess"], ["Article", "https://towardsdatascience.com/how-has-the-queens-gambit-impacted-the-popularity-of-online-chess-43594efe5a98"]],
    },
    {
      id: "site", name: "Portfolio website", tools: ["JavaScript"],
      text: "A home for my favourite open-source projects. Developed with the help of Claude Code.",
      links: [["GitHub", "https://github.com/dzhang32/dzhang32.github.io"]],
    },
  ],
};

// ---- Project pictures -------------------------------------------------------
// One drawing style for every project. Colours come from the page:
// --t1 main, --t2 second, --t3 soft, --tk ink. Parts with class "mv" redraw on hover.

const THUMB = (() => {
  const r = (x, y, w, h, c, i, rx = 3) =>
    `<rect class="${i == null ? "" : "mv"}" style="--i:${i ?? 0}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="var(${c})"/>`;
  const p = (d, c, w = 3, i, extra = "") =>
    `<path class="${i == null ? "" : "mv"}" style="--i:${i ?? 0}" d="${d}" fill="none" stroke="var(${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const range = (n) => [...Array(n).keys()];

  const draw = {
    // a table shell: drafted cells, open cells, reviewer ticks
    pair: () =>
      r(38, 30, 244, 20, "--tk") +
      range(6).map((y) => {
        const Y = 64 + y * 20;
        return r(38, Y, [74, 58, 66, 50, 70, 60][y], 9, "--t3") +
          range(3).map((x) =>
            y < 4 ? r(140 + x * 42, Y, 28, 9, "--t1", y * 3 + x)
                  : `<rect x="${140.5 + x * 42}" y="${Y + 0.5}" width="27" height="8" rx="3" fill="none" stroke="var(--t1)" stroke-dasharray="3 3"/>`).join("") +
          (y < 4 ? p(`M268 ${Y + 4}l4 4 8-9`, "--t2", 3, 12 + y) : "");
      }).join(""),
    // transcript on the left, source control pane on the right
    ccsc: () =>
      range(7).map((y) => r(34, 34 + y * 20, [92, 70, 104, 56, 88, 98, 40][y], 8, "--t3")).join("") +
      `<rect x="160" y="22" width="130" height="156" rx="8" fill="none" stroke="var(--tk)" stroke-width="2.5"/>` +
      range(3).map((y) => r(174, 38 + y * 18, 58 - y * 9, 8, "--tk") + r(250, 38 + y * 18, 12, 8, "--t1", y) + r(266, 38 + y * 18, 10, 8, "--t2", y)).join("") +
      range(5).map((y) => r(174, 100 + y * 14, [88, 66, 96, 74, 52][y], 9, y === 1 || y === 4 ? "--t2" : "--t1", 3 + y)).join(""),
    // real patients on the left; new, synthetic patients on the right
    synadam: () => {
      const word = (x, t, c) => `<text x="${x}" y="34" text-anchor="middle" font-size="17" font-weight="600" fill="var(${c})">${t}</text>`;
      const person = (x, y, c, i) =>
        `<path class="${i == null ? "" : "mv"}" style="--i:${i ?? 0}" d="M${x + 7} ${y}a4.500 4.500 0 1 1-.1 0zM${x - 1} ${y + 18}a8 8 0 0 1 16 0z" fill="var(${c})"/>`;
      return word(77, "Real", "--tk") + word(238, "Synthetic", "--t1") +
        `<rect x="22" y="48" width="110" height="130" rx="8" fill="none" stroke="var(--t3)" stroke-width="2.5"/>` +
        `<rect x="183" y="48" width="110" height="130" rx="8" fill="none" stroke="var(--t1)" stroke-width="2.5" stroke-dasharray="6 6"/>` +
        range(4).map((y) => {
          const Y = 58 + y * 29, a = [34, 22, 40, 28][y], b = [26, 38, 24, 36][y];
          return person(35, Y, "--tk") + r(61, Y + 3, a, 6, "--t3") + r(61, Y + 13, 58 - a / 2, 6, "--t3") +
            person(196, Y, "--t1", 3 + y * 3) + r(222, Y + 3, b, 6, "--t2", 4 + y * 3) + r(222, Y + 13, 58 - b / 2, 6, "--t1", 5 + y * 3);
        }).join("") +
        p("M143 113H170M161 103l10 10-10 10", "--t2", 4, 1);
    },
    // three samples that name one transcript in different ways, joined into one
    tuni: () =>
      [38, 94, 150].map((y, k) =>
        p(`M34 ${y + 6}H140`, "--tk", 2) + [0, 34, 78].map((x) => r(40 + x, y, 20, 12, ["--t1", "--t2", "--t3"][k], k)).join("") +
        p(`M146 ${y + 6}C180 ${y + 6} 176 100 208 100`, "--tk", 2, 3 + k)).join("") +
      p("M208 100H292", "--tk", 3) + [214, 240, 270].map((x, i) => r(x, 90, 18, 20, "--t1", 6 + i)).join(""),
    // exons, introns and junction arcs whose weight shows the read count
    ggtranscript: () =>
      p("M30 104H290", "--tk", 2) +
      [[34, 34], [104, 22], [156, 40], [236, 46]].map(([x, w], i) => r(x, 90, w, 28, "--t1", i)).join("") +
      p("M68 88C74 44 98 44 104 88", "--t2", 7, 4) + p("M126 88C132 50 150 50 156 88", "--t2", 5, 5) +
      p("M196 88C204 34 228 34 236 88", "--t2", 8, 6) + p("M68 120C84 176 140 176 156 120", "--t3", 4, 7) + p("M126 120C150 190 212 190 236 120", "--t3", 3, 8),
    // read coverage along a genome
    megadepth: () =>
      range(44).map((i) => {
        const h = 10 + 58 * Math.abs(Math.sin(i * 0.21)) ** 3 + 60 * Math.exp(-((i - 29) ** 2) / 16) + (i * 37 % 11);
        return r(34 + i * 5.8, 160 - h, 4.4, h, i > 24 && i < 35 ? "--t2" : "--t1", i * 0.35, 1);
      }).join("") + p("M30 166H292", "--tk", 2.5),
    // a shopping list on the left fills the basket on the right
    autogroceries: () =>
      range(4).map((y) => {
        const Y = 46 + y * 32;
        return r(30, Y, 18, 18, "--t1", y * 2, 5) +
          `<path class="mv" style="--i:${y * 2 + 1}" d="M34.500 ${Y + 9.5}l3.500 4 6-8" fill="none" stroke="var(--tp,#fff)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
          r(58, Y + 5, [54, 38, 60, 46][y], 8, "--t3");
      }).join("") +
      // groceries: bottle, loaf, leeks
      `<path class="mv" style="--i:9" d="M172 104V62q0-7 5-11V36h14v15q5 4 5 11v42z" fill="var(--t2)"/>` + r(176, 28, 16, 7, "--tk", 9, 2) +
      `<path class="mv" style="--i:11" d="M202 104V60a17 17 0 0 1 34 0v44z" fill="var(--tk)"/>` +
      p("M210 62l18-7M210 76l18-7M210 90l18-7", "--t3", 3, 11) +
      [[246, -13], [255, 0], [264, 13]].map(([x, a]) => `<path class="mv" style="--i:13" d="M${x} 104C${x} 76 ${x + a * 0.2} 58 ${x + a * 1.5} 36" fill="none" stroke="var(${a ? "--t1" : "--t3"})" stroke-width="8" stroke-linecap="round"/>`).join("") +
      // basket: rim, body and gaps in the weave
      `<path d="M158 108H284L272 168q-1 6-7 6H177q-6 0-7-6z" fill="var(--t1)"/>` +
      range(5).map((k) => `<path d="M${184 + k * 18.5} 124l${(2 - k) * -1.6} 36" stroke="var(--tp,#fff)" stroke-width="5" stroke-linecap="round"/>`).join("") +
      r(148, 98, 146, 15, "--tk", null, 7),
    // columns of chess squares that jump after one point in time
    chess: () =>
      [1, 1, 2, 1, 2, 5, 6, 7].map((n, x) => range(n).map((y) =>
        r(52 + x * 27, 150 - y * 20, 27, 20, x > 4 ? ((x + y) % 2 ? "--t1" : "--t3") : ((x + y) % 2 ? "--tk" : "--t3"), x + y, 0)).join("")).join("") +
      p("M187 24V178", "--t2", 2.5, null, 'stroke-dasharray="1 8"') + p("M46 171H276", "--tk", 2.5),
    // a page inside a page
    site: () =>
      [[44, 24, 232, 152], [76, 56, 168, 104], [108, 84, 104, 62]].map(([x, y, w, h], i) =>
        `<rect class="mv" style="--i:${i * 3}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(${["--t3", "--t1", "--t2"][i]})"/>` +
        range(3).map((k) => `<circle cx="${x + 12 + k * 9}" cy="${y + 11}" r="2.6" fill="var(--tk)"/>`).join("")).join(""),
  };
  return (id) => `<svg class="thumb" viewBox="0 0 320 200" aria-hidden="true">${draw[id]()}</svg>`;
})();

const linkList = (links, name) =>
  links.map(([t, u]) => `<a href="${u}"${name && !t.includes(" ") ? ` aria-label="${t}: ${name}"` : ""}>${t}</a>`).join("");
// A word with a hyphen stays on one line.
const whole = (text) => text.replace(/\w+-\w+/g, '<span class="whole">$&</span>');

document.head.insertAdjacentHTML("beforeend", `<style>
.thumb{display:block;width:100%;height:auto}
.thumb .mv{transform-box:fill-box;transform-origin:left bottom}
@media (hover:hover) and (prefers-reduced-motion:no-preference){
  .host:hover .mv,.host:focus-within .mv{animation:redraw .5s calc(var(--i)*32ms) cubic-bezier(.2,.8,.2,1) backwards}
}
@keyframes redraw{from{opacity:0;transform:scale(.4)}}
</style>`);
