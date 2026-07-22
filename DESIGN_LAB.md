# Design Lab â€” Ekrem's Fable 5 prototypes

**Status (11 Jul 2026):** Branch `change/fable-5` is **not on `origin` yet**. After `git fetch origin`, only `main` and `metadata_vlm` exist. Ekrem's files are expected on `change/fable-5` with a Vercel preview â€” ask Ekrem to push, or grab the preview URL from the Vercel dashboard.

---

## Quick access

| Page | Path | Start here? |
|------|------|-------------|
| **Design lab** | `/design-lab/index.html` | âœ… Yes â€” hub + motion controls |
| **Safelight** | `/design-lab/safelight.html` | Scroll-driven develop sequence |
| **Fieldbook** | `/design-lab/fieldbook.html` | Scroll-driven search sequence |
| **Contact sheet** | `/design-lab/contact-sheet.html` | Scroll-driven evaluation / selection |

### Vercel preview (branch not merged)

1. Open the [Vercel dashboard](https://vercel.com) â†’ project **fitcheck** â†’ deployment for branch **`change/fable-5`**
2. Append paths above to the preview base URL (e.g. `https://<preview-host>/design-lab/index.html`)

No preview URL is committed in this repo; it is generated per deployment in Vercel.

### Local

```bash
npm run dev
```

Then open [http://localhost:3000/design-lab/index.html](http://localhost:3000/design-lab/index.html).

**File-only:** The three scene pages (`safelight`, `fieldbook`, `contact-sheet`) can be opened by double-clicking the HTML files. The **lab index** and **SVG export** buttons need HTTP (browsers block `fetch` on `file://` URLs).

After merge to `main`, the same paths work on production.

---

## Ekrem's viewing tips

- **Scroll slowly** on the three scene pages. Key moments are scroll-driven; develop and search sequences play out over several screens.
- **Reduced motion:** Each page has designed static fallbacks when `prefers-reduced-motion` is set.
- **Motion toggle** on the lab (Full Â· Calm Â· Off) â€” use it to test accessibility states.

---

## What each page is for (team map)

*Summaries below are inferred from page names, Ekrem's notes, and how they map onto Fleek Demand Intelligence. Update this section after checking out the branch and reading the HTML.*

### Design lab (`index.html`)

Hub for the Fable 5 visual direction: links to the three scroll prototypes, motion toggle (Full / Calm / Off), reduced-motion testing, and SVG export for assets. **Start here** before showing judges or designers the individual scenes.

### Safelight (`safelight.html`)

Photography metaphor: a **safelight** is the darkroom lamp used while **developing** film â€” revealing structure without ruining the image. In Fleek terms, this scene likely visualizes **demand intake**: buyer freetext â†’ parsed bid â†’ structured traits emerging over scroll (the "develop" sequence). Pairs with `/demand/new` and enum mapping in the live app.

### Fieldbook (`fieldbook.html`)

A **fieldbook** is where scouts record what they find in the field. Likely visualizes **supply discovery / search**: sellers, inventory, or supplier signals surfacing over scroll (the "search" sequence). Pairs with seller upload (`/seller`) and supplier intelligence on match cards.

### Contact sheet (`contact-sheet.html`)

A **contact sheet** is a grid of proof thumbnails used to **pick the keepers**. Maps directly to the **buyer match deck**: curated cards, pass/save, compare â€” "evaluate like hiring, not scroll a marketplace." Pairs with `/demand/matches` and `/demand/saved`.

---

## Integration with this Next.js app

| Mechanism | Detail |
|-----------|--------|
| **Static files** | Place `design-lab/` under `public/design-lab/` â€” Next.js serves it at `/design-lab/*` with no extra config |
| **Current `public/`** | Only default SVG assets today; no `design-lab/` until branch lands |
| **App routes** | Live product flow: `/` â†’ `/demand/new` â†’ `/demand/matches` â†’ `/demand/saved`, plus `/seller` |
| **Merge path** | Merge `change/fable-5` â†’ `main` â†’ redeploy Vercel; design lab and app share one deployment |

Design lab is **presentation / visual spec** â€” not wired to `/api/matches` or seed data. For the hackathon demo, treat it as the **pitch skin** and the Next.js app as the **working prototype**.

---

## Recommended demo strategy

| Audience | Use |
|----------|-----|
| **Judges â€” 90s functional demo** | Next.js app: Load demo bid â†’ match deck â†’ pass/save â†’ compare (see [README Â§90-second demo](./README.md#90-second-demo-script)) |
| **Judges â€” vision / craft** | Open design lab preview first (30s scroll on Contact sheet), then cut to live app: "This is the experience we're building toward" |
| **Team / design handoff** | Design lab for motion, typography, scroll beats; file issues to port tokens into `MatchCard`, landing, demand form |

**Blockers before design lab works locally:** Ekrem (or whoever has the branch) must `git push origin change/fable-5` so the team can merge or cherry-pick `public/design-lab/`.

---

## Checklist when branch arrives

```bash
git fetch origin
git checkout change/fable-5   # or: git checkout -b change/fable-5 origin/change/fable-5
ls public/design-lab/
npm run dev
# â†’ http://localhost:3000/design-lab/index.html
```

Then refresh the per-page summaries in this file from the actual HTML copy and scroll scenes.

