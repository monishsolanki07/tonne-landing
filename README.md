# Tonne Strength Club — landing page

A static landing page: plain HTML, CSS and a small script. No framework, no build step, no dependencies.

```
index.html          the page
css/styles.css      all styling; colours and spacing are variables at the top
js/main.js          timetable data and all interactions (see "What the script does")
assets/             font, chalk image, grain texture, favicon
vercel.json         long-lived caching for /assets
```

## Page sections

In order, with the `id` each nav link points to:

1. **Hero** (`#top`) — headline, spinning plate, four headline figures.
2. **Ticker bands** and the **manifesto** line that lights up word by word as you scroll.
3. **The club** (`#club`) — a grid of cards, including the interactive "Load the bar" plate calculator.
4. **How you start** (`#start`) — three cards that stack as you scroll.
5. **Timetable** (`#timetable`) — the week on desktop, a day picker on phones. The session chips filter it.
6. **Coaches** (`#coaches`) — three coach cards and three member results.
7. **Membership** (`#membership`) — three plans, each a plate, with the middle one highlighted.
8. **Questions** (`#faq`) and the **booking panel** (`#book`).
9. **Footer**.

## Page weight

Measured with the files as they are (no minifying):

| | Uncompressed | Over the wire on Vercel (gzip) |
|---|---|---|
| Phones | about 170 KB | about 110 KB |
| Desktop | about 325 KB | about 265 KB |

The difference is the chalk image (153 KB), which phones never download. The font (72 KB) and grain texture (16 KB) are most of the rest.

## Preview locally

Open it through a local server rather than double-clicking the file, otherwise the browser blocks the font:

```
npx serve .
```

or `python3 -m http.server 8000`, then open http://localhost:8000.

## Deploy to Vercel

**From GitHub (recommended)**

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New → Project** and import the repository.
3. Framework preset: **Other**. Leave the build command and output directory empty.
4. Deploy. Every push to the main branch redeploys.

**From the command line**

```
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production
```

## Before you go live

- Replace the bracketed placeholders in `index.html`: `[Price]` (three times), `[Your address]`, `[Your opening hours]`, `[Your phone]`, `[Your email]`.
- Point the round "Book a free intro" button at your booking page (marked with a `TODO` comment in `index.html`).
- Edit the timetable in the `TIMETABLE` list at the top of `js/main.js`. The week view, day picker, "Today" marker and session counts all come from it.
- **Everything else is sample content. Change it to yours:**
  - the gym name and copy;
  - the four hero figures (412 lifters, 6 per coach, 4.1 tonnes, 2,318 personal bests) — the `data-count` attribute holds the number the counter runs up to, so change it along with the visible text;
  - the cards in "The club" (six lifters to a coach, 8 platforms, 12 racks, 2.4 t of plates, the sample session in the app card);
  - the three coaches (names, roles, best lifts) and the three member results and quotes — all invented;
  - the feature lists under each plan, the "Most lifters pick this" badge, and the four questions and answers.
- Colours are the variables under `:root` in `css/styles.css`.

## What the script does

`js/main.js` is one file of small, independent functions. Each is wrapped so that if one fails the rest still run, and the page is fully readable with scripts off.

- Builds the timetable and the session filter.
- Reveals sections as they scroll into view, counts up the hero figures, and runs the "Load the bar" slider.
- Pauses the tickers and spinning plates while they are off screen.
- Drives the scroll progress line, the manifesto, and (desktop only) the stacking step cards.

## Motion and performance

- Motion respects the "reduce motion" system setting: with it on, nothing animates and nothing is hidden waiting to be revealed.
- The membership plates roll in with scroll in browsers that support CSS scroll timelines; other browsers get a simple reveal.
- Phones and touch screens get a lighter page. These are switched off there: the cursor-tilting hero plate and its scroll parallax, magnetic buttons, card spotlights, the blurred navigation backing (it is a plain solid bar instead), the stacking cards' scale-and-dim effect, and every animation of the font's weight or width (the "heavy" headline, step numerals, footer word). What is left on phones animates only position and opacity.
- The chalk image is skipped on phones.
- The font is Archivo, licensed under the SIL Open Font License, subset to Latin characters. The design leans on its width axis (62% condensed to 125% expanded).
