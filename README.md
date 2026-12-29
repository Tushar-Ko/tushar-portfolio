# tushar-portfolio

Personal site for Tushar Kochar. Plain HTML, CSS and JavaScript, no build step. Hosted on GitHub Pages.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page and its fixed copy (hero, section headings, About, Contact) |
| `js/data.js` | Content lists: Lab projects, Wins cards, career timeline, passport stamps |
| `js/render.js` | Turns those lists into markup |
| `js/main.js` | Puts the lists on the page, dark mode, flip cards |
| `scripts/prerender.js` | Copies the lists into `index.html` for search engines and AI crawlers |
| `robots.txt`, `sitemap.xml` | Tell crawlers what to read |
| `assets/share.jpg` | Preview picture when the link is shared |
| `css/style.css` | All styling. Colours are at the top |
| `assets/Tushar-Kochar-CV.pdf` | The CV behind the Download CV button (button currently hidden, see the comment in `index.html`). Replace the file, keep the name |

## After editing `js/data.js`

Run `node scripts/prerender.js` and commit `index.html` too. Visitors always see the latest `data.js`, but many AI crawlers don't run JavaScript and only read what is in `index.html`.

If your job changes, also update the `application/ld+json` block at the top of `index.html`.

## Add a Lab project

Open `js/data.js`, copy the commented example block inside `LAB`, fill it in and push. Use `emoji` for a quick picture, or `art: "passport"` for the passport drawing.

## Add a country

Add a line to `PLACES` in `js/data.js` with the country, an emoji, a one-liner and two picture colours (light and dark mode).

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Custom domain

1. The `CNAME` file holds the domain (`tusharkochar.com`). Keep it in the repo.
2. At your domain registrar, add DNS records:
   - Apex domain (`tusharkochar.com`): four `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www`: a `CNAME` record pointing to `tushar-ko.github.io`
3. In the repo, go to Settings → Pages, enter the domain, and tick "Enforce HTTPS" once it's available.
