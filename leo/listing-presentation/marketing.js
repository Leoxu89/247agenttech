const item = (id, label, cents, required = false) => ({id, label, cents, required});

const digital = [
  {id: "rea", label: "REA Premiere", options: [
    [441900, "Standard rate in template"], [425900, "Suburb tier · $4,259"],
    [401900, "Suburb tier · $4,019"], [381900, "Suburb tier · $3,819"], [301900, "Suburb tier · $3,019"]
  ]},
  item("suburb", "REA suburb fee", 8100, true),
  item("domain", "Domain Basic listing", 9900, true)
];

const photography = [
  {id: "photo", label: "Photography package", options: [
    [0, "Select a package"], [45000, "Basic daytime · $450"], [60000, "Essential daytime · $600"],
    [80000, "Premium dusk · $800"], [98000, "Prestige dusk + drone · $980"]
  ]},
  item("drone", "Standalone drone package", 45000),
  item("dusk", "Add-on dusk session", 12000),
  {id: "video", label: "Property video", options: [
    [0, "No video"], [65000, "Standard · $650"], [95000, "Luxury · $950"], [148500, "Prestige · $1,485"]
  ]},
  {id: "copy", label: "Copywriting", options: [[0, "No copywriting"], [11000, "Offsite · $110"], [19000, "Property copy · $190"]]}
];

const signage = [
  {id: "board", label: "Signboard", options: [[0, "No board"], [15950, "6×4 stock board · $159.50"],
    [24750, "4×6 photo/text · $247.50"], [36850, "6×8 photo/text · $368.50"],
    [61050, "10×8 photo/text · $610.50"], [28500, "6×4 commercial · $285"]]},
  item("light", "Solar light", 12100),
  item("overlay", "Additional overlay / name plate", 2200),
  item("graffiti", "Graffiti removal", 6600),
  item("pointer", "Pointer board", 6600),
  {id: "brochures", label: "Brochures", options: [
    [0, "No brochures"], [7000, "A4 laminated 2pp × 50 · $70"], [7200, "Landscape 2pp × 50 · $72"],
    [14400, "Landscape 2pp × 100 · $144"], [12100, "Landscape 4pp × 50 · $121"],
    [24200, "Landscape 4pp × 100 · $242"]
  ]}
];

const services = [
  item("hq", "HQ campaign and production services", 65500, true),
  item("auctioneer", "Auctioneer", 77000),
  item("boards-auction", "Auction-day service · 3 boards", 6600)
];

export const templates = {
  auction: {label: "Standard house auction", caption: "Includes the auctioneer, auction-day boards and the standard house marketing package."},
  private: {label: "Standard house private sale", caption: "Includes the standard house marketing package for a private-sale campaign."},
  custom: {label: "Tailored marketing", caption: "Start with a residential campaign or price the office’s separate multi-dwelling / off-market services."}
};

export function planSections(plan, campaignType) {
  const advanced = plan === "custom";
  if (advanced && campaignType === "special") {
    return [
      ["Campaign services", [
        item("boxdice", "Box+Dice and First AML", 28950),
        item("bidtracker", "Bidtracker / Real Time Agent", 5500)
      ]],
      ["Photography and copy", photography],
      ["Signage and print", signage],
      ["Additional digital marketing", digital.map(option => {
        if (option.id === "rea") return {...option, options: [[0, "No REA listing"], ...option.options]};
        return {...option, required: false};
      })]
    ];
  }
  return [
    ["Digital media", digital],
    ["Photography and copy", advanced ? photography : photography.filter(option => ["photo", "copy"].includes(option.id))],
    ["Signage and print", advanced ? signage : signage.filter(option => ["board", "pointer", "brochures"].includes(option.id))],
    ["Campaign services", services]
  ];
}

export function defaultOptions(plan) {
  if (plan === "custom") return {rea: 441900};
  return {rea: 441900, photo: 80000, copy: 19000, board: 36850, pointer: true, brochures: 7000,
    auctioneer: plan === "auction", "boards-auction": plan === "auction"};
}
