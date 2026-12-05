import {campaigns, channelRegister} from "./campaigns.js";
import {defaultOptions, planSections, templates} from "./marketing.js";

const money = new Intl.NumberFormat("en-AU", {style: "currency", currency: "AUD"});
const amount = cents => money.format(cents / 100);
const form = document.querySelector("#plan-form");
const total = document.querySelector("#plan-total");
const caption = document.querySelector("#plan-caption");
const presetButtons = [...document.querySelectorAll("[data-plan]")];

let plan = "auction";
let campaignType = "residential";
let selections = defaultOptions(plan);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function setTotal() {
  const cents = planSections(plan, campaignType).flatMap(([, options]) => options)
    .reduce((sum, option) => {
      const value = option.options ? Number(selections[option.id] || 0)
        : option.required || selections[option.id] ? option.cents : 0;
      return sum + value;
    }, 0);
  total.value = amount(cents);
}

function catalogueSelect(option) {
  const select = element("select");
  select.id = option.id;
  select.name = option.id;
  option.options.forEach(([cents, label]) => select.add(new Option(label, cents)));
  const initial = selections[option.id] ?? option.options[0][0];
  select.value = initial;
  selections[option.id] = initial;
  return select;
}

function optionRow(option) {
  const row = element("div", "", "plan-row");
  const label = element("label", option.label);
  label.htmlFor = option.id;
  if (option.options) {
    row.append(label, catalogueSelect(option));
  } else {
    const input = element("input");
    input.type = "checkbox";
    input.name = input.id = option.id;
    input.checked = option.required || Boolean(selections[option.id]);
    input.disabled = option.required;
    label.prepend(input);
    row.append(label, element("span", amount(option.cents), "money"));
  }
  return row;
}

function renderPlan(focusCampaignType = false) {
  caption.textContent = templates[plan].caption;
  presetButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.plan === plan)));
  const layout = element("div", "", "plan-layout");
  for (const [group, options] of planSections(plan, campaignType)) {
    const fieldset = element("fieldset", "", "plan-group");
    fieldset.append(element("legend", group), ...options.map(optionRow));
    layout.append(fieldset);
  }

  form.replaceChildren();
  if (plan === "custom") {
    const row = element("div", "", "plan-row");
    const label = element("label", "Campaign type");
    label.htmlFor = "campaign-type";
    const select = element("select");
    select.id = select.name = "campaign-type";
    select.add(new Option("Standard residential", "residential"));
    select.add(new Option("Multi-dwelling / off-market", "special"));
    select.value = campaignType;
    row.append(label, select);
    form.append(row);
  }
  form.append(layout);
  setTotal();
  if (focusCampaignType) document.querySelector("#campaign-type").focus();
}

presetButtons.forEach(button => button.addEventListener("click", () => {
  plan = button.dataset.plan;
  campaignType = "residential";
  selections = defaultOptions(plan);
  renderPlan();
}));

form.addEventListener("change", ({target}) => {
  if (target.name === "campaign-type") {
    campaignType = target.value;
    selections = campaignType === "residential" ? defaultOptions(plan) : {boxdice: true, bidtracker: true};
    renderPlan(true);
    return;
  }
  selections[target.name] = target.type === "checkbox" ? target.checked : Number(target.value);
  if (target.name === "photo") {
    for (const id of ["drone", "dusk"]) {
      const included = id === "drone" ? target.value === "98000" : ["80000", "98000"].includes(target.value);
      const input = form.elements.namedItem(id);
      if (!input) continue;
      input.disabled = included;
      if (included) input.checked = selections[id] = false;
    }
  }
  setTotal();
});

form.addEventListener("submit", event => event.preventDefault());
document.querySelector("#print-plan").addEventListener("click", () => window.print());
renderPlan();

const dialog = document.querySelector("#sale-dialog");
const content = document.querySelector("#sale-content");
const cards = document.querySelector("#sales-grid");
const close = dialog.querySelector(".close-dialog");

function campaignImage(campaign, index, className) {
  const image = element("img", "", className);
  image.src = "assets/" + campaign.photos[index];
  image.alt = `${campaign.address}, ${campaign.suburb} — campaign photograph ${index + 1}`;
  image.loading = "lazy";
  return image;
}

function externalLink(label, href) {
  const link = element("a", label);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function leadActivity(campaign) {
  const total = campaign.leads.reduce((sum, count) => sum + count, 0);
  const activity = element("section", "", "lead-summary");
  activity.setAttribute("aria-label", "Buyer response");

  const headline = element("div", "", "lead-headline");
  headline.append(element("strong", String(total)), element("span", "Recorded buyer leads"));

  const stats = element("dl", "", "lead-stats");
  const bar = element("div", "", "lead-bar");
  bar.setAttribute("aria-hidden", "true");
  const stages = [
    ["In", "Active interest"],
    ["Maybe", "Still considering"],
    ["Out", "No longer in the running"]
  ];
  for (const [i, [label, meaning]] of stages.entries()) {
    const count = campaign.leads[i];
    const segment = element("span", "", `lead-stage lead-stage-${i}`);
    segment.style.flexGrow = count;
    if (count) bar.append(segment);
    const stat = element("div", "", `lead-stat lead-stat-${i}`);
    const term = element("dt", label);
    const value = element("dd", String(count));
    value.append(element("span", meaning));
    stat.append(term, value);
    stats.append(stat);
  }
  activity.append(headline);
  if (total) activity.append(bar);
  activity.append(stats, element("p", "Box+Dice listing snapshot · 5 December 2026", "fine"));
  if (campaign.buyerSnapshot) activity.append(element("p", campaign.buyerSnapshot, "fine"));
  return activity;
}

function channelReport(campaign) {
  const report = element("section", "", "channel-report");
  report.append(element("h3", "Channel report"), element("p",
    campaign.channelSummary ?? "The campaign summary is based on verified sale and buyer activity. A property-specific partner dispatch and feedback record is unavailable."));
  if (campaign.channelReport) {
    report.append(externalLink("Open original channel report in Dropbox ↗", campaign.channelReport));
  } else {
    report.append(externalLink("Open the archived partner register in Dropbox ↗", channelRegister),
      element("p", "The register covers the broader network. It does not record distribution for this campaign.", "fine"));
  }
  return report;
}

const salePrice = new Intl.NumberFormat("en-AU", {
  style: "currency", currency: "AUD", maximumFractionDigits: 0
});

function showCampaign(campaign) {
  const intro = element("div", "", "dialog-copy gallery-intro");
  const title = element("h2", campaign.address);
  title.id = "sale-title";
  intro.append(element("p", campaign.suburb, "eyebrow"), title, element("p", campaign.story));

  const gallery = element("div", "", "campaign-gallery");
  for (const [index] of campaign.photos.entries()) {
    const figure = element("figure");
    figure.append(campaignImage(campaign, index, "dialog-image"));
    gallery.append(figure);
  }

  const detail = element("div", "", "dialog-copy campaign-detail");
  detail.append(leadActivity(campaign), channelReport(campaign));

  const result = element("section", "", "sale-result");
  result.append(element("p", "Final sale price", "eyebrow"),
    element("strong", salePrice.format(campaign.price)),
    element("p", campaign.result), externalLink("View property record ↗", campaign.source));

  content.replaceChildren(intro, gallery, detail, result);
  dialog.showModal();
  dialog.scrollTop = 0;
  close.focus();
}

const materials = [
  ["marble", "Calacatta natural marble", "CDK Stone", "https://www.cdkstone.com.au/product/calacatta/"],
  ["oak", "European oak floorboards", "Havwoods", "https://www.havwoods.com/au/selection/oak-flooring/"],
  ["gaggenau", "Gaggenau appliances", "Gaggenau", "https://www.gaggenau.com.au/appliances/ovens/400-series"],
  ["daikin", "Daikin ducted air conditioning", "Daikin", "https://www.daikin.com.au/products/residential/ducted-system-air-conditioning/premium-inverter-ducted"],
  ["laufen", "LAUFEN tapware", "LAUFEN", "https://www.laufen.com/products/faucets/the-new-classic"],
  ["poliform", "Poliform joinery", "Poliform", "https://www.poliform.it/en/products/artex/"]
];

for (const [id, name, supplier, source] of materials) {
  const figure = element("figure", "", `material material-${id}`);
  const img = element("img");
  img.src = `assets/material-${id}.webp`;
  img.alt = name;
  img.loading = "lazy";
  const caption = element("figcaption");
  caption.append(element("strong", name), externalLink(supplier + " ↗", source));
  figure.append(img, caption);
  document.querySelector("#materials").append(figure);
}

for (const campaign of campaigns) {
  const button = element("button", "", "sale");
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  const label = element("span", "", "sale-copy");
  label.append(element("span", campaign.address, "sale-address"), element("span", campaign.suburb, "sale-suburb"),
    element("span", "View campaign ↗", "sale-action"));
  button.append(campaignImage(campaign, 0), label);
  button.addEventListener("click", () => showCampaign(campaign));
  cards.append(button);
}

close.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
