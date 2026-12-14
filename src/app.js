import { matches, needsCheck, swatch } from "./paint.js";

const $ = selector => document.querySelector(selector);
const fields = ["search", "make", "finish", "status"].map(id => $(`#${id}`));
const grid = $("#paint-grid");
const message = $("#message");
const pagination = $(".pagination");
const pageSize = 24;
let paints = [];
let filtered = [];
let page = 1;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function addOptions(select, values) {
  [...new Set(values)].sort((a, b) => a.localeCompare(b)).forEach(value => {
    const option = element("option", "", value);
    option.value = value;
    select.append(option);
  });
}

function recipe(values, title) {
  const section = element("div", "recipe");
  section.append(element("div", "recipe-title", title));
  const items = element("div", "recipe-values");
  ["HUE", "SATURATION", "BRIGHTNESS"].forEach((label, index) => {
    const item = element("div", "recipe-value");
    item.append(element("span", "", label), element("strong", "", values[index].trim() || "—"));
    items.append(item);
  });
  section.append(items);
  return section;
}

function card(row) {
  const [make, name, finish] = row;
  const article = element("article", "paint-card");
  const top = element("div", "card-top");
  const sample = element("div", "swatch");
  const color = swatch(row);
  if (color) sample.style.backgroundColor = color;
  else sample.classList.add("unknown");
  sample.setAttribute("aria-label", color ? "Approximate colour preview" : "Colour preview unavailable");
  const titles = element("div", "card-titles");
  titles.append(element("div", "make-name", make), element("h3", "", name));
  top.append(sample, titles);
  const tags = element("div", "tags");
  tags.append(element("span", "tag", finish));
  if (needsCheck(row)) tags.append(element("span", "tag warning", "CHECK RECIPE"));
  article.append(top, tags, recipe(row.slice(3, 6), "BASE COLOUR"));
  if (row.slice(6, 9).some(value => value.trim()) || /metal\s*flake|two[\s-]*tone/i.test(finish)) {
    article.append(recipe(row.slice(6, 9), "SECOND COLOUR"));
  }
  if (row[9].trim() || row[10].trim()) article.append(element("p", "note", [row[9], row[10]].filter(value => value.trim()).join(" · ")));
  return article;
}

function render() {
  const pages = Math.ceil(filtered.length / pageSize);
  page = Math.max(1, Math.min(page, pages || 1));
  $("#result-count").textContent = `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "PAINT" : "PAINTS"} FOUND`;
  grid.replaceChildren(...filtered.slice((page - 1) * pageSize, page * pageSize).map(card));
  message.hidden = filtered.length !== 0;
  message.textContent = "No paints found. Try a different search or reset your filters.";
  pagination.hidden = pages <= 1;
  $("#page-info").textContent = `PAGE ${page} OF ${pages}`;
  $("#prev").disabled = page === 1;
  $("#next").disabled = page === pages;
}

function applyFilters() {
  const [query, make, finish, status] = fields.map(field => field.value);
  filtered = paints.filter(row => matches(row, { query, make, finish, status }));
  page = 1;
  render();
}

fields.forEach(field => field.addEventListener(field === fields[0] ? "input" : "change", applyFilters));
$("#reset").addEventListener("click", () => {
  fields.forEach(field => { field.value = ""; });
  applyFilters();
});
for (const [selector, increment] of [["#prev", -1], ["#next", 1]]) {
  $(selector).addEventListener("click", () => {
    page += increment;
    render();
    $("#explore").scrollIntoView({ behavior: "smooth" });
  });
}

async function load() {
  try {
    const response = await fetch("data/paints.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    paints = await response.json();
    addOptions(fields[1], paints.map(row => row[0]));
    addOptions(fields[2], paints.map(row => row[2]));
    $("#total-count").textContent = paints.length.toLocaleString();
    applyFilters();
  } catch (error) {
    $("#result-count").textContent = "COULDN'T LOAD PAINTS";
    message.hidden = false;
    message.textContent = `The collection could not be loaded (${error.message}). Please reload the page or run the site using a local web server.`;
  }
}
load();
