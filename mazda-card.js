/*
 * mazda-card — Home Assistant Lovelace card for Mazda vehicles on the mazda_cs integration
 * (https://github.com/crash0verride11/home-assistant-mazda). Single file, no dependencies.
 */
const MC_VERSION = "0.1.0";

// Card key -> [entity domain, mazda_cs translation_key, entity_id suffix fallback].
// Entities are found on the vehicle's device by translation_key, so they work whatever the
// vehicle nickname or Home Assistant language. The suffix is only a fallback for renamed setups.
const MC_KEYS = {
  image: ["image", "vehicle_image"],
  tracker: ["device_tracker", "location"],
  lock: ["lock", "lock"],
  flash: ["button", "flash_lights"],
  flash_count: ["select", "flash_light_count"],
  hazard_on: ["button", "turn_on_hazard_lights"],
  hazard_off: ["button", "turn_off_hazard_lights"],
  hazard_state: ["binary_sensor", "hazard_lights"],
  fuel_pct: ["sensor", "fuel_remaining_percentage"],
  range: ["sensor", "fuel_distance_remaining"],
  drive_distance: ["sensor", "drive1_distance", "drive_1_distance"],
  drive_time: ["sensor", "drive1_drive_time", "drive_1_drive_time"],
  drive_mpg: ["sensor", "drive1_fuel_efficiency_mpg", "drive_1_fuel_efficiency_mpg"],
  drive_consumption: ["sensor", "drive1_fuel_consumption_gal100mi", "drive_1_fuel_consumption_gal_100mi"],
  odometer: ["sensor", "odometer"],
  tire_fl: ["sensor", "front_left_tire_pressure"],
  tire_fr: ["sensor", "front_right_tire_pressure"],
  tire_rl: ["sensor", "rear_left_tire_pressure"],
  tire_rr: ["sensor", "rear_right_tire_pressure"],
  tire_warn_fl: ["binary_sensor", "front_left_tire_pressure_warning"],
  tire_warn_fr: ["binary_sensor", "front_right_tire_pressure_warning"],
  tire_warn_rl: ["binary_sensor", "rear_left_tire_pressure_warning"],
  tire_warn_rr: ["binary_sensor", "rear_right_tire_pressure_warning"],
  tire_updated: ["sensor", "tire_pressure_timestamp", "tire_pressure_last_updated"],
  status_updated: ["sensor", "vehicle_status_timestamp", "vehicle_status_last_updated"],
  door_df: ["binary_sensor", "driver_door"],
  door_pf: ["binary_sensor", "passenger_door"],
  door_dr: ["binary_sensor", "rear_left_door"],
  door_pr: ["binary_sensor", "rear_right_door"],
  hood: ["binary_sensor", "hood"],
  hatch: ["binary_sensor", "trunk"],
  fuel_lid: ["binary_sensor", "fuel_lid"],
  oil_life: ["sensor", "dr_oil_deteriorate_level", "oil_health"],
  oil_due: ["sensor", "next_oil_change_distance"],
  service_date: ["sensor", "next_maintenance_date"],
  service_distance: ["sensor", "next_maintenance_distance"],
  oil_level_warning: ["binary_sensor", "oil_level_warning"],
  oil_deterioration_warning: ["binary_sensor", "oil_deteriorate_warning", "oil_deterioration_warning"],
  brake_warning: ["binary_sensor", "brake_oil_level_warning"],
  lights_problem: ["binary_sensor", "health_lights_problem", "lights_problem"],
  exterior_lights_warning: ["binary_sensor", "tns_lamp", "exterior_lights_warning"],
  tpms_fault: ["binary_sensor", "tpms_system_fault", "tire_pressure_system_fault"],
  tpms_battery: ["binary_sensor", "tpms_battery_warning", "tire_pressure_battery"],
};
// Optional entities that don't come from the integration. Each feature hides itself when its entity isn't set.
const MC_EXTRAS = {
  garage: "cover",
  oil_change_date: "input_datetime",
  oil_change_odometer: "input_number",
  tire_rotation_date: "input_datetime",
  miles_per_year: "sensor",
  status_entity: "any",
};
const MC_BY_TK = Object.fromEntries(Object.entries(MC_KEYS).map(([k, [dom, tk]]) => [`${dom}/${tk}`, k]));

const MC_ICON = {
  lock: "M12 17a2 2 0 0 0 2-2 2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2m6-9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h1V6a5 5 0 0 1 5-5 5 5 0 0 1 5 5v2h1m-6-5a3 3 0 0 0-3 3v2h6V6a3 3 0 0 0-3-3z",
  unlock: "M18 8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h9V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3H7a5 5 0 0 1 5-5 5 5 0 0 1 5 5v2h1m-6 9a2 2 0 0 0 2-2 2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2z",
  flash: "M13 4.8C9 4.8 9 19.2 13 19.2C17 19.2 22 16.8 22 12C22 7.2 17 4.8 13 4.8M13.1 17.2C12.7 16.5 12 14.9 12 12C12 9.1 12.7 7.5 13.1 6.8C16 6.9 20 8.7 20 12C20 15.3 16 17.1 13.1 17.2M2 5H9.5C9.3 5.4 9 5.8 8.9 6.4C8.8 6.6 8.8 6.8 8.7 7H2V5M8 11H2V9H8.2C8.1 9.6 8.1 10.3 8 11M8.7 17C8.8 17.2 8.8 17.4 8.9 17.6C9.1 18.2 9.3 18.6 9.5 19H2V17H8.7M8.2 15H2V13H8C8.1 13.7 8.1 14.4 8.2 15Z",
  hazard: "M12 2 1 21h22L12 2zm0 4.8L19.5 19h-15L12 6.8zM11 10v4h2v-4zm0 6v2h2v-2z",
  garage: "M22 9v11h-2v-9H4v9H2V9l10-4 10 4m-3 3H5v2h14v-2m0 3H5v2h14v-2m0 3H5v2h14v-2z",
  garageOpen: "M22 9v11h-2v-9H4v9H2V9l10-4 10 4m-3 3H5v2h14v-2z",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  away: "M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7m0 9.5A2.5 2.5 0 0 1 9.5 9 2.5 2.5 0 0 1 12 6.5 2.5 2.5 0 0 1 14.5 9a2.5 2.5 0 0 1-2.5 2.5z",
  alert: "M12 2 1 21h22L12 2zm-1 7h2v6h-2zm0 8h2v2h-2z",
  oil: "M22,12.5C22,12.5 24,14.67 24,16A2,2 0 0,1 22,18A2,2 0 0,1 20,16C20,14.67 22,12.5 22,12.5M6,6H10A1,1 0 0,1 11,7A1,1 0 0,1 10,8H9V10H11C11.74,10 12.39,10.4 12.73,11L19.24,7.24L22.5,9.13C23,9.4 23.14,10 22.87,10.5C22.59,10.97 22,11.14 21.5,10.86L19.4,9.65L15.75,15.97C15.41,16.58 14.75,17 14,17H5A2,2 0 0,1 3,15V12A2,2 0 0,1 5,10H7V8H6A1,1 0 0,1 5,7A1,1 0 0,1 6,6M5,12V15H14L16.06,11.43L12.6,13.43L11.69,12H5M0.38,9.21L2.09,7.5C2.5,7.11 3.11,7.11 3.5,7.5C3.89,7.89 3.89,8.5 3.5,8.91L1.79,10.62C1.4,11 0.77,11 0.38,10.62C0,10.23 0,9.6 0.38,9.21Z", // mdi:oil
};
const svgI = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;

const MC_CSS = `
:host{--mc-fg:var(--primary-text-color);--mc-muted:var(--secondary-text-color);--mc-line:var(--divider-color);
 --mc-card:var(--ha-card-background,var(--card-background-color,#fff));--mc-sunk:var(--secondary-background-color);
 --mc-crit:var(--error-color,#db4437);--mc-warn:var(--warning-color,#ffa600);--mc-accent:var(--primary-color);
 --mc-crit-t:color-mix(in srgb,var(--mc-crit) 78%,var(--mc-fg));--mc-warn-t:color-mix(in srgb,var(--mc-warn) 68%,var(--mc-fg));
 --mc-crit-soft:color-mix(in srgb,var(--mc-crit) 13%,transparent);--mc-warn-soft:color-mix(in srgb,var(--mc-warn) 17%,transparent);
 --mc-tick-strong:color-mix(in srgb,var(--mc-fg) 35%,transparent);--mc-on:var(--state-light-active-color,#ffc107);
 --mc-body:var(--mazda-card-body-color,#1b1e22);--mc-glass:#5d6873;--mc-wheel:#8a929b;--mc-rim:color-mix(in srgb,var(--mc-fg) 30%,transparent);
 font-family:var(--ha-font-family-body,Roboto,Noto,sans-serif)}
ha-card{overflow:hidden;padding:0;color:var(--mc-fg)}
*{box-sizing:border-box}
button{font:inherit;color:inherit}
button:focus-visible,.carousel:focus-visible{outline:2px solid var(--mc-accent);outline-offset:-2px}
.tap{cursor:pointer}
.tap:focus-visible{outline:2px solid var(--mc-accent);outline-offset:3px}
@media (hover:hover){.tap:hover{opacity:.7}}
.zone{padding:16px 18px;border-top:1px solid var(--mc-line)}
.lbl{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mc-muted);font-weight:500}
.meta{font-size:12px;color:var(--mc-muted)}
.num{display:flex;align-items:baseline;gap:3px}
.num b{font-weight:400;font-size:32px;line-height:1;font-variant-numeric:tabular-nums;color:var(--mc-fg)}
.num span{font-size:14px;color:var(--mc-muted)}

/* hero carousel */
.viz{position:relative}
.carousel{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;aspect-ratio:4/3;width:100%}
.carousel::-webkit-scrollbar{display:none}
.pane{flex:0 0 100%;scroll-snap-align:center;min-width:0;position:relative}
.hero{background:var(--mc-sunk)}
.hero img{width:100%;height:100%;object-fit:cover;display:block}
.hero::after{content:"";position:absolute;inset:auto 0 0 0;height:20%;background:linear-gradient(to bottom,transparent,var(--mc-card));pointer-events:none}
.dots{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:6px;padding:5px 8px;border-radius:999px;
 background:color-mix(in srgb,var(--mc-card) 72%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);z-index:2}
.dots button{width:8px;height:8px;border-radius:50%;border:0;padding:0;background:transparent;box-shadow:inset 0 0 0 1.5px var(--mc-muted);cursor:pointer}
.dots button[aria-current="true"]{width:18px;border-radius:4px;background:var(--mc-fg);box-shadow:none}
.statpane{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto 1fr 1fr;gap:0 8px;padding:12px 18px 44px}
.statpane .note{grid-column:1/4;grid-row:1;text-align:center;font-size:12px;color:var(--mc-muted);padding-bottom:4px}
.carwrap{grid-column:2;grid-row:2/4;min-height:0;display:grid;place-items:center}
.carwrap svg{height:82%;width:auto;display:block}
.tire{display:grid;align-self:center}
.tire.l{grid-column:1;text-align:left}.tire.r{grid-column:3;text-align:right}
.t-fl,.t-fr{grid-row:2}.t-rl,.t-rr{grid-row:3}
.tire .p{font-size:11px;color:var(--mc-muted);letter-spacing:.06em;text-transform:uppercase;font-weight:500}
.tire .v{font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums}
.tire .v small{font-size:12px;color:var(--mc-muted);margin-left:2px}
.tire.low .v{color:var(--mc-warn-t)}
.car .bodyp{fill:var(--mc-body);stroke:var(--mc-rim);stroke-width:1.2}
.car .glass{fill:var(--mc-glass)}
.car .grille{fill:#0b0c0e}.car .lamp{fill:#3b434b}.car .drl{fill:none;stroke:#eef2f5;stroke-width:.8;stroke-linecap:round}.car .tail{fill:#6e2328}
.car .wheel{fill:var(--mc-wheel)}.car .wheel.low{fill:var(--mc-warn)}
.car .panel{fill:transparent}.car .panel.open{fill:var(--mc-crit)}
.car .swing{stroke:var(--mc-crit);stroke-width:4;stroke-linecap:round;opacity:0}.car .swing.open{opacity:1}.car .mirror.open{opacity:0}
.car .seam{stroke:rgba(255,255,255,.28);stroke-width:1.2;fill:none}
.car .lid{fill:var(--mc-body);stroke:rgba(255,255,255,.35)}.car .lid.open{fill:var(--mc-crit)}

/* name row */
.namerow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 18px 12px}
.vname{margin:0;font-weight:400;font-size:30px;line-height:1;letter-spacing:.05em}
.loc{display:inline-flex;align-items:center;gap:6px;padding:6px 0 6px 14px;border-left:1px solid var(--mc-line);font-size:13px;font-weight:500;white-space:nowrap}
.loc svg{width:15px;height:15px}
.chips{display:flex;align-items:center;min-width:0}
.stat{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-left:1px solid var(--mc-line);font-size:13px;font-weight:500;white-space:nowrap}
.stat ha-state-icon{--mdc-icon-size:15px;display:inline-flex}
.stat.on{color:var(--mc-on)}

/* alerts */
.alerts{display:grid;gap:3px;padding:8px 18px;background:var(--mc-crit-soft);cursor:pointer}
.alerts.w{background:var(--mc-warn-soft)}
.alerts.mixed{background:linear-gradient(90deg,var(--mc-crit-soft),var(--mc-warn-soft))}
.alert{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:500;color:var(--mc-crit-t)}
.alert.w{color:var(--mc-warn-t)}
.alert svg{width:15px;height:15px;flex:none}
.more{margin-left:auto;background:none;border:0;padding:0;font-size:12px;font-weight:500;text-decoration:underline;text-underline-offset:2px;cursor:pointer;white-space:nowrap;color:var(--mc-fg)}

/* fuel */
.fuelrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center}
.pctnum{min-width:3.6ch}
.fuelrow.low .pctnum b{color:var(--mc-warn-t)}
.gauge{display:flex;align-items:center;gap:7px}
.ef{font-size:11px;color:var(--mc-muted)}
.bar{flex:1;height:10px;background:var(--mc-sunk);position:relative;overflow:hidden}
.bar i{display:block;height:100%;background:var(--mc-accent)}
.fuelrow.low .bar i{background:var(--mc-warn)}
.qdiv{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--mc-card)}
.sub{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12.5px;color:var(--mc-muted)}
.sub b{color:var(--mc-fg);font-weight:500;font-variant-numeric:tabular-nums}

/* controls */
.ctlzone{padding:12px 18px}
.ctls{display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));position:relative}
.ctl{display:grid;justify-items:center;align-content:center;gap:6px;padding:12px 4px;border:0;border-left:1px solid var(--mc-line);background:transparent;font-size:12.5px;font-weight:500;cursor:pointer;min-height:68px}
.ctls>.ctl:first-child{border-left-color:transparent}
.ctl svg{width:24px;height:24px}
.ctl.active{background:var(--mc-crit-soft)}.ctl.active svg{color:var(--mc-crit)}
.ctl.pend,.opt,.ctls.flashing .c-flash{background:var(--mc-sunk)}
.ctl[disabled]{opacity:.45;cursor:default}
.flashopts{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));pointer-events:none}
.opt{pointer-events:auto;opacity:0;transform:translateX(40px)}
.opt b{font-size:22px;font-weight:400;line-height:1}
.ctls:not(.n3) .opt:first-child{grid-column:2}
.ctls.flashing.n3 .c-flash{opacity:0;pointer-events:none;transform:none}
.ctls.n3 .opt:first-child{border-left-color:transparent}
.ctls.flashing .ctl:not(.c-flash):not(.opt){opacity:0;pointer-events:none}
.ctls.flashing:not(.n3) .c-flash{transform:translateX(-100%);border-left-color:transparent}
.ctls.flashing .opt{opacity:1;transform:none}
@media (prefers-reduced-motion:no-preference){
 .ctl{transition:transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s,background .2s}
 .ctls.flashing .opt:nth-child(2){transition-delay:.04s}.ctls.flashing .opt:nth-child(3){transition-delay:.08s}
 .panel,.swing,.wheel,.lid,.mirror,.bar i{transition:all .25s}}

/* details */
.maint{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));row-gap:14px;align-items:center}
.oil,.oilside{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:center;padding-right:14px}
.oil{grid-area:1/1}.svc{grid-area:1/2}.oilside{grid-area:2/1}.rot{grid-area:2/2}
.ring{position:relative;width:64px;height:64px}
.ring svg{width:64px;height:64px;transform:rotate(-90deg);display:block}
.ring .t{position:absolute;inset:0;display:grid;place-items:center;text-align:center;line-height:1}
.ring .t b{font-size:18px;font-weight:400;font-variant-numeric:tabular-nums}
.ring .t span{display:block;font-size:9.5px;color:var(--mc-muted);margin-top:2px;text-transform:uppercase;letter-spacing:.06em}
.oiltxt{display:grid;gap:3px;min-width:0}
.logbtn{width:64px;min-height:64px;align-self:stretch;display:grid;justify-items:center;align-content:center;gap:6px;padding:0;border:0;border-right:1px solid var(--mc-line);background:transparent;font-size:12.5px;font-weight:500;cursor:pointer}
.logbtn svg{width:24px;height:24px}
.logbtn.confirm{background:var(--mc-sunk)}
.svctile,.lastoil{display:grid;gap:3px;align-content:center;min-width:0}
.lastoil{grid-column:2}
.lastoil b{white-space:nowrap}
.svctile{align-self:stretch;border-left:1px solid var(--mc-line);padding:4px 0 4px 14px}
.svctile b,.lastoil b{font-size:21px;font-weight:400;line-height:1.05;font-variant-numeric:tabular-nums}
.svctile.soon b,.svctile.soon .lbl{color:var(--mc-warn-t)}
.oil.soon .oiltxt .num b,.oil.soon .oiltxt .lbl{color:var(--mc-warn-t)}
.tabs{display:flex;gap:4px;background:var(--mc-sunk);padding:3px}
.tab{flex:1;font-size:12.5px;font-weight:500;padding:6px 0;border:0;background:transparent;color:var(--mc-muted);cursor:pointer}
.tab[aria-selected="true"]{background:var(--mc-card);color:var(--mc-fg)}
.panelbox{margin-top:12px;display:grid;gap:10px}
.kv{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.kv div{padding:2px 12px;border-left:1px solid var(--mc-line);min-width:0}
.kv div:first-child{border-left:0;padding-left:0}
.kv b{display:block;font-size:20px;font-weight:400;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kv span{font-size:11px;color:var(--mc-muted)}
.kv b small{font-size:11px;color:var(--mc-muted);margin-left:3px}
.charthead{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--mc-muted)}
.seg{display:inline-flex;background:var(--mc-sunk);padding:2px;gap:2px}
.seg button{font-size:12px;font-weight:500;border:0;background:transparent;color:var(--mc-muted);padding:4px 10px;cursor:pointer}
.seg button[aria-pressed="true"]{background:var(--mc-card);color:var(--mc-fg)}
.chart{position:relative;height:240px;border:1px solid var(--mc-line);padding:8px 8px 20px 34px}
.chart .xl{bottom:5px;transform:translateX(-50%);white-space:nowrap}
.chart .xl.yr{color:var(--mc-fg);font-weight:500}
.chart svg{width:100%;height:100%;display:block;overflow:visible}
.chart.trendable{cursor:pointer}
.chart.notrend .trend{display:none}
.chart .ax{position:absolute;font-size:10px;color:var(--mc-muted);font-variant-numeric:tabular-nums;line-height:1}
.chart .empty{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:var(--mc-muted);text-align:center;padding:0 12px}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--mc-muted)}
.legend i{display:inline-block;width:10px;height:2px;vertical-align:middle;margin-right:4px}

/* footer */
.cardfoot{padding:12px 18px 14px;border-top:1px solid var(--mc-line)}
.cardtabs{display:grid;grid-template-columns:1fr 1fr;background:var(--mc-sunk);border:1px solid var(--mc-line);padding:3px;position:relative}
.cardtabs::before{content:"";position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 3px);background:var(--mc-fg);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.cardtabs.d::before{transform:translateX(100%)}
.ctab{position:relative;z-index:1;display:inline-flex;justify-content:center;align-items:center;gap:6px;background:none;border:0;padding:10px 0;font-size:14px;font-weight:500;color:var(--mc-muted);cursor:pointer}
.ctab[aria-selected="true"]{color:var(--mc-card)}
.tabdot{width:7px;height:7px;border-radius:50%;background:var(--mc-warn)}
.fresh{font-size:11.5px;color:var(--mc-muted);text-align:center;margin-top:10px}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.cardtabs::before{transition:none}}
`;

const CAR_SVG = `<svg class="car" viewBox="0 0 160 300" role="img" aria-label="Top-down view showing doors, hood, hatch, fuel lid and tires">
<rect class="wheel" data-w="fl" x="20.5" y="51" width="12" height="38" rx="3.5"/><rect class="wheel" data-w="fr" x="127.5" y="51" width="12" height="38" rx="3.5"/>
<rect class="wheel" data-w="rl" x="20.5" y="217" width="12" height="38" rx="3.5"/><rect class="wheel" data-w="rr" x="127.5" y="217" width="12" height="38" rx="3.5"/>
<path class="bodyp" d="M80 12C92 12 106 14 115 18.5C124 23 129.5 31 131.5 42C132.5 50 133 60 133 70C133 85 131.5 96 131.5 110L131.5 150C131.5 175 133.5 200 133.5 225C133.5 258 131 272 124 279C114 285 98 287 80 287C62 287 46 285 36 279C29 272 26.5 258 26.5 225C26.5 200 28.5 175 28.5 150L28.5 110C28.5 96 27 85 27 70C27 60 27.5 50 28.5 42C30.5 31 36 23 45 18.5C54 14 68 12 80 12Z"/>
<path class="bodyp mirror" data-m="df" d="M28.6 110L19 113.5C17 114.3 16.6 117.2 18.2 118.6L28.6 121Z"/><path class="bodyp mirror" data-m="pf" d="M131.4 110L141 113.5C143 114.3 143.4 117.2 141.8 118.6L131.4 121Z"/>
<path class="grille" d="M53 15.4C63 13.6 97 13.6 107 15.4L106 18C96.5 16.6 63.5 16.6 54 18Z"/>
<path class="lamp" d="M54 16.5C48.5 17.4 41 20.6 36.8 24C32.8 27.4 30.4 34 29.5 47.5C31.2 38.5 34.2 32 38.5 28C42.8 24 48.2 21.2 54.8 19.3Z M106 16.5C111.5 17.4 119 20.6 123.2 24C127.2 27.4 129.6 34 130.5 47.5C128.8 38.5 125.8 32 121.5 28C117.2 24 111.8 21.2 105.2 19.3Z"/><path class="drl" d="M52.6 18.2C46 19.8 39.6 23.4 35.8 27.4C33.4 30 32 33.2 31.2 37 M107.4 18.2C114 19.8 120.4 23.4 124.2 27.4C126.6 30 128 33.2 128.8 37"/>
<path class="tail" d="M26.7 250C27 264 30 273.5 36.5 279.2L41.5 281.2L40.4 277C34.8 272.5 31.6 263 31 250Z M133.3 250C133 264 130 273.5 123.5 279.2L118.5 281.2L119.6 277C125.2 272.5 128.4 263 129 250Z"/>
<path class="glass" d="M40 101C58 94 102 94 120 101L114.5 144C98 140.5 62 140.5 45.5 144Z"/>
<path class="glass" d="M31.5 113C37 120 42.5 130 44.5 145L44.8 159.5L31 159.5Z M31 160.5L44.8 160.5L45.2 204L31.4 196Z M128.5 113C123 120 117.5 130 115.5 145L115.2 159.5L129 159.5Z M129 160.5L115.2 160.5L114.8 204L128.6 196Z"/>
<path class="glass" d="M51 230C66 233 94 233 109 230L111.5 251C96 255 64 255 48.5 251Z"/>
<path class="seam" d="M38 31C52 25 108 25 122 31 M38 31C39 55 39.8 80 40 100 M122 31C121 55 120.2 80 120 100 M28.4 101L40 101 M131.6 101L120 101 M28.5 160L44.8 160 M131.5 160L115.2 160 M27 214L45.2 206 M133 214L114.8 206 M45.5 144C45 170 45.3 200 47 224 M114.5 144C115 170 114.7 200 113 224 M47 224C64 228.5 96 228.5 113 224 M47 224L41.5 278 M113 224L118.5 278"/>
<path class="panel" data-p="df" d="M28.4 101L40 101 44.6 145 44.8 159.5 28.5 159.5 28.5 110C28.5 105 28.45 103 28.4 101Z"/><path class="panel" data-p="dr" d="M28.5 160.5L44.8 160.5 45.2 205.5 27 213.5C27.3 196 28.5 175 28.5 160.5Z"/>
<path class="panel" data-p="pf" d="M131.6 101L120 101 115.4 145 115.2 159.5 131.5 159.5 131.5 110C131.5 105 131.55 103 131.6 101Z"/><path class="panel" data-p="pr" d="M131.5 160.5L115.2 160.5 114.8 205.5 133 213.5C132.7 196 131.5 175 131.5 160.5Z"/>
<path class="panel" data-p="hood" d="M38 31C52 25 108 25 122 31C121 55 120.2 80 120 100C102 93.5 58 93.5 40 100C39.8 80 39 55 38 31Z"/>
<path class="panel" data-p="hatch" d="M47 224C64 228.5 96 228.5 113 224L118.5 278C106 284 54 284 41.5 278Z"/>
<line class="swing" data-s="df" x1="28.4" y1="103" x2="5" y2="140"/><line class="swing" data-s="dr" x1="28.5" y1="162" x2="5" y2="199"/>
<line class="swing" data-s="pf" x1="131.6" y1="103" x2="155" y2="140"/><line class="swing" data-s="pr" x1="131.5" y1="162" x2="155" y2="199"/>
<rect class="lid" data-lid x="26.5" y="227" width="4.5" height="10" rx="1.5"/></svg>`;

let MC_LANG = "en-US";
const fmtInt = (n) => (n == null || isNaN(n) ? "—" : Math.round(n).toLocaleString(MC_LANG));
const fmt1 = (n) => (n == null || isNaN(n) ? "—" : (Math.round(n * 10) / 10).toLocaleString(MC_LANG));
const dateFmt = (d, opts) => { try { return d.toLocaleDateString(MC_LANG, opts); } catch (e) { return d.toDateString(); } };
const shortDate = (d, yr) => dateFmt(d, yr ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" });
const monthName = (d) => dateFmt(d, { month: "short" });
const parseDay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
const monthsAgo = (d) => { const m = Math.floor(dayDiff(new Date(), d) / 30.44); return m < 1 ? "This month" : `${m} mo ago`; };
const timeStr = (d) => { try { return d.toLocaleTimeString(MC_LANG, { hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

class MazdaCard extends HTMLElement {
  static getConfigElement() { return document.createElement("mazda-card-editor"); }
  static getStubConfig() { return {}; }
  setConfig(config) {
    const c = { ...(config || {}) };
    this._cfg = { service_soon_days: 14, service_soon_miles: 500, rotation_months: 6, low_fuel_pct: 25, ...c };
    this.style.setProperty("--mazda-card-body-color", this._cfg.body_color || "#1b1e22");
    this._view = "status"; this._hist = "odo"; this._odoRange = "all"; this._trend = true;
    this._pending = null; this._showAll = false; this._cache = {};
    this._e = {}; this._entsRef = null; this._sig = null;
    if (this.shadowRoot) { this._build(); if (this._hass) this.hass = this._hass; }
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  set hass(hass) {
    this._hass = hass;
    MC_LANG = (hass.locale && hass.locale.language) || hass.language || "en-US";
    if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); this._build(); }
    if (hass.entities !== this._entsRef) { this._entsRef = hass.entities; this._resolve(); }
    const sig = Object.values(this._e).map((id) => { const s = hass.states[id]; return s ? s.state + (s.attributes.entity_picture || "") : "x"; }).join("|");
    if (sig === this._sig) return;
    this._sig = sig; this._render();
  }

  // Find the vehicle device (config `device`, or the first mazda_cs vehicle) and map its entities to card keys.
  _resolve() {
    const ents = Object.values((this._hass && this._hass.entities) || {});
    let dev = this._cfg.device;
    if (!dev) { const o = ents.find((e) => e.platform === "mazda_cs" && e.translation_key === "odometer" && e.device_id) || ents.find((e) => e.platform === "mazda_cs" && e.device_id); dev = o && o.device_id; }
    this._dev = dev;
    const map = {}, mine = dev ? ents.filter((e) => e.device_id === dev && e.platform === "mazda_cs") : [];
    mine.forEach((e) => { const k = MC_BY_TK[`${e.entity_id.split(".")[0]}/${e.translation_key}`]; if (k && !map[k]) map[k] = e.entity_id; });
    Object.entries(MC_KEYS).forEach(([k, [dom, tk, suf]]) => {
      if (map[k]) return;
      const hit = mine.find((e) => e.entity_id.startsWith(dom + ".") && e.entity_id.endsWith("_" + (suf || tk)));
      if (hit) map[k] = hit.entity_id;
    });
    Object.keys(MC_EXTRAS).forEach((k) => { if (this._cfg[k]) map[k] = this._cfg[k]; });
    Object.assign(map, this._cfg.entities || {});
    this._e = map;
    const devEntry = dev && this._hass.devices && this._hass.devices[dev];
    this._name = this._cfg.name || (devEntry && (devEntry.name_by_user || devEntry.name)) || "Mazda";
    if (this.shadowRoot) this._applyLayout();
  }
  _has(k) { return !!(this._e[k] && this._hass && this._hass.states[this._e[k]]); }
  // Show or hide the parts of the card whose entities exist.
  _applyLayout() {
    const $ = (q) => this._$(q);
    $(".vname").textContent = this._name;
    $(".hero img").alt = this._name;
    const hasGar = this._has("garage");
    $(".c-gar").hidden = !hasGar;
    const ctls = $(".ctls"); ctls.style.setProperty("--cols", hasGar ? 4 : 3); ctls.classList.toggle("n3", !hasGar);
    $(".oilside").hidden = !(this._has("oil_change_date") || this._has("oil_change_odometer"));
    $(".logbtn").hidden = !this._has("oil_change_date") || !this._has("oil_change_odometer");
    $(".rot").hidden = !this._has("tire_rotation_date");
    $(".stat").hidden = !this._has("status_entity");
    $(".svc").hidden = !(this._has("service_date") || this._has("service_distance"));
    const hasImg = !!(this._hass && this._hass.states[this._e.image] && this._hass.states[this._e.image].attributes.entity_picture);
    $(".hero").hidden = !hasImg; $(".dots").hidden = !hasImg;
  }

  _s(k) { const s = this._hass && this._hass.states[this._e[k]]; return s ? s.state : undefined; }
  _n(k) { const v = parseFloat(this._s(k)); return isNaN(v) ? null : v; }
  _on(k) { return this._s(k) === "on"; }
  _u(k, d) { const s = this._hass && this._hass.states[this._e[k]]; return (s && s.attributes.unit_of_measurement) || d; }
  _$(sel) { return this.shadowRoot.querySelector(sel); }
  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => this._toast(`Couldn't reach the car: ${err.message || err}`));
  }
  _moreInfo(k) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._e[k] }, bubbles: true, composed: true })); }
  // Vehicle device page.
  _openDevice() {
    const id = this._cfg.device || this._dev;
    if (!id) return this._moreInfo("odometer");
    history.pushState(null, "", `/config/devices/device/${id}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }
  _toast(message) { this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true })); }

  _build() {
    const r = this.shadowRoot;
    r.innerHTML = `<style>${MC_CSS}</style><ha-card>
<div class="vstatus">
 <section class="viz">
  <div class="carousel" tabindex="0" aria-label="Vehicle views">
   <div class="pane hero"><img alt=""></div>
   <div class="pane statpane">
    <div class="note tnote"></div>
    <div class="tire l t-fl"><span class="p">Front left</span><span class="v"></span></div>
    <div class="tire r t-fr"><span class="p">Front right</span><span class="v"></span></div>
    <div class="tire l t-rl"><span class="p">Rear left</span><span class="v"></span></div>
    <div class="tire r t-rr"><span class="p">Rear right</span><span class="v"></span></div>
    <div class="carwrap">${CAR_SVG}</div>
   </div>
  </div>
  <div class="dots" role="group" aria-label="Choose view"><button data-i="0" aria-label="Photo" aria-current="true"></button><button data-i="1" aria-label="Status diagram" aria-current="false"></button></div>
 </section>
 <div class="namerow"><h2 class="vname"></h2><div class="chips"><span class="stat" hidden><ha-state-icon></ha-state-icon><span class="statlbl"></span></span><span class="loc"></span></div></div>
 <div class="alerts" role="status" hidden></div>
 <section class="zone">
  <div class="fuelrow">
   <div class="num pctnum"><b class="pct"></b><span>%</span></div>
   <div class="gauge"><span class="ef">E</span><div class="bar"><i class="fill"></i><span class="qdiv" style="left:25%"></span><span class="qdiv" style="left:50%"></span><span class="qdiv" style="left:75%"></span></div><span class="ef">F</span></div>
   <div class="num rngnum"><b class="rng"></b><span class="rngu"></span></div>
  </div>
  <div class="sub"><span>Last drive <b class="ldist"></b> at <b class="lmpg"></b></span><span>Odometer <b class="odo"></b></span></div>
 </section>
 <section class="zone ctlzone">
  <div class="ctls">
   <button class="ctl c-lock" type="button"></button>
   <button class="ctl c-flash" type="button" aria-expanded="false">${svgI(MC_ICON.flash)}<span class="flbl">Flash</span></button>
   <button class="ctl c-haz" type="button">${svgI(MC_ICON.hazard)}<span class="hlbl">Hazards</span></button>
   <div class="flashopts" role="group" aria-label="Flash count" hidden></div>
   <button class="ctl c-gar" type="button"></button>
  </div>
 </section>
</div>
<div class="vdetails" hidden>
 <section class="zone" style="border-top:0">
  <div class="maint">
   <div class="oil"><div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--mc-sunk)" stroke-width="7"/><circle class="oilarc" cx="32" cy="32" r="27" fill="none" stroke="var(--mc-accent)" stroke-width="7" stroke-linecap="round" stroke-dasharray="169.65"/></svg>
    <div class="t"><div><b class="oilpct"></b><span>life</span></div></div></div>
   <div class="oiltxt"><span class="lbl">Next oil change</span><div class="num"><b class="oildue"></b><span class="oildueu"></span></div></div></div>
   <div class="svctile svc"><span class="lbl">Next service</span><b class="svcv"></b><span class="meta svcm"></span></div>
   <div class="oilside"><button class="logbtn" type="button" aria-label="Log oil change">${svgI(MC_ICON.oil)}<span>Changed</span></button><div class="lastoil"><span class="lbl">Last oil change</span><b class="oillastv"></b><span class="meta oillastm"></span></div></div>
   <div class="svctile rot"><span class="lbl">Tire rotation</span><b class="rotv"></b><span class="meta rotm"></span></div>
  </div>
 </section>
 <section class="zone">
  <div class="tabs" role="tablist">
   <button class="tab" role="tab" data-t="odo">Odometer</button><button class="tab" role="tab" data-t="trip">Trips</button>
   <button class="tab" role="tab" data-t="fuel">Fuel</button><button class="tab" role="tab" data-t="tire">Tires</button>
  </div>
  <div class="panelbox" role="tabpanel"></div>
 </section>
</div>
<div class="cardfoot">
 <div class="cardtabs" role="tablist" aria-label="Card sections">
  <button class="ctab" role="tab" data-v="status" aria-selected="true">Status</button>
  <button class="ctab" role="tab" data-v="details" aria-selected="false">Details<span class="tabdot" hidden></span></button>
 </div>
 <div class="fresh"></div>
</div></ha-card>`;
    this._wire();
  }

  _wire() {
    const car = this._$(".carousel");
    const go = (i) => car.scrollTo({ left: i * car.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    this._go = go;
    const sync = () => { const i = Math.round(car.scrollLeft / Math.max(1, car.clientWidth)); this.shadowRoot.querySelectorAll(".dots button").forEach((b) => b.setAttribute("aria-current", +b.dataset.i === i)); };
    car.addEventListener("scroll", () => { clearTimeout(this._st); this._st = setTimeout(sync, 60); });
    car.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(0); });
    this.shadowRoot.querySelectorAll(".dots button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.i)));
    const tap = (el, fn) => {
      el.setAttribute("role", "button"); el.tabIndex = 0; el.classList.add("tap");
      el.addEventListener("click", fn);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
    };
    tap(this._$(".vname"), () => this._openDevice());
    tap(this._$(".loc"), () => this._moreInfo("tracker"));
    tap(this._$(".stat"), () => this._moreInfo("status_entity"));
    tap(this._$(".pctnum"), () => this._moreInfo("fuel_pct"));
    tap(this._$(".rngnum"), () => this._moreInfo("range"));
    tap(this._$(".ring"), () => this._moreInfo("oil_life"));
    tap(this._$(".oiltxt"), () => this._moreInfo("oil_due"));
    tap(this._$(".rot"), () => this._moreInfo("tire_rotation_date"));
    this._$(".alerts").addEventListener("click", (e) => { if (e.target.closest(".more")) { this._showAll = !this._showAll; this._renderAlerts(); return; } go(1); });

    this._$(".c-lock").addEventListener("click", () => {
      const st = this._s("lock");
      if (st === "locked") { if (this._pending !== "lock") return this._setPending("lock"); this._setPending(null); this._call("lock", "unlock", { entity_id: this._e.lock }); }
      else { this._setPending(null); this._call("lock", "lock", { entity_id: this._e.lock }); }
    });
    this._$(".c-haz").addEventListener("click", () => {
      if (this._on("hazard_state")) { this._setPending(null); this._call("button", "press", { entity_id: this._e.hazard_off }); return; }
      if (this._pending !== "haz") return this._setPending("haz");
      this._setPending(null); this._call("button", "press", { entity_id: this._e.hazard_on });
    });
    this._$(".c-gar").addEventListener("click", () => {
      const g = this._s("garage");
      if (g === "open" || g === "opening") { this._setPending(null); this._call("cover", "close_cover", { entity_id: this._e.garage }); return; }
      if (this._pending !== "gar") return this._setPending("gar");
      this._setPending(null); this._call("cover", "open_cover", { entity_id: this._e.garage });
    });
    this._$(".c-flash").addEventListener("click", () => {
      if (!this._has("flash_count")) { this._call("button", "press", { entity_id: this._e.flash }); return; }
      this._flashMode(!this._$(".ctls").classList.contains("flashing"));
    });
    this._$(".flashopts").addEventListener("click", async (e) => {
      const b = e.target.closest(".opt"); if (!b) return;
      this._flashMode(false);
      if (b.dataset.none != null) return;
      await this._call("select", "select_option", { entity_id: this._e.flash_count, option: b.dataset.n });
      this._call("button", "press", { entity_id: this._e.flash });
    });
    this.shadowRoot.addEventListener("keydown", (e) => { if (e.key === "Escape") this._flashMode(false); });

    this._$(".logbtn").addEventListener("click", () => {
      const b = this._$(".logbtn"), t = b.querySelector("span");
      if (!b.classList.contains("confirm")) { b.classList.add("confirm"); t.textContent = "Confirm"; clearTimeout(this._lt); this._lt = setTimeout(() => { b.classList.remove("confirm"); t.textContent = "Changed"; }, 4000); return; }
      clearTimeout(this._lt); b.classList.remove("confirm"); t.textContent = "Changed";
      const d = new Date(), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      this._call("input_datetime", "set_datetime", { entity_id: this._e.oil_change_date, date: ds });
      const odo = this._n("odometer"); if (odo != null) this._call("input_number", "set_value", { entity_id: this._e.oil_change_odometer, value: Math.round(odo) });
      this._toast("Oil change logged");
    });
    this.shadowRoot.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => { this._hist = b.dataset.t; this._renderHistory(); }));
    const pb = this._$(".panelbox");
    pb.addEventListener("click", (e) => {
      const b = e.target.closest("[data-r]"); if (b) { this._odoRange = b.dataset.r; this._renderHistory(); return; }
      const f = e.target.closest("[data-k]"); if (f) { this._moreInfo(f.dataset.k); return; }
      const c = e.target.closest(".chart.trendable"); if (c) this._toggleTrend(c);
    });
    pb.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const f = e.target.closest("[data-k]"), c = e.target.closest(".chart.trendable");
      if (f || c) e.preventDefault();
      if (f) this._moreInfo(f.dataset.k); else if (c) this._toggleTrend(c);
    });
    this.shadowRoot.querySelectorAll(".ctab").forEach((b) => b.addEventListener("click", () => {
      const vs = this._$(".vstatus"); if (!vs.hidden && vs.offsetHeight) this._statusH = vs.offsetHeight;
      this._view = b.dataset.v;
      this.shadowRoot.querySelectorAll(".ctab").forEach((x) => x.setAttribute("aria-selected", x === b));
      this._$(".cardtabs").classList.toggle("d", this._view === "details");
      this._$(".vstatus").hidden = this._view !== "status"; this._$(".vdetails").hidden = this._view !== "details";
      if (this._view === "details") this._renderHistory(); else sync();
    }));
  }

  _setPending(p) {
    this._pending = p; clearTimeout(this._pt);
    if (p) this._pt = setTimeout(() => { this._pending = null; this._renderControls(); }, 4000);
    this._renderControls();
  }
  _flashMode(on) {
    const ctls = this._$(".ctls"), fo = this._$(".flashopts");
    clearTimeout(this._ft);
    if (on) {
      const opts = (this._hass.states[this._e.flash_count] || { attributes: {} }).attributes.options || ["2", "10", "30"];
      const none = ctls.classList.contains("n3") ? `<button class="ctl opt" type="button" data-none>${svgI(MC_ICON.flash)}<span>None</span></button>` : "";
      fo.innerHTML = none + opts.slice(0, 3).map((n) => `<button class="ctl opt" type="button" data-n="${esc(n)}"><b>${esc(n)}</b>flashes</button>`).join("");
      fo.hidden = false; requestAnimationFrame(() => ctls.classList.add("flashing"));
      this._ft = setTimeout(() => this._flashMode(false), 8000);
    } else { ctls.classList.remove("flashing"); setTimeout(() => { if (!ctls.classList.contains("flashing")) fo.hidden = true; }, 300); }
    this._$(".flbl").textContent = on ? "None" : "Flash";
    this._$(".c-flash").setAttribute("aria-expanded", on);
  }

  _render() {
    if (!this._hass) return;
    const h = this._hass, e = this._e;
    // hero
    const img = h.states[e.image]; const src = img && img.attributes.entity_picture;
    const im = this._$(".hero img"); if (src && im.getAttribute("src") !== src) im.src = src;
    this._applyLayout();
    // location
    const tr = this._s("tracker");
    const zone = tr === "home" ? "Home" : tr === "not_home" ? "Away" : tr && tr !== "unavailable" && tr !== "unknown" ? tr.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "Unknown";
    this._$(".loc").innerHTML = svgI(tr === "home" ? MC_ICON.home : MC_ICON.away) + zone;
    // status chip: any entity, with Home Assistant's own icon for it; yellow when on.
    // The label is the state (HA's own wording, e.g. On/Off), or the entity's name with status_show_name.
    const se = h.states[e.status_entity];
    if (se) {
      const chip = this._$(".stat"), ic = chip.querySelector("ha-state-icon");
      ic.hass = h; ic.stateObj = se;
      this._$(".statlbl").textContent = this._cfg.status_show_name ? se.attributes.friendly_name || se.entity_id
        : h.formatEntityState ? h.formatEntityState(se) : se.state.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      chip.classList.toggle("on", se.state === "on");
    }
    // tires
    const low = {};
    ["fl", "fr", "rl", "rr"].forEach((k) => {
      // The car's own low-pressure warning decides; without one, fall back to 4 under the recommended pressure.
      const v = this._n("tire_" + k), rp = this._cfg.recommended_psi;
      low[k] = this._has("tire_warn_" + k) ? this._on("tire_warn_" + k) : v != null && rp != null && v < rp - 4;
      const el = this._$(".t-" + k); el.classList.toggle("low", low[k]);
      el.querySelector(".v").innerHTML = `${v == null ? "—" : Math.round(v)}<small>${this._u("tire_" + k, "psi")}</small>`;
      this._$(`[data-w="${k}"]`).classList.toggle("low", low[k]);
    });
    this._low = low;
    const tu = this._s("tire_updated"); const tud = tu && !isNaN(Date.parse(tu)) ? new Date(tu) : null;
    const rec = this._cfg.recommended_psi != null ? `Recommended ${this._cfg.recommended_psi} ${this._u("tire_fl", "psi")}` : "";
    this._$(".tnote").textContent = [tud ? "Tire pressures read " + shortDate(tud) : "", rec].filter(Boolean).join(" · ");
    // doors
    ["df", "dr", "pf", "pr"].forEach((k) => { const o = this._on("door_" + k); this._$(`[data-p="${k}"]`).classList.toggle("open", o); this._$(`[data-s="${k}"]`).classList.toggle("open", o); this._$(`[data-m="${k}"]`)?.classList.toggle("open", o); });
    this._$('[data-p="hood"]').classList.toggle("open", this._on("hood"));
    this._$('[data-p="hatch"]').classList.toggle("open", this._on("hatch"));
    this._$("[data-lid]").classList.toggle("open", this._on("fuel_lid"));
    // fuel
    const pct = this._n("fuel_pct"), rng = this._n("range");
    this._$(".pct").textContent = pct == null ? "—" : Math.round(pct);
    this._$(".fill").style.width = (pct || 0) + "%";
    this._$(".fuelrow").classList.toggle("low", pct != null && pct < this._cfg.low_fuel_pct);
    this._$(".rng").textContent = fmtInt(rng); this._$(".rngu").textContent = this._u("range", "mi");
    this._$(".ldist").textContent = `${fmt1(this._n("drive_distance"))} ${this._u("drive_distance", "mi")}`;
    this._$(".lmpg").textContent = `${fmt1(this._n("drive_mpg"))} ${this._u("drive_mpg", "mpg").toLowerCase()}`;
    this._$(".odo").textContent = `${fmtInt(this._n("odometer"))} ${this._u("odometer", "mi")}`;
    this._renderAlerts(); this._renderControls(); this._renderDetails();
    // freshness
    const su = this._s("status_updated"); const sd = su && !isNaN(Date.parse(su)) ? new Date(su) : null;
    if (sd) {
      const days = dayDiff(new Date(), sd);
      const ago = days <= 0 ? "today" : days === 1 ? "yesterday" : days < 14 ? `${days} days ago` : `${Math.round(days / 7)} weeks ago`;
      this._$(".fresh").textContent = `${this._name} last reported ${shortDate(sd)}, ${timeStr(sd)} · ${ago}`;
    } else this._$(".fresh").textContent = `Waiting for ${this._name}'s first report`;
  }

  _alerts() {
    const a = [];
    const names = { df: "Driver door", pf: "Passenger door", dr: "Rear left door", pr: "Rear right door" };
    const open = Object.keys(names).filter((k) => this._on("door_" + k)).map((k) => names[k]);
    if (this._on("hood")) open.push("Hood");
    if (this._on("hatch")) open.push("Hatch");
    if (open.length) a.push(["c", `${open.join(" and ")} open`]);
    if (this._on("fuel_lid")) a.push(["c", "Fuel lid open"]);
    if (this._on("oil_level_warning")) a.push(["c", "Oil level low · check the dipstick"]);
    if (this._on("brake_warning")) a.push(["c", "Brake fluid low"]);
    if (this._on("oil_deterioration_warning")) a.push(["w", "Oil is due for a change"]);
    const tn = { fl: "Front left", fr: "Front right", rl: "Rear left", rr: "Rear right" };
    Object.keys(tn).forEach((k) => { if (this._low && this._low[k]) { const v = this._n("tire_" + k); a.push(["w", `${tn[k]} tire ${v == null ? "low" : "at " + Math.round(v) + " " + this._u("tire_" + k, "psi")}`]); } });
    if (this._on("tpms_fault")) a.push(["w", "Tire pressure system fault"]);
    if (this._on("tpms_battery")) a.push(["w", "Tire sensor battery low"]);
    if (this._on("lights_problem")) a.push(["w", "A light needs attention"]);
    if (this._on("exterior_lights_warning")) a.push(["w", "Exterior lights left on"]);
    if (this._on("hazard_state")) a.push(["w", "Hazard lights on"]);
    const pct = this._n("fuel_pct");
    if (pct != null && pct < this._cfg.low_fuel_pct) a.push(["w", `Low fuel · ${fmtInt(this._n("range"))} ${this._u("range", "mi")} left`]);
    return a;
  }
  _renderAlerts() {
    const a = this._alerts(), box = this._$(".alerts");
    box.hidden = !a.length; if (!a.length) { box.innerHTML = ""; return; }
    const hasC = a.some((x) => x[0] === "c"), hasW = a.some((x) => x[0] === "w");
    box.className = "alerts" + (hasC && hasW ? " mixed" : hasC ? "" : " w");
    const shown = this._showAll || a.length <= 3 ? a : a.slice(0, 2);
    const more = a.length > 3 ? `<button class="more" type="button">${this._showAll ? "Show fewer" : `${a.length - 2} more`}</button>` : "";
    box.innerHTML = shown.map(([t, m], i) => `<div class="alert ${t === "w" ? "w" : ""}">${svgI(MC_ICON.alert)}<span>${esc(m)}</span>${i === shown.length - 1 ? more : ""}</div>`).join("");
  }
  _renderControls() {
    if (!this._hass) return;
    const L = this._$(".c-lock"), st = this._s("lock");
    const lockLabel = { locked: "Locked", unlocked: "Unlocked", locking: "Locking…", unlocking: "Unlocking…", jammed: "Jammed", open: "Open" }[st] || "Unavailable";
    L.className = "ctl c-lock" + (this._pending === "lock" ? " pend" : st === "locked" ? "" : st ? " active" : "");
    L.innerHTML = svgI(st === "locked" || st === "locking" ? MC_ICON.lock : MC_ICON.unlock) + `<span>${this._pending === "lock" ? "Confirm" : lockLabel}</span>`;
    L.disabled = !st || st === "unavailable";
    const H = this._$(".c-haz"), hz = this._on("hazard_state");
    H.className = "ctl c-haz" + (this._pending === "haz" ? " pend" : hz ? " active" : "");
    this._$(".hlbl").textContent = this._pending === "haz" ? "Confirm" : hz ? "Hazards on" : "Hazards";
    const G = this._$(".c-gar"), g = this._s("garage");
    const gOpen = g === "open" || g === "opening";
    G.className = "ctl c-gar" + (this._pending === "gar" ? " pend" : gOpen ? " active" : "");
    G.innerHTML = svgI(gOpen ? MC_ICON.garageOpen : MC_ICON.garage) + `<span>${this._pending === "gar" ? "Confirm" : { open: "Open", closed: "Closed", opening: "Opening…", closing: "Closing…" }[g] || "Unavailable"}</span>`;
    G.disabled = !g || g === "unavailable";
  }
  _renderDetails() {
    const life = this._n("oil_life"), due = this._n("oil_due");
    this._$(".oilpct").textContent = life == null ? "—" : Math.round(life) + "%";
    this._$(".oilarc").setAttribute("stroke-dashoffset", (169.65 * (1 - Math.max(0, Math.min(100, life || 0)) / 100)).toFixed(2));
    this._$(".oildue").textContent = fmtInt(due); this._$(".oildueu").textContent = this._u("oil_due", "mi");
    const oilSoon = (due != null && due < this._cfg.service_soon_miles) || (life != null && life <= 15);
    this._$(".oil").classList.toggle("soon", oilSoon);
    const ld = parseDay(this._s("oil_change_date")), lm = this._n("oil_change_odometer"), du = this._u("odometer", "mi");
    this._$(".oillastv").textContent = ld ? monthsAgo(ld) : "—";
    this._$(".oillastm").textContent = lm != null ? `At ${fmtInt(lm)} ${du}` : ld ? `Last ${shortDate(ld, true)}` : "No change logged";
    const sd = parseDay(this._s("service_date")), sdist = this._n("service_distance");
    let svcSoon = false;
    if (sd) {
      const dd = dayDiff(sd, new Date());
      this._$(".svcv").textContent = shortDate(sd);
      const when = dd < 0 ? `Overdue by ${-dd} day${dd === -1 ? "" : "s"}` : dd === 0 ? "Today" : `In ${dd} day${dd === 1 ? "" : "s"}`;
      this._$(".svcm").textContent = sdist != null ? `${when}, or ${fmtInt(sdist)} ${du}` : when;
      svcSoon = dd <= this._cfg.service_soon_days;
    } else { this._$(".svcv").textContent = sdist != null ? `${fmtInt(sdist)} ${du}` : "—"; this._$(".svcm").textContent = ""; }
    if (sdist != null && sdist < this._cfg.service_soon_miles) svcSoon = true;
    this._$(".svc").classList.toggle("soon", svcSoon);
    const rd = parseDay(this._s("tire_rotation_date")); let rotSoon = false;
    if (rd) {
      const months = Math.floor(dayDiff(new Date(), rd) / 30.44);
      this._$(".rotv").textContent = monthsAgo(rd);
      this._$(".rotm").textContent = `Last ${shortDate(rd, true)}`;
      rotSoon = months >= this._cfg.rotation_months;
    } else { this._$(".rotv").textContent = "—"; this._$(".rotm").textContent = this._has("tire_rotation_date") ? "No rotation logged" : ""; }
    this._$(".rot").classList.toggle("soon", rotSoon);
    this._$(".tabdot").hidden = !(oilSoon || svcSoon || rotSoon);
    if (this._view === "details") this._renderHistory(true);
  }

  /* ---------- history ---------- */
  async _stats(ids, period, days, types) {
    const key = [ids.join(","), period, days, types.join(",")].join("|");
    const c = this._cache[key]; if (c && Date.now() - c.t < 6e5) return c.d;
    const end = new Date(), start = days ? new Date(end - days * 864e5) : new Date(2015, 0, 1);
    const d = await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: end.toISOString(), statistic_ids: ids, period, types });
    this._cache[key] = { t: Date.now(), d }; return d;
  }
  // Figures above the chart: [value, label, unit, card key]. The unit sits beside the value at label size;
  // a figure with a card key opens that entity's more-info.
  _kv(items) {
    return `<div class="kv">${items.filter(Boolean).map(([v, l, u, k]) => {
      const tap = k && this._has(k) ? ` class="tap" role="button" tabindex="0" data-k="${k}"` : "";
      return `<div${tap}><b>${esc(v)}${u ? `<small>${esc(u)}</small>` : ""}</b><span>${esc(l)}</span></div>`;
    }).join("")}</div>`;
  }
  async _renderHistory(soft) {
    const box = this._$(".panelbox"); const t = this._hist;
    this.shadowRoot.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t));
    const odo = this._n("odometer"), lm = this._n("oil_change_odometer"), du = this._u("odometer", "mi");
    let head = "", chartHead = "", spec;
    if (t === "odo") {
      head = this._kv([[fmtInt(odo), "Odometer", du, "odometer"], this._has("miles_per_year") && [fmtInt(this._n("miles_per_year")), "Per year", this._u("miles_per_year", du), "miles_per_year"],
        lm != null && odo != null ? [fmtInt(odo - lm), "Since oil change", du] : [fmtInt(this._n("oil_due")), "To oil change", this._u("oil_due", "mi"), "oil_due"]]);
      chartHead = `<div class="charthead"><span>${this._odoRange === "all" ? "Odometer by week, all time" : "Miles per day, last 21 days"}</span><div class="seg" role="group" aria-label="Odometer range"><button type="button" data-r="all" aria-pressed="${this._odoRange === "all"}">All time</button><button type="button" data-r="21" aria-pressed="${this._odoRange === "21"}">21 days</button></div></div>`;
      spec = this._odoRange === "all" ? { ids: [this._e.odometer], period: "week", days: 0, types: ["state", "max"], kind: "line", unit: du, trend: true }
        : { ids: [this._e.odometer], period: "day", days: 21, types: ["change", "state", "max"], kind: "bar", unit: "mi", delta: true };
    } else if (t === "trip") {
      head = this._kv([[fmt1(this._n("drive_distance")), "Last drive", this._u("drive_distance", "mi"), "drive_distance"], [fmtInt(this._n("drive_time")), "Drive duration", this._u("drive_time", "min"), "drive_time"], [fmt1(this._n("drive_mpg")), "Efficiency", this._u("drive_mpg", "mpg").toLowerCase(), "drive_mpg"]]);
      chartHead = `<div class="charthead"><span>Last-drive ${esc(this._u("drive_mpg", "mpg"))}, daily average, last 21 days</span></div>`;
      spec = { ids: [this._e.drive_mpg], period: "day", days: 21, types: ["mean"], kind: "line", unit: "mpg" };
    } else if (t === "fuel") {
      const p = this._n("fuel_pct");
      head = this._kv([[p == null ? "—" : Math.round(p), "Remaining", "%", "fuel_pct"], [fmtInt(this._n("range")), "Range", this._u("range", "mi"), "range"], this._has("drive_consumption") && [fmt1(this._n("drive_consumption")), "Consumption", this._u("drive_consumption", "gal/100mi"), "drive_consumption"]]);
      chartHead = `<div class="charthead"><span>Fuel level, last 21 days</span></div>`;
      spec = { ids: [this._e.fuel_pct], period: "hour", days: 21, types: ["mean"], kind: "line", unit: "%", min0: true, max: 100 };
    } else {
      const v = ["fl", "fr", "rl", "rr"].map((k) => this._n("tire_" + k)).filter((x) => x != null);
      head = this._kv([[v.length ? fmt1(v.reduce((s, x) => s + x, 0) / v.length) : "—", "Average", this._u("tire_fl", "psi")], [this._on("tpms_fault") ? "Fault" : "OK", "TPMS", "", "tpms_fault"], this._has("tpms_battery") && [this._on("tpms_battery") ? "Low" : "OK", "TPMS battery", "", "tpms_battery"]]);
      chartHead = `<div class="charthead"><span>Pressure per tire, daily average, last 30 days</span></div><div class="legend"><span><i style="background:var(--mc-accent)"></i>Front left</span><span><i style="background:var(--mc-crit)"></i>Front right</span><span><i style="background:var(--mc-warn)"></i>Rear left</span><span><i style="background:var(--mc-muted)"></i>Rear right</span></div>`;
      spec = { ids: ["fl", "fr", "rl", "rr"].map((k) => this._e["tire_" + k]), period: "day", days: 30, types: ["mean"], kind: "line", unit: "psi", colors: ["var(--mc-accent)", "var(--mc-crit)", "var(--mc-warn)", "var(--mc-muted)"] };
    }
    const sk = t + this._odoRange;
    if (soft && this._histKey === sk && box.querySelector(".chart")) { const k = box.querySelector(".kv"); if (k) k.outerHTML = head; return; }
    this._histKey = sk;
    // A chart with a trend line toggles it on tap; the choice holds across tabs until the card reloads.
    const trend = spec.trend ? ` trendable${this._trend ? "" : " notrend"}" role="button" tabindex="0" aria-label="Trend line" aria-pressed="${this._trend}` : "";
    box.innerHTML = head + chartHead + `<div class="chart${trend}"><div class="empty">Loading history…</div></div>`;
    this._fitChart();
    try {
      const data = await this._stats(spec.ids, spec.period, spec.days, spec.types);
      if (this._histKey !== sk) return;
      const series = spec.ids.map((id) => {
        const rows = data[id] || [];
        let pts = rows.map((r) => [typeof r.start === "number" ? r.start : Date.parse(r.start), r.mean ?? r.state ?? r.max ?? null]).filter((p) => p[1] != null);
        if (spec.delta) {
          if (rows.length && rows.some((r) => r.change != null)) pts = rows.map((r) => [typeof r.start === "number" ? r.start : Date.parse(r.start), r.change ?? 0]);
          else pts = pts.slice(1).map((p, i) => [p[0], Math.max(0, p[1] - pts[i][1])]);
        }
        return pts;
      });
      this._drawChart(box.querySelector(".chart"), series, spec);
    } catch (err) {
      box.querySelector(".chart").innerHTML = `<div class="empty">History isn't available: ${err.message || err}</div>`;
    }
  }
  _drawChart(el, series, spec) {
    const all = series.flat();
    if (!all.length) { el.innerHTML = `<div class="empty">No history recorded yet</div>`; return; }
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = spec.min0 || spec.kind === "bar" ? 0 : Math.min(...ys), y1 = spec.max ?? Math.max(...ys);
    if (y1 === y0) { y1 += 1; if (!spec.min0 && spec.kind !== "bar") y0 -= 1; }
    if (x1 === x0) x1 = x0 + 864e5;
    const W = 300, H = 100, X = (x) => ((x - x0) / (x1 - x0)) * W, Y = (y) => H - ((y - y0) / (y1 - y0)) * H;
    const colors = spec.colors || ["var(--mc-accent)"];
    let body = `<line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="var(--mc-line)" vector-effect="non-scaling-stroke"/><line x1="0" y1="0" x2="${W}" y2="0" stroke="var(--mc-line)" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>`;
    if (spec.kind === "bar") {
      const pts = series[0], bw = Math.max(1, (W / Math.max(pts.length, 1)) * 0.7);
      body += pts.map(([x, y]) => `<rect x="${(X(x) - bw / 2).toFixed(1)}" y="${Y(y).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - Y(y)).toFixed(1)}" fill="${colors[0]}"/>`).join("");
    } else {
      series.forEach((pts, i) => {
        if (!pts.length) return;
        const d = pts.map(([x, y], j) => `${j ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("");
        if (series.length === 1) body += `<path d="${d}L${X(pts[pts.length - 1][0]).toFixed(1)} ${H}L${X(pts[0][0]).toFixed(1)} ${H}Z" fill="${colors[0]}" opacity=".12"/>`;
        body += `<path d="${d}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
      });
    }
    // Trend: least-squares line through the first series, clipped to the plot's value range.
    if (spec.trend && series[0].length > 1) {
      const p = series[0], n = p.length, mx = p.reduce((a, q) => a + q[0], 0) / n, my = p.reduce((a, q) => a + q[1], 0) / n;
      const sxx = p.reduce((a, q) => a + (q[0] - mx) ** 2, 0), m = sxx ? p.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / sxx : 0;
      const at = (x) => my + m * (x - mx), xAt = (y) => mx + (y - my) / m;
      let ta = x0, tb = x1;
      if (m) { ta = Math.max(ta, Math.min(xAt(y0), xAt(y1))); tb = Math.min(tb, Math.max(xAt(y0), xAt(y1))); }
      if (tb > ta) body += `<line class="trend" x1="${X(ta).toFixed(1)}" y1="${Y(at(ta)).toFixed(1)}" x2="${X(tb).toFixed(1)}" y2="${Y(at(tb)).toFixed(1)}" stroke="var(--mc-muted)" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`;
    }
    const ticks = this._ticks(x0, x1);
    let grid = "", xl = "";
    ticks.forEach((tk) => {
      const x = X(tk.t).toFixed(1), p = (tk.t - x0) / (x1 - x0);
      if (tk.kind === "month") grid += `<line x1="${x}" y1="${H - 5}" x2="${x}" y2="${H}" stroke="var(--mc-muted)" vector-effect="non-scaling-stroke"/>`;
      else grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${tk.kind === "year" ? "var(--mc-tick-strong)" : "var(--mc-line)"}" ${tk.kind === "week" ? 'stroke-dasharray="2 3"' : ""} vector-effect="non-scaling-stroke"/>`;
      if (tk.label && p > 0.04 && p < 0.96) xl += `<span class="ax xl${tk.kind === "year" ? " yr" : ""}" style="left:calc(34px + (100% - 42px) * ${p.toFixed(4)})">${tk.label}</span>`;
    });
    if (!xl) {
      const ds = (t) => shortDate(new Date(t));
      xl = `<span class="ax" style="left:34px;bottom:4px">${ds(x0)}</span><span class="ax" style="right:8px;bottom:4px">${ds(x1)}</span>`;
    }
    const f = (v) => (Math.abs(y1 - y0) < 20 ? fmt1(v) : fmtInt(v));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="History chart">${grid}${body}</svg>
<span class="ax" style="left:4px;top:6px">${f(y1)}</span><span class="ax" style="left:4px;bottom:16px">${f(y0)}</span>${xl}`;
  }
  // Week ticks (Sundays) for spans up to 60 days; otherwise month ticks with labelled quarters and year lines.
  _ticks(x0, x1) {
    const span = (x1 - x0) / 864e5, out = [];
    if (span <= 60) {
      const d = new Date(x0); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
      for (; d.getTime() <= x1; d.setDate(d.getDate() + 7)) if (d.getTime() >= x0) out.push({ t: d.getTime(), kind: "week", label: shortDate(d) });
    } else {
      const d = new Date(x0); d.setHours(0, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() + 1);
      const quarters = span <= 900;
      for (; d.getTime() <= x1; d.setMonth(d.getMonth() + 1)) {
        const m = d.getMonth();
        out.push({ t: d.getTime(), kind: m === 0 ? "year" : "month", label: m === 0 ? String(d.getFullYear()) : quarters && m % 3 === 0 ? monthName(d) : "" });
      }
    }
    return out;
  }
  _toggleTrend(c) {
    this._trend = !this._trend;
    c.classList.toggle("notrend", !this._trend); c.setAttribute("aria-pressed", this._trend);
  }
  // Size the chart so the Details view lands close to the Status view's height.
  _fitChart() {
    const ch = this._$(".panelbox .chart"), det = this._$(".vdetails");
    if (!ch || det.hidden || !this._statusH) return;
    const other = det.offsetHeight - ch.offsetHeight;
    ch.style.height = Math.max(220, Math.min(400, this._statusH - other)) + "px";
  }
}

/* ---------- visual editor ---------- */
const MC_LABELS = {
  device: "Vehicle",
  name: "Name",
  garage: "Garage door",
  oil_change_date: "Last oil change date",
  oil_change_odometer: "Last oil change odometer",
  tire_rotation_date: "Last tire rotation date",
  miles_per_year: "Distance per year",
  status_entity: "Status chip",
  status_show_name: "Status chip shows the name",
  recommended_psi: "Recommended tire pressure",
  low_fuel_pct: "Low fuel (%)",
  service_soon_days: "Service soon (days)",
  service_soon_miles: "Service soon (distance)",
  rotation_months: "Rotate tires every (months)",
  body_color: "Body color (status diagram)",
};
const MC_HELPERS = {
  device: "Leave empty to use the first Mazda found.",
  name: "Defaults to the vehicle's device name.",
  garage: "Adds a garage button next to the car controls.",
  oil_change_date: "input_datetime helper. With the odometer helper, enables the Changed button.",
  oil_change_odometer: "input_number helper.",
  tire_rotation_date: "input_datetime helper. Shows the tire rotation item.",
  status_entity: "Any entity. Shown left of the location, in yellow when on.",
  status_show_name: "Off: the chip shows the state (On, Off). On: the entity's name.",
  recommended_psi: "From the sticker on the driver's door jamb.",
  body_color: "Any CSS color, e.g. #1b1e22.",
};
const MC_SCHEMA = [
  { name: "device", selector: { device: { filter: { integration: "mazda_cs" } } } },
  { name: "name", selector: { text: {} } },
  {
    type: "expandable", title: "Your own entities", schema: [
      { name: "garage", selector: { entity: { domain: "cover" } } },
      { name: "oil_change_date", selector: { entity: { domain: "input_datetime" } } },
      { name: "oil_change_odometer", selector: { entity: { domain: "input_number" } } },
      { name: "tire_rotation_date", selector: { entity: { domain: "input_datetime" } } },
      { name: "miles_per_year", selector: { entity: { domain: "sensor" } } },
      { name: "status_entity", selector: { entity: {} } },
      { name: "status_show_name", selector: { boolean: {} } },
    ],
  },
  {
    type: "expandable", title: "Thresholds and display", schema: [
      { name: "recommended_psi", selector: { number: { min: 0, max: 100, step: 1, mode: "box" } } },
      { name: "low_fuel_pct", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },
      { name: "service_soon_days", selector: { number: { min: 0, max: 365, step: 1, mode: "box" } } },
      { name: "service_soon_miles", selector: { number: { min: 0, max: 10000, step: 50, mode: "box" } } },
      { name: "rotation_months", selector: { number: { min: 1, max: 24, step: 1, mode: "box" } } },
      { name: "body_color", selector: { text: {} } },
    ],
  },
];

class MazdaCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._update(); }
  set hass(hass) { this._hass = hass; this._update(); }
  _update() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.style.display = "block";
      this._form.computeLabel = (s) => MC_LABELS[s.name] || s.title || s.name;
      this._form.computeHelper = (s) => MC_HELPERS[s.name];
      this._form.addEventListener("value-changed", (e) => {
        const config = { ...e.detail.value };
        Object.keys(config).forEach((k) => { if (config[k] === "" || config[k] == null) delete config[k]; });
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._config;
    this._form.schema = MC_SCHEMA;
  }
}
customElements.define("mazda-card-editor", MazdaCardEditor);

customElements.define("mazda-card", MazdaCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "mazda-card", name: "Mazda Card", description: "Status, controls, maintenance and history for a Mazda on the mazda_cs integration.", preview: false,
  documentationURL: "https://github.com/crash0verride11/mazda-card" });
console.info(`%c MAZDA-CARD %c ${MC_VERSION} `, "background:#1b1e22;color:#fff", "");
