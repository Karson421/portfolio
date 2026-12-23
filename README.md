# Karson Sun · Graduate Software Engineer

**Please [click here to visit my portfolio website](https://karson421.github.io/portfolio/) or [view my CV online](https://karson421.github.io/portfolio/profile.html).**

Explore three university team projects through live applications, interactive case studies and code examples.

| Live application | Technology | Explore |
| --- | --- | --- |
| [Tavöla](https://tavola-20-89-97-249.sslip.io/) | React Native · Expo · TypeScript · ASP.NET Core 10 · PostgreSQL | [Case study](https://karson421.github.io/portfolio/work/tavola/) · [GitHub](https://github.com/Karson421/tavola) |
| [ArcanaVerse](https://arcanaverse-20-89-97-249.sslip.io/) | React · Vite · ASP.NET Core 10 · SQLite | [Case study](https://karson421.github.io/portfolio/work/arcanaverse/) · [GitHub](https://github.com/Karson421/arcanaverse) |
| [Pinkbook](https://pinkbook-20-89-97-249.sslip.io/) | SvelteKit · Express · Node.js · SQLite | [Case study](https://karson421.github.io/portfolio/work/pinkbook/) · [GitHub](https://github.com/Karson421/pinkbook) |

| Recipe planning | Card selection | Story discovery |
| --- | --- | --- |
| ![Tavöla week plan](assets/plan-480.webp) | ![ArcanaVerse draw](assets/draw-480.webp) | ![Pinkbook feed](assets/pinkbook-480.webp) |

## Engineering decisions

I built the portfolio with HTML, CSS and JavaScript. A reviewer can open a specific product screen without signing in to the demo or running an API.

- **Shareable state.** [Gallery navigation](gallery.js) checks the requested screen index and updates the image, caption and pressed state together. Try [the second ArcanaVerse screen](https://karson421.github.io/portfolio/work/arcanaverse/?screen=1), then replace the index with 99 to check the fallback.
- **Loading cost.** [Project pages](work/tavola/index.html) offer smaller images to narrow screens. The selected image gets priority while hidden views can load later. [The viewer](viewer.js) opens the full-size version.
- **Motion preferences.** [The homepage](site.js) and case studies share a saved preference. The system reduced-motion setting takes priority.

## What to look for

The three case studies describe university team projects. Each page separates my contribution from the wider product. I built the [portfolio itself](https://karson421.github.io/portfolio/#portfolio) as a personal project, including the interactive previews and the [SVG playground](https://karson421.github.io/portfolio/#play).

| Project | First screen | Engineering example |
| --- | --- | --- |
| Tavöla | Discover | Recipes remain usable if a dish image fails to load. |
| ArcanaVerse | Question | React assembles streamed AI text even when the network splits a character. |
| Pinkbook | Explore | A registration test checks the returned profile and signs in with the new account. |

## How it runs

GitHub Pages serves the static portfolio. A push to `main` builds and publishes only `dist/`. The homepage interactions work without AI credentials.

The three applications share one Ubuntu VM on Azure. Caddy routes each hostname to its own frontend and API. PostgreSQL stores Tavöla data. Pinkbook and ArcanaVerse each have a separate SQLite database.

## Local preview

Verified from a fresh clone on macOS arm64 with Node.js 26.13.1 and npm 11.20.0.

Install Git, Node.js with npm, tar and a POSIX shell. No environment file, database or API key is required. The external demo links still point to the hosted apps.

```sh
git clone https://github.com/Karson421/portfolio.git
cd portfolio
sh build.sh
npx --yes serve@14.2.4 dist --listen tcp://localhost:8190
```

Open [localhost:8190](http://localhost:8190/), select a case study and check [the printable CV](http://localhost:8190/profile.html). Run the checks below from a second terminal in the repository. Stop the server with Ctrl+C.

```sh
curl -fsSIL http://localhost:8190/profile.html
curl -fsS -D - -o /dev/null -H 'Range: bytes=0-99' http://localhost:8190/assets/arcana.mp4
```

The CV request should end at HTTP 200 after a redirect. The video should return HTTP 206. Rebuild after edits. Use the print action on the résumé page for a paper copy.

`build.sh` copies `work/`, the root HTML/CSS/JS files and only the assets tracked by Git into a clean `dist/`. Stage any new asset file (`git add`) before building, or it will be left out.

The WebGL effect adapts Pavel Dobryakov’s [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Font licences are in assets.

## Images and motion

Screenshots and editorial photos ship as responsive WebP variants next to the original JPEG/WebP file: `name-480.webp`, `name-800.webp` and (for wide product screenshots) `name-1200.webp`, plus `editorial/dinner|fridge|mountain|paris1|music1-480|800.webp`, `karson-480|800.webp` and a native-size `larder-mobile.webp`. Pages use `srcset`/`sizes`; the originals stay as the `src` fallback, the full-size image in the screenshot viewer and the social share cards. Regenerate a variant with `cwebp`:

```sh
cwebp -q 80 -m 6 -sharp_yuv -resize 800 0 -metadata none assets/stories.jpg -o assets/stories-800.webp
```

The Motion toggle stores `prism-motion` (`on` / `off`) in `localStorage`. Without a stored choice, mouse devices get the WebGL ink trail and touch devices stay static; a touch visitor can turn Motion on for the drifting prism wash. `prefers-reduced-motion` always forces the static version and hides the toggle. Case study pages read the same preference.

## Gallery and colour checks

The homepage and case studies use the same 11 views (5 Tavöla, 3 ArcanaVerse, 3 Pinkbook). Keep the pressed button, image, alt text and caption consistent. The case study reads a zero-based `?screen=` index. Missing or invalid values open the first view. Check the full preview and reload a link to a later screen.

In [edition.css](edition.css), adjacent projects share an edge colour. Each side fades into its own background over `clamp(48px, 8svh, 96px)`. Only the two internal joins blend. The outer edges against white stay distinct. The Let’s talk highlight uses a separate mask that reaches full opacity 28% down the section. Check the top edge with motion on, then check reduced motion.

## Walkthrough playback check

The Tavöla recording follows Chicken à la King from Discover to tomorrow’s dinner. The ArcanaVerse recording asks “How can I feel more at home in a new city?” and shows the three cards and the English answer. Pinkbook demonstrates title search and sorting.

Serve MP4 files with byte ranges enabled. A request with `Range: bytes=0-99` should return HTTP 206 and a Content-Range header. From a fresh tab, open the final chapter of each case study before playing the video. Tavöla should start near 0:14, ArcanaVerse near 0:19 and Pinkbook near 0:05. Collapse the walkthrough and verify playback pauses.
