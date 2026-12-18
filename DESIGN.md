# DESIGN.md: Bold Sports Stats

A design reference for a mobile sports-stats app with loud color blocks, oversized condensed numbers, halftone texture, and pill-shaped cards. Values below are estimated from the reference image, so treat hex codes as starting points and adjust by eye.

---

## 1. Personality

- **Loud and confident.** Big numbers and bold color blocks do most of the work.
- **Energetic but clear.** Motion and texture add energy, but every stat stays readable at a glance.
- **Sporty and graphic.** Feels like a matchday poster translated into an app, not a corporate dashboard.

Avoid: soft pastels as the main mood, thin type, drop shadows everywhere, and generic card grids with lots of whitespace.

---

## 2. Color

### Core palette

| Role              | Name            | Approx. hex | Use                                                    |
| ----------------- | --------------- | ----------- | ------------------------------------------------------ |
| Primary surface   | Electric violet | `#8B5CF6`   | Main screen background on the first screen             |
| Secondary surface | Lilac haze      | `#C9B8FF`   | Gradient backdrop and background texture               |
| Alert surface     | Signal orange   | `#FF4B2B`   | Second screen background, primary stat panels          |
| Accent highlight  | Lemon yellow    | `#FFE94D`   | Percentage bars, key callouts                          |
| Stat mint         | Mint wash       | `#C8F5D8`   | Chart blocks and stat fills                            |
| Stat peach        | Peach cream     | `#FFE3C2`   | Secondary stat tiles                                   |
| Stat blush        | Soft blush      | `#FFD6E0`   | Optional third tile tint                               |
| Ink               | Near black      | `#0E0E10`   | Display text on light surfaces, background letterforms |
| Paper             | White           | `#FFFFFF`   | Display numbers on color, card surfaces                |

### Rules

- **One loud background per screen.** Violet or orange owns the screen. Do not put both as full backgrounds on one screen.
- **Stat tiles use soft tints** (mint, peach, blush) on white or on a card, so numbers stay the brightest thing.
- **Yellow is the accent for one thing at a time**, such as a percentage bar or a single key value.
- **Text on color:** white on violet and orange; near black on mint, peach, and yellow.
- **Never fake gradients with stacked solid bands.** Build shading by layering low-opacity white or black over a base color.

### Dark mode (optional)

Keep the same hues but darken the surfaces: a deep violet base with the orange kept as the alert color. Do not invert the palette.

---

## 3. Typography

### Families

- **Display:** A tall, heavy condensed sans. Good choices: Anton, Bebas Neue, or Oswald at heavy weight.
- **Label and body:** A narrow, readable sans such as Barlow Condensed or Roboto Condensed.
- **Fallback:** `"Arial Narrow", "Helvetica Neue Condensed", sans-serif`.

### Scale (mobile, 390px width)

| Token        | Size     | Weight                     | Use                                      |
| ------------ | -------- | -------------------------- | ---------------------------------------- |
| `display-xl` | 96–120px | Heavy                      | Hero numbers (e.g. `28`, `120`)          |
| `display-lg` | 56–72px  | Heavy                      | Player names, big time readout (`19:30`) |
| `title`      | 28–32px  | Bold                       | Screen titles, team names                |
| `label`      | 14–16px  | Semibold, uppercase        | Stat labels (`WIN`, `DRAW`, `LOST`)      |
| `body`       | 15–17px  | Regular                    | Descriptions and secondary info          |
| `caption`    | 11–12px  | Medium, uppercase, tracked | Dates, small metadata (`08 SEP`)         |

### Rules

- **Numbers are the hero.** Use the largest type size for the most important value on each screen.
- **Stack big words tightly.** Line height around 0.9 for display type, so name blocks look like posters.
- **All-caps for labels and status words only.** Do not capitalize whole sentences.
- **Left-align display text** and let the whitespace sit on the right.

---

## 4. Layout

- **Grid:** 4-column mobile grid with 16px outer margins and 12px gutters.
- **Vertical rhythm:** Stack in this order where possible: header (avatar and menu), hero text, central hero element, stat cards, bottom action bar.
- **Safe area:** Respect the notch and home indicator. Keep the bottom action bar full width and anchored to the bottom.
- **Hero zone:** The top third of the screen holds the largest type.
- **Cards** sit in a two- or three-column row near the bottom of the screen.

---

## 5. Components

### 5.1 Pill and capsule badges

- Full pill shape: fully rounded ends, height 36–44px.
- Used for match status and small labels (e.g. `DRAW`, a team badge inside a pill).
- Background: white or a soft tint. Text: near black.
- A small circular avatar or team crest can sit at one end of the pill.

### 5.2 Hero number block

- Large numerals stacked vertically (e.g. `28 / 120 / 19`).
- Each numeral has a label beside it, set in the label style.
- Optional: a small circular avatar hangs off the number on a thin connector line.

### 5.3 Stat cards

- Rounded rectangles with a large corner radius (16–24px).
- One corner can have a diagonal cut or a small folded corner as a signature detail.
- Content: a portrait or avatar at top, a name block in display type, and a stat chart or number at the bottom.
- Background: white, or a pastel tint behind a bar chart.

### 5.4 Bar and block charts

- Built from flat rectangles, not 3D or gradient charts.
- Use mint, peach, and blush blocks of different heights to compare values.
- Put the number at the base of each block in dark text.
- Keep the chart within the card and let it bleed slightly off one edge if it fits the style.

### 5.5 Percentage split bar

- A full-width bar split into two segments, such as `72%` and `28%`.
- The larger segment uses yellow; the smaller segment uses white or a light tint.
- Labels sit inside the segments, large and bold.

### 5.6 Avatar and crest

- Circular avatars, 32–40px in headers, 48–64px in cards.
- Thin white ring around the avatar on colored backgrounds.
- Team crests are small circles that sit on the edge of other elements, such as the end of a stat pill.

### 5.7 Bottom action bar

- Solid color bar, full width, with a centered label (e.g. `ALL MATCHES`).
- Uses the surface color that contrasts with the screen above it.
- Height 56–64px. Text in uppercase, condensed display type.

### 5.8 Header

- Left: circular avatar (around 36px).
- Center: a small pagination dot indicator for multiple screens.
- Right: a chevron or menu icon.
- Keep the header minimal and transparent over the background.

---

## 6. Texture and decoration

- **Halftone dots:** A fine dot pattern across the main color fields, at low contrast. It should look printed, not digital. Use dots as a plain repeating pattern, not a blurred noise texture.
- **Background letterforms:** Very large condensed letters in outline and solid black form a grid behind the phone mockups or the screen edges. Keep them at low opacity so they do not compete with the content.
- **Vertical side text:** Small, rotated text along the edges of the artboard for a poster-like frame. Use this for branding or metadata on marketing layouts, not inside the app UI.
- **No glossy highlights, no bevels.** The look is flat and graphic.

---

## 7. Motion

- **Entrance:** Numbers count up on load, over 400–600ms, with an ease-out curve.
- **Bars:** Grow from the baseline, staggered by 60–80ms.
- **Pills and cards:** Slide up 8–12px and fade in together.
- **Respect reduced motion:** Replace count-up and slide with a simple fade or instant display.

---

## 8. Iconography and imagery

- Use simple, geometric icons with a consistent stroke weight. Solid icons match the bold style better than thin outlines.
- Photos are used for player or user portraits, cropped to circles or rounded rectangles, with strong contrast.
- Team crests and logos stay in their original colors on small circular backgrounds.

---

## 9. Do and don't

**Do**

- Make the number the loudest element on the screen.
- Use one dominant background color per screen.
- Let stat tiles and pills carry color, and keep text dark on light tints.
- Keep corners consistently rounded.
- Use texture sparingly, at low contrast.

**Don't**

- Don't use more than two saturated colors on one screen.
- Don't use thin body text for stats or numbers.
- Don't put drop shadows on every card.
- Don't use sharp corners on cards or pills.
- Don't use stock gradients or glossy buttons.
- Don't copy the source artwork, photos, or logos. Use this file as a style reference and create your own assets.

---

## 10. Accessibility

- Check contrast for all text on colored backgrounds. White on the bright orange is close to the limit at small sizes, so keep orange text large or use it only for display type.
- Never rely on color alone to show status. Pair color with a label such as `WIN`, `DRAW`, or `LOST`.
- Minimum tap target: 44 × 44px.
- Provide text alternatives for all charts, for example a visible number or a summary line.

---

## 11. Source note

This style guide was written from a single reference mockup. The hex values, font choices, and component sizes are estimates. Confirm them against a real design file before building.
