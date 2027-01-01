// Local editorial aid. Redirect stdout to a private file outside the site build.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { languages } from "../src/i18n/languages.js";
import { profiles } from "../src/data/discovery.js";
import { getGrowingGuide } from "../src/data/guides/load.js";
import { cases, indoor } from "../tests/fixtures/doctor-cases.js";
import { assess, symptoms, context, crustLabel, unknown, sources, followUp } from "../src/doctor/guidance.js";

const read = (lang, section) => JSON.parse(readFileSync(new URL(
  `../src/i18n/catalogs/${lang}/${section}.json`, import.meta.url)));
const dictionaries = languages.map(({ code }) => code === "en" ? {} :
  Object.assign({}, ...["interface", "names", "profiles", "finder", "doctor"].map(section => read(code, section))));
const items = [];

function add(group, title, rows, links) {
  items.push({ group, title, rows, links: [...new Set(links)] });
}

for (const [label, input] of cases) {
  const answers = { ...indoor, ...input };
  const { code, matches, summary, escalation } = assess(answers, true);
  const lines = [
    ["Visible changes", answers.symptoms.map(id => symptoms[id]).join(" · ") || unknown],
    ...Object.entries(context).map(([id, field]) => [id, field.options[answers[id]] ?? unknown]),
    ...(answers.crust ? [["Deposits", crustLabel]] : []),
    ["Public notice", assess(answers, false).summary],
    ["Local outcome", summary],
    ...matches.flatMap(rule => [[rule.id, rule.title], ["Explanation", rule.explanation], ["Observation", rule.next]]),
    ...(!matches.length && code !== "rapid" ? [["Follow-up", followUp]] : []),
    ["Local referral", escalation],
  ];
  add("FloraDoctor", label, lines.map(([key, text]) => [key, ...dictionaries.map(d =>
    text.split(" · ").map(part => d[part] ?? part).join(" · "))]), matches.map(rule => sources[rule.source].url));
}

for (const { plant, taxon, evidence, traits } of profiles) {
  const guide = await getGrowingGuide(plant);
  const local = languages.map(({ code }) => code === "en" ? {} : read(code, "guide-" + plant.id));
  const translate = value => dictionaries.map((d, i) => local[i][value] ?? d[value] ?? value);
  const name = translate(plant.name);
  const links = guide.references.map(ref => ref.url);
  const rows = [["Name", ...name], ["Profile", ...translate(plant.shortDescription || plant.summary)]];
  if (plant.seoTitle) rows.push(["SEO title", ...translate(plant.seoTitle)]);
  if (plant.seoDescription) rows.push(["SEO description", ...translate(plant.seoDescription)]);
  for (const key of ["catSafety", "dogSafety", "humanToxicity", "edibility"]) {
    const values = traits[key] || ["Unknown"];
    rows.push([key, ...dictionaries.map(d => values.map(v => d[v] ?? v).join(" · "))]);
    for (const record of evidence[key] ?? []) links.push(record.source);
  }
  for (const key of ["planting", "care"]) {
    for (const [index, step] of guide[key].entries()) {
      const heading = translate(step.title);
      const body = translate(step.instruction);
      rows.push([key + " " + (index + 1), ...heading.map((title, i) => title + "\n" + body[i])]);
      if (step.note) rows.push(["Note", ...translate(step.note)]);
    }
  }
  add("Catalogue", [...name, plant.scientificName || taxon].filter(Boolean).join(" · "), rows, links);
}

// Use a script-safe data block and text nodes for catalogue and translation text.
const payload = JSON.stringify(items).replaceAll("<", "\\u003c");
const revision = execFileSync("git", ["log", "-1", "--format=%h", "--", "src"], { encoding: "utf8" }).trim();
console.log(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Floraseek · Editorial review</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:clamp(1rem,4vw,4rem);max-width:94rem;background:#f5f7ef;color:#153a2a;font:1rem/1.55 system-ui}
header{border-top:4px solid #285640;padding-block:1rem}h1,h2{font:normal clamp(1.7rem,3vw,2.65rem)/1.18 Georgia,serif;margin:.4em 0;overflow-wrap:anywhere}
h2{font-size:1.6rem}small,h3{font-size:.86rem;font-weight:650;letter-spacing:.04em}form{display:flex;flex-wrap:wrap;gap:.7rem;margin:1rem 0}
button,input,select{background:white;color:inherit;border:1px solid #63806a;padding:.6rem;min-height:2.8rem;border-radius:.3rem;font:inherit;min-width:0;max-width:100%}
select{flex:1 1 23rem}button{background:#19482f;color:white;cursor:pointer}button:disabled{background:#56645f}a{color:#1a5942;overflow-wrap:anywhere}
:focus-visible{outline:3px solid #ab510a;outline-offset:2px}article{border-top:1px solid #b7ccbd;break-inside:avoid;padding:.85rem 0}
h3{margin:0 0 .45rem;color:#415f49}section{display:grid;grid-template-columns:repeat(3,1fr);gap:1.4rem}
p{margin:.3rem 0;white-space:pre-line;overflow-wrap:anywhere}p[lang]::before{content:attr(data-label);font-size:.8em;font-weight:bold;color:#425f47;display:block;margin-bottom:.3rem}
@media(max-width:50rem){section{grid-template-columns:1fr;gap:.6rem}}@media print{form{display:none}}
</style>
<header><small>FLORASEEK · LOCAL REVIEW · SOURCE ${revision}</small><h1>Compare the three editions</h1>
<p>Review copy only. FloraDoctor explanations are restricted to local review. Unknown safety status gives no assurance of safety.</p>
<p>Use the filter to find a species or a test case. Record decisions separately. This file saves nothing.</p></header>
<main><form><input id="filter" type="search" aria-label="Filter by name or case" placeholder="Search a name or case">
<select id="items" aria-label="Plant or case"></select><button type="button" id="prev">Previous</button><button type="button" id="next">Next</button></form>
<div role="status" id="status"></div><h2 id="title"></h2><div id="rows"></div><div id="links"></div></main>
<noscript>Open the local file with JavaScript enabled to compare the translations.</noscript>
<script type="application/json" id="data">${payload}</script>
<script>
const get=id=>document.getElementById(id);
const options=JSON.parse(get("data").textContent);
const select=get("items");
const langs=${JSON.stringify(languages)};
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
function render(){
  const n=select.selectedIndex,count=select.options.length;
  get("prev").disabled=n<=0;get("next").disabled=n+1>=count;
  get("status").textContent=count?(n+1)+" of "+count:"No matches. Clear the search to restart.";
  const item=options[select.value];
  get("rows").replaceChildren();get("links").replaceChildren();get("title").textContent=item?.title||"";
  if(!item)return;
  for(const [label,...values] of item.rows){
    const row=make("article",""),cells=make("section","");
    row.append(make("h3",label),cells);
    values.forEach((value,i)=>{const p=make("p",value);p.lang=langs[i].code;p.dataset.label=langs[i].name;cells.append(p)});
    get("rows").append(row);
  }
  if(item.links.length)get("links").append(make("h2","Sources"));
  for(const url of item.links){
    if(new URL(url).protocol!=="https:")continue;
    const a=make("a",url);a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    get("links").append(a,document.createElement("br"));
  }
}
function filter(){
  select.replaceChildren();
  const term=get("filter").value.toLowerCase().trim();
  options.forEach(({group,title},i)=>{const label=group+" · "+title;
    if(label.toLowerCase().includes(term))select.add(new Option(label,i))});
  render();
}
document.querySelector("form").onsubmit=e=>e.preventDefault();
get("filter").oninput=filter;select.onchange=render;
get("prev").onclick=()=>{select.selectedIndex--;render()};
get("next").onclick=()=>{select.selectedIndex++;render()};
filter();
</script></html>`);
