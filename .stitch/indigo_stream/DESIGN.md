# Design System Strategy: The Kinetic Conductor

## 1. Overview & Creative North Star
The creative vision for this design system is **"The Kinetic Conductor."** 

Event ticketing is often reduced to clinical grids and sterile lists. This design system rejects that. We are moving away from the "template" look and toward a **High-End Editorial** experience. We treat every event as a headline story and every ticket as a premium pass. 

The "Kinetic Conductor" philosophy emphasizes the flow of the buyer’s journey—using intentional asymmetry, overlapping elements, and high-contrast tonal shifts to guide the eye. We don’t use lines to separate content; we use depth, light, and "breathing room" (generous white space) to orchestrate a sophisticated, seamless experience that feels expensive and effortless.

---

## 2. Colors & Surface Philosophy
The palette is rooted in a deep Indigo (`primary`), but its power comes from how it interacts with the sophisticated neutral surfaces.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning or layout containment. 
Boundaries must be defined solely through background color shifts. For example, a `surface_container_low` card sits on a `surface` background. The change in tone is the boundary. This creates a more organic, premium feel that avoids the "boxed-in" aesthetic of legacy platforms.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers, like stacked sheets of fine editorial paper.
- **Base Layer:** `surface` (#fcf8ff) or `surface_container_lowest` (#ffffff).
- **Secondary Tier:** Use `surface_container` (#f0ecf9) to define large content areas.
- **Interaction Tier:** Use `surface_bright` to make interactive elements pop against darker containers.

### The "Glass & Gradient" Rule
To elevate the experience beyond standard UI, use Glassmorphism for floating elements (e.g., sticky headers or mobile navigation bars). Use the `surface` color at 70% opacity with a `backdrop-filter: blur(20px)`. 

### Signature Textures
Main CTAs and Hero sections should not be flat. Apply a subtle linear gradient (135°) from `primary` (#3525cd) to `primary_container` (#4f46e5). This adds "visual soul" and a sense of movement that flat hex codes cannot achieve.

---

## 3. Typography: The Editorial Voice
We use **Inter** not just for clarity, but for its architectural precision. The hierarchy is designed to mimic a high-end magazine layout.

- **Display (lg/md/sm):** These are your "billboard" moments. Use `display-md` for event titles with tight tracking (-0.02em) to create an authoritative, "tucked" look.
- **Headlines:** Use these to break up the page. Bold weights are mandatory here to maintain high contrast against the soft surface shifts.
- **Body & Labels:** Use `body-md` for the bulk of the content. For metadata (date, time, venue), use `label-md` in `on_surface_variant` to create a clear secondary information layer.

**Hierarchy Note:** Always pair a `display-sm` headline with a `label-md` uppercase subtitle. This contrast in scale is a hallmark of bespoke digital design.

---

## 4. Elevation & Depth
Depth in this system is achieved through **Tonal Layering**, not structural shadows.

### The Layering Principle
Stack surface tiers to create "soft lift." A `surface_container_highest` card placed on a `surface_container_low` background creates a natural focal point without a single drop shadow.

### Ambient Shadows
When an element must "float" (e.g., a ticket purchase drawer), use an **Ambient Shadow**:
- **Color:** A tinted version of `on_surface` (Indigo-black) at 6% opacity.
- **Blur:** Large (32px to 64px).
- **Spread:** -4px to keep it tight and modern.
Avoid "dirty" grey shadows at all costs.

### The "Ghost Border" Fallback
If a border is absolutely required for accessibility (e.g., an input field), use a **Ghost Border**: The `outline_variant` token at 20% opacity. It should be felt, not seen.

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary` to `primary_container`), `xl` roundedness (1.5rem), and `title-sm` typography. 
- **Secondary:** `surface_container_highest` background with `primary` text. No border.
- **Interaction:** On hover, increase the gradient intensity; on press, use a subtle `0.98` scale transform.

### Chips (Event Categories)
- Use `secondary_container` with `on_secondary_container` text. 
- Shape: `full` (pill-shaped). 
- Avoid icons inside chips unless they represent a specific "Success" or "Warning" state.

### Input Fields
- Background: `surface_container_low`.
- Border: "Ghost Border" (20% `outline_variant`).
- Focus State: Transition the border to `primary` at 100% opacity and add a 4px soft outer glow using the `primary` color at 10% opacity.

### Cards & Lists (The "Event Slate")
- **Forbid Dividers:** Do not use horizontal lines between list items. Use 24px of vertical white space and a subtle background shift on hover (`surface_container_high`).
- **Asymmetry:** For event cards, try offsetting the date label so it overlaps the event image slightly. This breaks the "box" and adds a custom, editorial feel.

### Additional Component: The "Live Status" Beacon
For event ticketing, a "Live" or "Selling Fast" indicator is crucial. Use a `secondary` (Emerald) dot with a soft pulsing animation using `secondary_fixed_dim` to create urgency without anxiety.

---

## 6. Do's and Don'ts

### Do:
- **Do** use `xl` (1.5rem) rounded corners for main containers to convey a friendly, modern brand.
- **Do** prioritize "Tonal Contrast." If a component feels lost, change its background token rather than adding a border.
- **Do** use `display` type scales for numbers (e.g., ticket prices) to make them feel like a design element.

### Don't:
- **Don't** use pure black (#000000) for text. Always use `on_surface` (#1b1b24) to maintain the Indigo-tinted professional warmth.
- **Don't** crowd the interface. If you think you need more information on screen, you probably need more white space instead.
- **Don't** use standard "drop shadows" with 20%+ opacity. They look dated and "cheapen" the TixFlow brand.