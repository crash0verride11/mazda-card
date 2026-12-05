// Renders src/mazda-card.js in headless Chromium against a mocked `hass` object
// and writes screenshots to test/output/. Exits non-zero on any page error.
//
//   npm install                       (once, installs Playwright)
//   npx playwright install chromium   (once, if Chromium isn't installed)
//   npm test
//
// Two setups are rendered:
//   full     — every optional entity configured (garage, oil and rotation helpers, distance per year),
//              with the hatch open and the rear-right tire low so alerts and diagram states show.
//   minimal  — integration entities only, no vehicle image: the card a new user gets with `type: custom:mazda-card`.
//
// Entities are mocked the way mazda_cs registers them: platform "mazda_cs", a translation_key, and a
// shared device_id. That's how the card finds them, so the mock also exercises device discovery.

const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(__dirname, "output");
fs.mkdirSync(OUT, { recursive: true });

const HA_THEME = [
  "--primary-text-color:#212121", "--secondary-text-color:#727272", "--divider-color:rgba(0,0,0,.12)",
  "--card-background-color:#fff", "--secondary-background-color:#f2f3f5", "--error-color:#db4437",
  "--warning-color:#ffa600", "--primary-color:#03a9f4",
].join(";");

// A local photo can live at test/fixtures/hero.jpg (git-ignored). Otherwise a plain gradient stands in.
const heroPath = path.join(__dirname, "fixtures/hero.jpg");
const HERO = fs.existsSync(heroPath)
  ? "data:image/jpeg;base64," + fs.readFileSync(heroPath).toString("base64")
  : "data:image/svg+xml;base64," + Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#b9c6d3"/><stop offset="1" stop-color="#55606b"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/>' +
    '<path d="M150 400c0-30 20-45 60-50l90-20c40-50 110-80 200-80 70 0 120 25 170 70l60 20c30 8 50 30 50 60v20H150z" fill="#1b1e22"/>' +
    '<circle cx="270" cy="420" r="45" fill="#2c3036"/><circle cx="610" cy="420" r="45" fill="#2c3036"/></svg>').toString("base64");

// [card key, entity_id, translation_key, state, attributes]
const DEVICE = "dev_mazda3";
const VEHICLE = [
  ["image", "image.mazda3_vehicle_image", "vehicle_image", "x", { entity_picture: "@HERO@" }],
  ["tracker", "device_tracker.mazda3_location", "location", "home", {}],
  ["lock", "lock.mazda3_lock", "lock", "unlocked", {}],
  ["flash", "button.mazda3_flash_lights", "flash_lights", "unknown", {}],
  ["flash_count", "select.mazda3_flash_light_count", "flash_light_count", "2", { options: ["2", "10", "30"] }],
  ["hazard_on", "button.mazda3_turn_on_hazard_lights", "turn_on_hazard_lights", "unknown", {}],
  ["hazard_off", "button.mazda3_turn_off_hazard_lights", "turn_off_hazard_lights", "unknown", {}],
  ["hazard_state", "binary_sensor.mazda3_hazard_lights", "hazard_lights", "off", {}],
  ["fuel_pct", "sensor.mazda3_fuel_remaining_percentage", "fuel_remaining_percentage", "84.5", { unit_of_measurement: "%" }],
  ["range", "sensor.mazda3_fuel_distance_remaining", "fuel_distance_remaining", "239.8", { unit_of_measurement: "mi" }],
  ["drive_distance", "sensor.mazda3_drive_1_distance", "drive1_distance", "3.83", { unit_of_measurement: "mi" }],
  ["drive_time", "sensor.mazda3_drive_1_drive_time", "drive1_drive_time", "13.7", { unit_of_measurement: "min" }],
  ["drive_mpg", "sensor.mazda3_drive_1_fuel_efficiency_mpg", "drive1_fuel_efficiency_mpg", "25.5", { unit_of_measurement: "MPG" }],
  ["drive_consumption", "sensor.mazda3_drive_1_fuel_consumption_gal_100mi", "drive1_fuel_consumption_gal100mi", "3.91", { unit_of_measurement: "gal/100mi" }],
  ["odometer", "sensor.mazda3_odometer", "odometer", "20960.7", { unit_of_measurement: "mi" }],
  ["tire_fl", "sensor.mazda3_front_left_tire_pressure", "front_left_tire_pressure", "36", { unit_of_measurement: "psi" }],
  ["tire_fr", "sensor.mazda3_front_right_tire_pressure", "front_right_tire_pressure", "38", { unit_of_measurement: "psi" }],
  ["tire_rl", "sensor.mazda3_rear_left_tire_pressure", "rear_left_tire_pressure", "36", { unit_of_measurement: "psi" }],
  ["tire_rr", "sensor.mazda3_rear_right_tire_pressure", "rear_right_tire_pressure", "29", { unit_of_measurement: "psi" }],
  ["tire_warn_fl", "binary_sensor.mazda3_front_left_tire_pressure_warning", "front_left_tire_pressure_warning", "off", {}],
  ["tire_warn_fr", "binary_sensor.mazda3_front_right_tire_pressure_warning", "front_right_tire_pressure_warning", "off", {}],
  ["tire_warn_rl", "binary_sensor.mazda3_rear_left_tire_pressure_warning", "rear_left_tire_pressure_warning", "off", {}],
  ["tire_warn_rr", "binary_sensor.mazda3_rear_right_tire_pressure_warning", "rear_right_tire_pressure_warning", "on", {}],
  ["tire_updated", "sensor.mazda3_tire_pressure_last_updated", "tire_pressure_timestamp", "2026-10-28T22:36:00+00:00", {}],
  ["status_updated", "sensor.mazda3_vehicle_status_last_updated", "vehicle_status_timestamp", "2026-10-28T22:41:18+00:00", {}],
  ["door_df", "binary_sensor.mazda3_driver_door", "driver_door", "off", {}],
  ["door_pf", "binary_sensor.mazda3_passenger_door", "passenger_door", "off", {}],
  ["door_dr", "binary_sensor.mazda3_rear_left_door", "rear_left_door", "off", {}],
  ["door_pr", "binary_sensor.mazda3_rear_right_door", "rear_right_door", "off", {}],
  ["hood", "binary_sensor.mazda3_hood", "hood", "off", {}],
  ["hatch", "binary_sensor.mazda3_trunk", "trunk", "on", {}],
  ["fuel_lid", "binary_sensor.mazda3_fuel_lid", "fuel_lid", "off", {}],
  ["oil_life", "sensor.mazda3_oil_life_remaining", "dr_oil_deteriorate_level", "60", { unit_of_measurement: "%" }],
  ["oil_due", "sensor.mazda3_next_oil_change_distance", "next_oil_change_distance", "6213.7", { unit_of_measurement: "mi" }],
  ["service_date", "sensor.mazda3_next_maintenance_date", "next_maintenance_date", "2026-11-04", {}],
  ["service_distance", "sensor.mazda3_next_maintenance_distance", "next_maintenance_distance", "3254.7", { unit_of_measurement: "mi" }],
  ["oil_level_warning", "binary_sensor.mazda3_oil_level_warning", "oil_level_warning", "off", {}],
  ["tpms_fault", "binary_sensor.mazda3_tire_pressure_system_fault", "tpms_system_fault", "off", {}],
  ["tpms_battery", "binary_sensor.mazda3_tire_pressure_battery", "tpms_battery_warning", "off", {}],
];
const EXTRAS = {
  "cover.garage_door": ["closed", {}],
  "input_datetime.mazda3_last_oil_change": ["2025-10-13", {}],
  "input_number.mazda3_last_oil_mileage": ["15602.0", {}],
  "input_datetime.last_tire_rotation": ["2025-10-13", {}],
  "sensor.miles_per_year": ["7266", {}],
  "light.garage_lights": ["on", { friendly_name: "Garage Lights", icon: "mdi:led-strip-variant" }],
};
const FULL_CONFIG = {
  name: "My Mazda3", recommended_psi: 36, garage: "cover.garage_door",
  oil_change_date: "input_datetime.mazda3_last_oil_change", oil_change_odometer: "input_number.mazda3_last_oil_mileage",
  tire_rotation_date: "input_datetime.last_tire_rotation", miles_per_year: "sensor.miles_per_year",
  status_entity: "light.garage_lights",
};

const DARK_THEME = [
  "--primary-text-color:#e1e1e1", "--secondary-text-color:#9b9b9b", "--divider-color:rgba(225,225,225,.12)",
  "--card-background-color:#1c1c1c", "--secondary-background-color:#282828", "--error-color:#ef5350",
  "--warning-color:#ffa600", "--primary-color:#03a9f4",
].join(";");

async function mount(browser, config, { image = true, extras = true, theme = HA_THEME, bg = "#f4f5f7" } = {}) {
  const page = await browser.newPage({ viewport: { width: 460, height: 1100 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setContent(`<body style="margin:0;padding:16px;background:${bg};${theme}">
    <script>customElements.define("ha-card", class extends HTMLElement { connectedCallback() {
      Object.assign(this.style, { display: "block", background: "var(--card-background-color)", borderRadius: "12px", border: "1px solid var(--divider-color)" }); } });
    // Stand-in for Home Assistant's <ha-state-icon>: draws the entity's icon from a small table (mdi:led-strip-variant).
    const MDI = { "mdi:led-strip-variant": "M2.95 3L2 6.91L19.34 11.25L20.29 7.34L2.95 3M6.09 6.89L4.16 6.41L4.64 4.46L6.57 4.94L6.09 6.89M9.94 7.86L8 7.38L8.5 5.42L10.42 5.91L9.94 7.86M13.8 8.82L11.87 8.34L12.35 6.39L14.27 6.87L13.8 8.82M17.65 9.79L15.72 9.31L16.2 7.35L18.13 7.84L17.65 9.79M4.66 12.75L3.71 16.66L21.05 21L22 17.1L4.66 12.75M7.8 16.65L5.88 16.16L6.35 14.21L8.28 14.69L7.8 16.65M11.65 17.61L9.73 17.13L10.2 15.18L12.13 15.66L11.65 17.61M15.5 18.58L13.58 18.09L14.06 16.14L16 16.62L15.5 18.58M19.36 19.54L17.43 19.06L17.91 17.11L19.84 17.59L19.36 19.54M6.25 12.11L11 10.2L17.75 11.89L13 13.8L6.25 12.11Z" };
    customElements.define("ha-state-icon", class extends HTMLElement { set stateObj(s) {
      const d = MDI[s.attributes.icon] || "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z";
      this.innerHTML = '<svg viewBox="0 0 24 24" style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)"><path fill="currentColor" d="' + d + '"/></svg>'; } });</script>
    <div id="w" style="width:420px"></div></body>`);
  await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, "src/mazda-card.js"), "utf8") });

  await page.evaluate(({ vehicle, extras, device, hero, config }) => {
    const states = {}, entities = {};
    vehicle.forEach(([, id, tk, state, attrs]) => {
      states[id] = { entity_id: id, state, attributes: JSON.parse(JSON.stringify(attrs).replace("@HERO@", hero)) };
      entities[id] = { entity_id: id, device_id: device, platform: "mazda_cs", translation_key: tk };
    });
    Object.entries(extras).forEach(([id, [state, attributes]]) => { states[id] = { entity_id: id, state, attributes }; entities[id] = { entity_id: id }; });
    const now = Date.now();
    window.serviceCalls = [];
    window.hass = {
      states, entities, language: "en", locale: { language: "en-US" },
      devices: { [device]: { id: device, name: "Mazda3", name_by_user: null } },
      callService: (domain, service, data) => { window.serviceCalls.push(`${domain}.${service} ${JSON.stringify(data)}`); return Promise.resolve(); },
      // Fake recorder/statistics_during_period: smooth curves so charts and ticks are visible.
      callWS: async (msg) => {
        const out = {};
        msg.statistic_ids.forEach((id, k) => {
          const step = msg.period === "week" ? 6048e5 : msg.period === "day" ? 864e5 : 36e5;
          const n = msg.period === "week" ? 54 : msg.period === "day" ? (msg.statistic_ids.length > 1 ? 30 : 21) : 504;
          out[id] = Array.from({ length: n }, (_, i) => {
            const all = { mean: 34 + Math.sin(i / 3 + k) * 2.5, state: 15000 + i * 110 + Math.sin(i) * 40, max: 15000 + i * 110, change: 10 + Math.abs(Math.sin(i)) * 30 };
            return { start: now - (n - i) * step, ...Object.fromEntries(msg.types.filter((t) => t in all).map((t) => [t, all[t]])) };
          });
        });
        return out;
      },
    };
    const card = document.createElement("mazda-card");
    card.setConfig(config);
    document.getElementById("w").appendChild(card);
    card.hass = window.hass;
    window.card = card;
  }, {
    vehicle: image ? VEHICLE : VEHICLE.filter(([k]) => k !== "image"),
    extras: extras ? EXTRAS : {}, device: DEVICE, hero: HERO, config,
  });
  await page.waitForTimeout(300);
  return { page, errors };
}

async function run(browser, label, config, opts) {
  const { page, errors } = await mount(browser, config, opts);

  const shot = (name) => page.screenshot({ path: path.join(OUT, `${label}-${name}.png`), fullPage: true });
  const click = (sel) => page.evaluate((s) => window.card.shadowRoot.querySelector(s).click(), sel);
  const height = (sel) => page.evaluate((s) => window.card.shadowRoot.querySelector(s).offsetHeight, sel);

  await shot("status");
  const chipText = () => page.evaluate(() => { const c = window.card.shadowRoot.querySelector(".stat"); return c.hidden ? "hidden" : c.textContent; });
  const chipState = await chipText();
  await page.evaluate((cfg) => { window.card.setConfig({ ...cfg, status_show_name: true }); window.card.hass = window.hass; }, config);
  const chipName = await chipText();
  await page.evaluate((cfg) => { window.card.setConfig(cfg); window.card.hass = window.hass; }, config);
  console.log(`${label} status chip: "${chipState}", with status_show_name: "${chipName}"`);
  const statusH = await height(".vstatus");
  await click(".ctab[data-v=details]"); await page.waitForTimeout(400);
  await shot("details-odometer");
  const trendState = () => page.evaluate(() => { const r = window.card.shadowRoot, c = r.querySelector(".chart.trendable");
    return c ? `${r.querySelectorAll(".chart .trend").length} line, ${getComputedStyle(r.querySelector(".chart .trend")).display}, pressed=${c.getAttribute("aria-pressed")}` : "no trend chart"; });
  const trendLog = [await trendState()];
  await click(".chart.trendable"); trendLog.push(await trendState()); await shot("details-odometer-notrend");
  await click(".chart.trendable"); trendLog.push(await trendState());
  console.log(`${label} trend: ${trendLog.join(" -> ")}`);
  const detailsH = await height(".vdetails");
  await click('[data-r="21"]'); await page.waitForTimeout(300);
  await shot("details-odometer-21d");
  // Click every history figure that has an entity and record which more-info it opens.
  const taps = async () => page.evaluate(() => {
    const r = window.card.shadowRoot, got = [];
    const on = (e) => got.push(e.detail.entityId);
    window.card.addEventListener("hass-more-info", on);
    const figs = [...r.querySelectorAll(".kv > div")].map((d) => { if (d.dataset.k) d.click(); return `${d.querySelector("span").textContent}${d.dataset.k ? "" : " (no tap)"}`; });
    window.card.removeEventListener("hass-more-info", on);
    return figs.map((f, i) => f.endsWith("(no tap)") ? f : `${f} -> ${got.shift()}`).join(", ");
  });
  const tapLog = [`odo: ${await taps()}`];
  for (const t of ["trip", "fuel", "tire"]) { await click(`.tab[data-t=${t}]`); await page.waitForTimeout(300); await shot(`details-${t}`); tapLog.push(`${t}: ${await taps()}`); }
  console.log(`${label} taps\n  ${tapLog.join("\n  ")}`);
  await click(".ctab[data-v=status]"); await click(".c-flash"); await page.waitForTimeout(500);
  await shot("status-flash-picker");
  await page.keyboard.press("Escape"); await click(".ctab[data-v=details]"); await page.waitForTimeout(300);
  if (!(await page.evaluate(() => window.card.shadowRoot.querySelector(".logbtn").hidden))) {
    await click(".logbtn"); await page.waitForTimeout(250); await shot("details-oil-confirm");
  }
  console.log(`${label}: Status ${statusH}px, Details ${detailsH}px`);
  await page.close();
  return errors.map((e) => `${label}: ${e}`);
}

// `npm run readme-images`: Status (diagram pane) and Details side by side, light and dark, into docs/images/.
async function readmeImages(browser) {
  const imgDir = path.join(ROOT, "docs/images");
  fs.mkdirSync(imgDir, { recursive: true });
  for (const [name, theme, bg] of [["preview-light", HA_THEME, "#f4f5f7"], ["preview-dark", DARK_THEME, "#111111"]]) {
    const shots = [];
    for (const view of ["status", "details"]) {
      const { page } = await mount(browser, FULL_CONFIG, { theme, bg });
      await page.evaluate(() => { const c = window.card.shadowRoot.querySelector(".carousel"); c.style.scrollBehavior = "auto"; c.scrollLeft = c.clientWidth; });
      if (view === "details") await page.evaluate(() => window.card.shadowRoot.querySelector(".ctab[data-v=details]").click());
      await page.waitForTimeout(500);
      shots.push((await page.locator("mazda-card").screenshot()).toString("base64"));
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;padding:24px;background:${bg};display:flex;gap:24px;align-items:flex-start;width:max-content">
      ${shots.map((b) => `<img src="data:image/png;base64,${b}" style="width:420px">`).join("")}</body>`);
    await page.screenshot({ path: path.join(imgDir, `${name}.png`), fullPage: true });
    await page.close();
  }
  console.log("README images written to docs/images/.");
}

(async () => {
  const browser = await chromium.launch();
  if (process.argv.includes("--readme")) { await readmeImages(browser); await browser.close(); return; }
  const errors = [
    ...(await run(browser, "full", FULL_CONFIG)),
    ...(await run(browser, "minimal", {}, { image: false, extras: false })),
  ];
  await browser.close();
  console.log("Screenshots in test/output/.");
  if (errors.length) { console.error("Page errors:\n" + errors.join("\n")); process.exit(1); }
})();
