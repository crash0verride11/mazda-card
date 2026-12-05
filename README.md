# Mazda Card

[![hacs][hacs-badge]][hacs-custom]

> A [Home Assistant][home-assistant] Lovelace card for Mazda vehicles on the [Mazda Connected Services (`mazda_cs`)][mazda-cs] integration.

One card for everything the car reports: a photo and a top-down status diagram, the problems that need attention, fuel and range, remote controls, maintenance countdowns and history charts. It sets itself up from the integration, follows your Home Assistant theme in light and dark, and has a visual editor.

![Mazda Card, light theme](docs/images/preview-light.png)

<details>
<summary>Dark theme</summary>

![Mazda Card, dark theme](docs/images/preview-dark.png)

</details>

## Features

- **Zero-config setup.** Finds your vehicle and all of its entities from the integration, whatever you named the car. Pick a vehicle in the editor only if you have more than one.
- **Photo and status diagram.** Swipe between the integration's vehicle image and a top-down view where open doors, hood, hatch and fuel lid show in red and low tires in amber, with all four pressures beside it.
- **An alert strip that stays out of the way.** It appears only when something is wrong: doors, hood, hatch or fuel lid open, oil or brake fluid low, low tires, TPMS faults, lights left on, hazards on, low fuel. Critical items sort above warnings. Tap the strip to jump to the diagram.
- **Remote controls with a confirm step.** Lock, flash lights (pick 2, 10 or 30 flashes), hazards, and an optional garage door. Unlocking, turning hazards on and opening the garage take a second tap; the safe direction takes one.
- **Maintenance at a glance.** Oil life with distance to the next change, the next service, and optional tire rotation tracking. A dot on the Details tab means something is due soon.
- **History.** Odometer (all time, with a trend line you can tap off, or the last 21 days), last-drive fuel economy, fuel level and tire pressures, drawn from Home Assistant's long-term statistics. No other cards needed.
- **Fits in.** Uses your theme's font and colors, works in light and dark, and tapping the name, location, fuel, range, oil life, next oil change, tire rotation or a history figure opens Home Assistant's own device page or more-info dialog.

## Requirements

- Home Assistant with the [`mazda_cs` custom integration][mazda-cs] set up for your vehicle. The card reads the entities that integration creates; it doesn't talk to Mazda itself.
- Remote controls work only on vehicles and accounts where the integration offers them.

## Installation

### HACS (recommended)

The card isn't in the HACS default store yet, so add it as a custom repository:

1. Open HACS and go to the three-dot menu → **Custom repositories**.
2. Add `https://github.com/crash0verride11/mazda-card` with the type **Dashboard**.
3. Search for **Mazda Card** and click **Download**.
4. Reload your browser.

### Manual

1. Download `mazda-card.js` from the [latest release][releases].
2. Copy it to `config/www/mazda-card.js`.
3. Add it as a dashboard resource (**Settings → Dashboards → ⋮ → Resources**), or in YAML:
   ```yaml
   resources:
     - url: /local/mazda-card.js?v=3.0.0
       type: module
   ```
   Change the `?v=` each time you update the file. Home Assistant caches `/local/` files for a month, and a new URL is what makes browsers fetch the new version.

## Configuration

Add the card from the dashboard editor (search for **Mazda Card**) and use the visual editor, or write YAML.

### Minimal

```yaml
type: custom:mazda-card
```

That's enough with one Mazda in Home Assistant. Everything the integration provides shows up; the optional pieces below stay hidden until you set them.

### Full

```yaml
type: custom:mazda-card
device: 0123456789abcdef0123456789abcdef   # only needed with more than one Mazda
name: My Mazda3
recommended_psi: 36
garage: cover.garage_door
oil_change_date: input_datetime.mazda3_last_oil_change
oil_change_odometer: input_number.mazda3_last_oil_odometer
tire_rotation_date: input_datetime.mazda3_last_tire_rotation
miles_per_year: sensor.mazda3_miles_per_year
```

### Options

**Vehicle**

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `type` | string | **required** | `custom:mazda-card` |
| `device` | string | first Mazda found | Device ID of the vehicle. The editor offers a picker. |
| `name` | string | device name | Name shown under the photo and in the "last reported" line. Tapping it opens the device page. |

**Your own entities** (optional; each one switches a feature on)

| Name | Domain | What it adds |
|------|--------|--------------|
| `garage` | `cover` | A garage door button next to the car controls. |
| `oil_change_date` | `input_datetime` | Last oil change, as months ago, beside the next oil change. |
| `oil_change_odometer` | `input_number` | The odometer at the last oil change, and the "since oil change" figure in history. With `oil_change_date`, adds a **Changed** button that records today's date and the current odometer. |
| `tire_rotation_date` | `input_datetime` | A tire rotation item in maintenance: months since the last rotation. |
| `miles_per_year` | `sensor` | A distance-per-year figure in the odometer history. |
| `status_entity` | any | A chip left of the location with the entity's icon and state (On, Off), yellow when it's on. Tap for more-info. |

The integration doesn't track oil changes or tire rotations, so those use [helpers](https://www.home-assistant.io/integrations/input_datetime/) you create once (**Settings → Devices & services → Helpers**). The card updates them when you tap **Changed**; set the rotation date yourself after a rotation.

**Thresholds and display**

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `recommended_psi` | number | none | Recommended cold tire pressure, from the sticker on the driver's door jamb. Shown on the diagram. A tire turns amber when the car reports it low; if the car has no low-pressure sensor for that tire, when it's more than 4 below this. |
| `low_fuel_pct` | number | `25` | Fuel percentage that turns the gauge amber and raises a warning. |
| `service_soon_days` | number | `14` | Days before the next service that it counts as due soon. |
| `service_soon_miles` | number | `500` | Distance before the next service or oil change that it counts as due soon. |
| `rotation_months` | number | `6` | Months after the last rotation that the rotation counts as due. |
| `body_color` | string | `#1b1e22` | Body color of the car in the status diagram. Any CSS color. |
| `status_show_name` | boolean | `false` | Show the status chip entity's name instead of its state. |

**Overriding entities**

If an entity wasn't found, or you want the card to use a different one, map it under `entities:`. Keys are the card's internal names, for example:

```yaml
entities:
  odometer: sensor.my_mazda_odometer
  oil_life: sensor.my_mazda_oil_life_remaining
```

## How it works

### Finding your vehicle

The card looks in Home Assistant's entity registry for entities from the `mazda_cs` integration and groups them by device. Each entity is matched by the integration's own key for it, so it doesn't matter what you named the car, whether you renamed entities, or which language Home Assistant uses. If a key isn't found, it falls back to the end of the entity ID.

### When the data is from

The car only reports when it's switched off or something changes, so a report can be days or weeks old if the car isn't driven much. The line at the bottom ("Mazda3 last reported Oct 28, 6:41 PM · 4 days ago") says how old the data is. It never turns into a warning, because an old report is normal.

### Confirming actions

Actions that leave the car or garage less secure take two taps: the button turns grey and reads **Confirm**, and it resets after four seconds. Locking, turning hazards off and closing the garage happen on the first tap.

Flash opens a picker with the counts the integration offers. Picking one sets the flash count and flashes the lights in one step. Because the count is stored by the integration, flashes triggered elsewhere (for example from an automation) use whatever count you picked last.

### History

Charts come from Home Assistant's long-term statistics, so they cover as far back as your recorder keeps statistics, with no extra cards or sensors. They're cached for ten minutes.

## Development

The card is a single dependency-free file, `mazda-card.js`, with no build step.

```bash
npm install                        # Playwright, for the render test
npx playwright install chromium    # once
npm run check                      # syntax check
npm test                           # renders the card with mocked entities into test/output/
npm run readme-images              # regenerates docs/images/
```

`npm test` renders two setups, one with every optional entity and one with integration entities only, and fails on any page error. Look at the screenshots after a visual change.

## Credits

Design and development by [crash0verride11](https://github.com/crash0verride11). Built on the [Mazda Connected Services integration][mazda-cs].

This project isn't affiliated with or endorsed by Mazda Motor Corporation. "Mazda" is a trademark of its owner and is used here only to describe what the card works with.

## License

MIT © [crash0verride11](https://github.com/crash0verride11)

[home-assistant]: https://www.home-assistant.io/
[mazda-cs]: https://github.com/crash0verride11/home-assistant-mazda
[releases]: https://github.com/crash0verride11/mazda-card/releases
[hacs-custom]: https://hacs.xyz/docs/faq/custom_repositories/
[hacs-badge]: https://img.shields.io/badge/HACS-custom-orange.svg?style=flat-square
