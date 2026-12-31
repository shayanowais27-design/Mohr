# Design

## Direction

**Mohr** (مہر) is the seal pressed on a bill. The brand colour is **zamurrad, emerald**: an emerald seal set in a thin ring of gold.

- The **emerald-cut octagon** is the one shape that repeats: the logo, the PAID stamp, the small bullets in the hero.
- Gold is used sparingly, only where something is counted or marked: item numbers, step numbers, the active tab line, the "still to collect" bar.
- Paper stays plain white so invoices look neutral and print well. The default invoice colour is emerald; users can switch to blue, red, black, saffron or plum.
- The Bill book template keeps its red serial number and margin line because that is what a real bill book looks like.

## Tokens (`app/globals.css`)

| Token | Hex | Use |
| --- | --- | --- |
| desk | `#EDF2EF` | Page background, very light green-grey |
| paper | `#FFFFFF` | Form and invoice surface |
| ink | `#0F2A23` | Text |
| emerald | `#0B6B4D` | Links, focus, default invoice colour, PAID stamp |
| emerald-deep | `#064A36` | Primary buttons, header line |
| gold | `#9A6B12` | Numbers and small marks only |
| danger | `#B42318` | Delete, errors |
| graphite | `#56645E` | Secondary text |
| rule | `#D3DDD8` | Lines |
| mist | `#E2F0E9` | Soft emerald tint behind selected items |

## Type

| Face | Role |
| --- | --- |
| Bricolage Grotesque 700 | Headings, document titles, totals |
| Instrument Sans 400–600 | Interface and body |
| Noto Nastaliq Urdu | The Urdu name next to the logo |

Form fields are underlined, not boxed, like writing on a ruled line.

## Components

- Document type switch drawn as tabs; the active one has a gold top line.
- A4 preview fills the column width (CSS zoom keeps text sharp) and scrolls on its own on desktop.
- Mobile: Edit/Preview switch with Download and WhatsApp in a bottom bar.
- The octagonal PAID seal drops in only when the user marks a bill paid. Reduced motion is respected.

## Accessibility

Visible focus ring, skip link, labelled inputs, `aria-pressed`/`role="radio"` on toggles, text contrast above 4.5:1, status shown in words not only colour.
