# How to Add Real Paintings (No Coding Tools Needed)

This gallery currently shows **sample preview images** while real photographs of Suman Srivastava's handmade paintings are being prepared. You can replace them with real photos—and add new works anytime—right inside your web browser on GitHub.

---

## Step 1: Photograph Each Painting Clearly

For the best museum-style look on the website:

- Place the painting flat or upright near a bright window with **soft natural daylight** (avoid direct harsh sun or camera flash).
- Stand straight in front of the piece so the edges stay square and parallel.
- **Crop tightly to the artwork edges**—do not leave lots of wall, table, or frame around the outside (the website adds its own ivory museum mat and frame automatically).
- Keep images reasonably sized for fast loading (under **1.5–2 MB** per photo, JPG or PNG). Most phone photos work great after cropping.

---

## Step 2: Upload the Photos to GitHub

1. Open the repository on GitHub in your browser:  
   `https://github.com/sausri-del/suman-srivastava-art`
2. Click into the **`assets`** folder, then click into **`paintings`**.
3. Click **Add file** → **Upload files**.
4. Drag and drop your painting photos into the upload box.
   - **Easiest option (replacing a sample photo):** Give your photo the exact same filename as the sample it replaces (for example, `oil-pastel-01.png`). GitHub will replace the old image automatically!
   - **Using `.jpg` photos or adding brand-new paintings:** Use a short lowercase name with hyphens and no spaces (for example, `sunflower-study.jpg`), then update the matching `image` path in Step 3.
5. Also replace **`assets/studio-table.png`** inside the `assets` folder whenever you have a real photo of Suman's desk, brushes, or studio corner.
6. Scroll down, write a short note like `Add real painting photos`, and click **Commit changes**.

---

## Step 3: Update Titles, Details & Contact Info in `data/paintings.js`

1. Go back to the main repository page on GitHub.
2. Click into the **`data`** folder, then click **`paintings.js`**.
3. Click the **pencil icon (Edit this file)** in the top-right corner.
4. Update these details carefully (keep all quotation marks `"` and commas `,` intact):

### A. Artist & Contact Details (near the top)

- **`contactEmail`**: Add an email address inside the quotes (for example, `"hello@example.com"`) to turn on the one-click **Open in Email App** button on the inquiry form.
- **`instagramHandle`**: Add an Instagram handle without the `@` (for example, `"suman.art.studio"`) to show the Instagram link.
- **`isPlaceholderCollection`**: Change `true` to `false` once you replace the sample collection with real paintings. This hides the subtle "Sample Preview Collection" notice on the site.
- **`heroArtworkId`**: Choose which painting appears first in the hero spread (for example, `"oil-pastel-01"`).
- **`studioImage`**: Update if you upload a `.jpg` instead of `assets/studio-table.png` (always keep the path relative—**no leading `/`**).

### B. Painting Entries (inside `paintings: [ ... ]`)

Each painting block looks like this:

```js
{
  id: "oil-pastel-01",
  catalogNumber: "01",
  title: "Marigolds in Morning Light",
  medium: "oil-pastel", // must be "oil-pastel", "acrylic", or "charcoal"
  mediumLabel: "Oil Pastel on Archival Paper",
  year: "2026",
  dimensions: "12 × 16 in",
  orientation: "portrait", // "portrait", "landscape", or "square"
  image: "assets/paintings/oil-pastel-01.png",
  featured: true,
  status: "Original Study",
  story: "A short personal memory or note about this painting.",
  isPlaceholder: false
}
```

- Match **`orientation`** to the photo shape (`"portrait"` for taller, `"landscape"` for wider, `"square"` for equal sides) so the gallery frames it beautifully.
- Always keep **`image`** relative (starts with `assets/paintings/...`, **never** `/assets/...`).
- Set **`isPlaceholder: false`** on every real painting so no placeholder note appears inside its viewer panel.
- To **add a 10th painting**, copy one complete `{ ... },` block, paste it right after the last painting (with a comma between blocks), and give it a unique `id`, `catalogNumber: "10"`, title, image filename, and story.

5. Click **Commit changes** at the top right.

---

## Step 4: Check the Live Website

Wait **1–2 minutes** for GitHub Pages to finish publishing, then open and refresh:

**https://sausri-del.github.io/suman-srivastava-art/**

(If you still see an older photo right after updating, do a hard refresh with **Ctrl + F5** on Windows or **Cmd + Shift + R** on Mac.)

---

## Quick Troubleshooting

- **The gallery suddenly looks blank:** Check `data/paintings.js` for a missing quote `"` or missing comma `,` between painting blocks.
- **A painting shows a broken image box:** Check that the filename in `image: "assets/paintings/..."` matches the uploaded file **exactly** (including uppercase/lowercase letters and `.jpg` vs `.png`).
- **A photo looks sideways or zoomed in:** Crop and rotate the photo upright before uploading, and confirm `orientation` is set accurately (`portrait`, `landscape`, or `square`).
