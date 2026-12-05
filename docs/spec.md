# Mazda Card: design spec

The written record of what the card looks like and why, as of v3.0.0. The README covers setup; this file is for anyone changing the design.

## Visual language

- **Flat, close to the MyMazda app.** Square corners everywhere (buttons, tabs, gauge, chart frames, the Changed button) and 1px divider lines between items instead of filled or rounded tiles. Status color sits on top of that.
- **Status color goes on text and icons**, not tile backgrounds. The one exception is an active control button, which gets a red tint behind a red icon.
- **One deliberate rounded element:** the frosted pill behind the carousel dots, and the dots themselves.
- **No custom fonts.** The card uses the theme font, `var(--ha-font-family-body, Roboto, Noto, sans-serif)`, so it matches the rest of the dashboard. Hierarchy comes from size and weight only: big numbers, small units, and no label where the unit already says what a number is.
- **Colors come from Home Assistant theme variables**: primary and secondary text, divider, card background, and the error, warning and primary colors. Tints and readable status text are derived with `color-mix()`, so light and dark themes both work without extra configuration. The car's body color in the diagram is the one fixed color, configurable with `body_color`.

## Structure

- No header. The card opens on the photo.
- At the bottom: a **Status / Details** toggle, a square segmented control with a sliding fill. An amber dot on Details means a maintenance item is due soon.
- Under the toggle, small centered text: "<name> last reported <date>, <time> · N days/weeks ago". It never turns into a warning: the car reports only when it's switched off or something changes, so an old report is normal.

### Status view (top to bottom)

1. **4:3 carousel, two panes, manual only.** It never switches on its own.
   - Pane 1: the integration's vehicle image, full-bleed, with the bottom 20% fading into the card background. Hidden when the integration has no image.
   - Pane 2: the status diagram. "Tire pressures read <date> · Recommended N psi" at the top (the recommended part only when `recommended_psi` is set). Tire pressures are pinned left and right, with a top-down car between them. Open doors, hood, hatch and fuel lid fill red; a low tire turns amber.
   - Dots: centered, 16px above the bottom of the carousel, in a frosted pill. The inactive dot is an outlined ring; the active one is a filled, elongated pill.
2. **Name row**, directly below the photo: the vehicle name in sentence case, letter-spaced, on the left (it opens the device page). Location on the right, with no fill and a 1px divider on its left (it opens the tracker's more-info). Optional status chip (`status_entity`) just left of the location, styled the same: the entity's own icon (via `<ha-state-icon>`) and its state in Home Assistant's wording (On, Off; `hass.formatEntityState`), or its friendly name with `status_show_name: true`, in the text color when off and yellow (`--state-light-active-color`) when on; it opens the entity's more-info.
3. **Alert strip**, below the name row. **Hidden entirely when nothing is flagged.**
   - One line per problem, critical (red) before warning (amber).
   - The background takes the worst item's color, or a red-to-amber blend when both kinds are present.
   - With more than 3 items it shows the top 2, with an "N more" link at the right end of the last row.
   - Tapping the strip jumps the carousel to the diagram.
4. **Fuel and trip**, one row: fuel % on the left as a big number with a small "%", a square gauge between small E and F labels with quarter marks cut as gaps, and range on the right as a big number with a small unit. The % and the gauge turn amber below `low_fuel_pct`. Underneath: last drive distance and economy, then odometer. Fuel % and range open their more-info dialogs.
5. **Controls**: Lock, Flash, Hazards and (when configured) Garage. Flat and square, with 1px dividers between buttons and single-line labels that show state: Locked/Unlocked, Hazards/Hazards on, Open/Closed.
   - Resting (locked, closed, off): no fill, dark icon.
   - Waiting on the user (Confirm, or the flash picker): grey.
   - Active (unlocked, on, open): red icon on a red tint.
   - Unlocking, turning hazards on and opening the garage take a confirm tap, which resets after 4 seconds. Locking, hazards off and closing are one tap.
   - Flash uses a headlight icon. Tapping it slides it into the first slot as "None" (cancel) while the integration's counts slide in. Picking a count sets the count and flashes in one step. The picker closes itself after 8 seconds.

### Details view

- **Maintenance.**
  - A 2×2 grid split at the midpoint, with a divider between the columns:
    - Row 1: the oil life ring beside "Next oil change · N mi" | Next service (date, with "In X days, or X mi").
    - Row 2: a Changed button under the ring, styled like the controls: `mdi:oil` icon over the label, no box, a 1px divider on its right, two taps with a grey "Confirm" state, beside Last oil change ("N mo ago", with "At N mi" below) | Tire rotation ("N mo ago").
    - The oil life ring, Next oil change and Tire rotation open their more-info dialogs.
    - Last oil change and the button show when the oil helpers are configured; Tire rotation when its helper is. When an item is due soon, its label and value turn amber; the detail line stays neutral. Last oil change never turns amber.
- **History.** Square segmented tabs: Odometer (default), Trips, Fuel, Tires. Each tab has three figures above the chart, split by dividers. Each figure's unit sits beside the value at label size (11px, muted); labels are sentence case and name the figure, not the unit. Each figure opens its entity's more-info, except the ones with no single entity behind them (Since oil change, Average tire pressure). Tires shows average pressure, TPMS (OK / Fault) and TPMS battery (OK / Low).
  - Odometer opens on all time (weekly line) with a switch to the last 21 days (daily bars). The all-time chart shows a least-squares trend line (dashed, muted, 1.5px, clipped to the plot) that's on when the card loads; tapping the chart turns it off and on, and the choice holds across tabs until the card reloads.
  - Charts are drawn by the card from `recorder/statistics_during_period` (long-term statistics), in square frames.
  - X-axis ticks: spans up to 60 days get a dashed gridline every Sunday, labelled with the date. Longer spans get a short tick each month, labels on Jan/Apr/Jul/Oct, and a stronger full-height line at each new year, labelled with the year. Past about 2½ years, only years are labelled.
  - Chart height is set when Details opens so the Details view lands close to the Status view's height: minimum 220px, maximum 400px.

## Behaviour decisions

- Tire rotation is shown as months since the last rotation, because nothing records the odometer at a rotation. It counts as due at `rotation_months`.
- The Details dot lights for oil, next service or tire rotation.
- Alerts, critical: doors, hood or hatch open, fuel lid open, oil level low, brake fluid low. Warning: oil due for a change, low tire (the car's own low-pressure warning for that tire; if there isn't one, more than 4 under `recommended_psi`), TPMS fault, TPMS sensor battery, light problem, exterior lights left on, hazards on, low fuel.

## Open questions

- Vehicle artwork. The top-down silhouette and the fallback when the integration has no photo are placeholders. A finished vector needs each door, the hood, the hatch, the fuel lid and each wheel as separate shapes with the same `data-p`, `data-s`, `data-w` and `data-lid` hooks the current one uses.
- The Details view doesn't show the vehicle name.
