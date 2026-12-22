# Suman Srivastava — Handmade Art Gallery

A warm editorial online gallery celebrating **Suman Srivastava** (age 66) returning to her lifelong passion for art after retirement—working across **oil pastels**, **acrylic**, and **charcoal**.

**Live Site (GitHub Pages):** https://sausri-del.github.io/suman-srivastava-art/

---

## Highlights

- **Warm Editorial Design:** Archival linen canvas, ivory museum mats, travertine alternating bands, burnt sienna & ochre accents, and refined serif typography (`Cormorant Garamond` + `Plus Jakarta Sans`).
- **Filterable Collection:** Browse all works or filter by **Oil Pastels**, **Acrylic**, and **Charcoal** with live work counts and orientation-aware museum framing.
- **Exhibition Lightbox Viewer:** Full-screen viewing with URL deep-linking (e.g. `#oil-pastel-01`), **Copy Link**, `1× / 1.8×` detail zoom, keyboard navigation (`←`, `→`, `Esc`), curatorial story notes, and one-click inquiry pre-selection.
- **Her Story & Studio:** Editorial biography, pull-quote, studio still-life frame, and a three-chapter post-retirement timeline.
- **Static-Friendly Inquiries:** Client-side inquiry form with formatted note preview, **Copy Note**, and optional `mailto:` / Instagram links once configured.
- **Zero Build Tools Required:** Pure HTML5, CSS3, and vanilla ES6 JavaScript using 100% relative paths—ready for GitHub Pages subpath hosting.

---

## Folder Structure

```text
suman-srivastava-art/
├── index.html                  # Gallery page structure & metadata
├── styles.css                  # Warm editorial design system & responsive layouts
├── app.js                      # Filtering, lightbox viewer, zoom, deep-links & inquiry logic
├── favicon.svg                 # Terracotta & ivory "SS" serif monogram
├── .nojekyll                   # Disables Jekyll processing on GitHub Pages
├── data/
│   └── paintings.js            # Artist bio, mediums, and painting catalog (window.GALLERY_DATA)
├── assets/
│   ├── studio-table.png        # Studio still-life image (sample preview)
│   └── paintings/
│       ├── oil-pastel-01.png   # Marigolds in Morning Light
│       ├── oil-pastel-02.png   # Dusk Over the Riverbank
│       ├── oil-pastel-03.png   # Bougainvillea Courtyard
│       ├── acrylic-01.png      # Monsoon Banyan
│       ├── acrylic-02.png      # Quiet Terrace at Golden Hour
│       ├── acrylic-03.png      # Lotus Pond Reflections
│       ├── charcoal-01.png     # Morning Tea & Stillness
│       ├── charcoal-02.png     # Heritage Stone Archway
│       └── charcoal-03.png     # Roots of the Old Banyan
├── HOW-TO-ADD-PAINTINGS.md     # Non-technical guide to replacing sample photos & editing catalog
└── README.md                   # Project overview (this file)
```

---

## Replacing Sample Artwork

The current images in `assets/` are handmade-style sample previews until photographs of Suman Srivastava's physical paintings are ready.

For step-by-step instructions on uploading real photos and editing `data/paintings.js` directly in the GitHub web interface, see **[HOW-TO-ADD-PAINTINGS.md](HOW-TO-ADD-PAINTINGS.md)**.

---

© 2026 Suman Srivastava. All rights reserved.
