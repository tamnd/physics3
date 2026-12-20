# physics3

This repository holds the website of Physics 3.0 at https://physics3.tamnd.com.

Physics 3.0 is a handbook of all of physics, from the first pushes and pulls to current research, by Duc-Tam Nguyen, in English and Vietnamese. Each volume has the text with derivations, experiments at home, real data, simulations, exercises with solutions, and a Lean declaration for each law and derivation that Lean can state. The text lives in [physics3-handbook](https://github.com/tamnd/physics3-handbook), the Lean source in [physics3-lean](https://github.com/tamnd/physics3-lean), and the tools that check and build the books in [physics3-agent](https://github.com/tamnd/physics3-agent). This repository holds the static sources of the site; physics3-agent builds the pages of the volumes from the books and deploys the site.

## Layout

| Path | Contents |
| --- | --- |
| `shell/` | The hand-written part of the site: `index.html` (the home page, a shelf of the books), `map/index.html` (the shelves, the levels and the reading paths), `about/index.html` (who the handbook is for, how a volume works, the author), `vi/` (the same pages in Vietnamese), `404.html` and `vi/404.html` (the page for a URL with no file), `css/physics3.css`, `css/read.css` (the pages of the volumes), `js/theme.js` (the light and dark switch), the fonts, the favicon, `robots.txt`, `sitemap.xml` and `_headers`. |
| `shell/layout/` | `page.html`, the template of the generated pages of the volumes. The build does not copy it to the site. |
| `wrangler.jsonc` | The Worker `physics3`: the folder of static assets, the 404 page, the paths of the reader that go to the Worker first, and the domain physics3.tamnd.com. |
| `.github/workflows/check.yml` | Installs physics3-agent and runs the build with its checks. |

This repository holds only the static sources. The tools that build, check and deploy the site are in [physics3-agent](https://github.com/tamnd/physics3-agent), in its `site/` folder, and run as `phb site`. They write two folders here that git ignores: `site/`, the generated pages of the volumes, and `public/`, the assembled site.

The site has no framework and loads nothing from other sites. The CSS is one file. Small scripts set the theme and move the figures; without JavaScript the page shows the static figures. The moving figures come from physics3-agent (`site/figures/`): the build copies their scripts to `/figures/`, and the about page loads `figures.js`, `orbit.js` and `projectile.js`. Light is the default, and a switch in the header changes to dark and keeps the choice in the browser. The site uses one typeface, Libertinus Serif, which is also the typeface of the PDF books. It is under the SIL Open Font License and served from the site itself. Code uses the monospace font of the system. KaTeX typesets the formulas at build time, so the pages need no script to show a formula.

## Build and preview

Install physics3-agent once (it needs Python 3.14 and [uv](https://docs.astral.sh/uv/)), then run the commands in this folder, or give it with `--site`:

```sh
uv tool install --from git+https://github.com/tamnd/physics3-agent phb
phb site build --check
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. The build needs Python 3, rsync, and Node with npm. On the first run it installs KaTeX with `npm ci` into `~/.cache/phb/node`.

The static figures and the table of the shelves are computed by `phb site gen`, which writes them into the pages of `shell/` between the `<!-- gen:NAME -->` markers (`about/index.html`, `map/index.html` and the same pages under `vi/`). Run it after a change to the figure code in physics3-agent (`site/gen.py`). `phb site gen --check` fails when a computed part is not current, and `phb site build --check` runs it too.

## The volumes on the web

The pages under `/read/` come from the handbook. `phb site sync` takes [physics3-handbook](https://github.com/tamnd/physics3-handbook) at a branch, tag or commit (default `main`), draws its figures, writes a page for each chapter or section into `site/read/` with `shell/layout/page.html`, and then builds and checks the site:

```sh
phb site sync                 # the handbook at main
phb site sync --ref v0.1.0    # the handbook at a tag
phb site deploy               # then deploy
```

The home page is a shelf of the books that have written chapters. The build fills three markers of `index.html` and `vi/index.html` from `site/read/volumes.json` (and `site/vi/read/volumes.json`): `<!-- shelf:css -->` becomes the link to the colours of the shelves, the text between `<!-- shelf:books -->` and `<!-- /shelf:books -->` becomes a row of covers for each stage (school, university, beyond) with the state of each book and its links, and the text between `<!-- shelf:next -->` and `<!-- /shelf:next -->` becomes the spines of the next volumes. Without `site/read/`, the home page keeps the link to `/read/` that is between the markers. Each cover is drawn from the data of its volume by physics3-agent (`phb/cover.py`): the colour of the shelf, the code, the title, the level and a picture for the shelf. The same cover is on the page of the volume and in its PDF and EPUB. The figures name the program that draws them, in a `data-source` attribute and an HTML comment.

## Deploy

The site is served at https://physics3.tamnd.com by the Cloudflare Worker `physics3`, which serves the files of `public/` as static assets. The settings, with the custom domain, are in `wrangler.jsonc`.

The pages of a chapter of the reader are in one file, the pack of the chapter, and the code of the Worker (`site/worker.js` of physics3-agent) gives each page from its pack. Only the paths of the reader with no dot (`/read/*` and `/*/read/*`) go to the Worker first (`run_worker_first`). A page load of a URL with no file gets the nearest `404.html` with the status 404 and runs no Worker code (`"not_found_handling": "404-page"`), so it does not count against the 100,000 Worker requests a day of Workers Free. Other requests with no file, as from a bot that sends no `Sec-Fetch-Mode` header, still go to the Worker, which gives them the same 404 page. The packs need physics3-agent with `run_worker_first` support in `site/pack.py`; an older one does not pack the pages with this `wrangler.jsonc`.

```sh
phb site deploy
```

The command builds and checks the site and then runs `npx -y wrangler@4 deploy` in this folder, which uploads the changed files and attaches the custom domain. It needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. When they are not in the environment, it reads them from `$HOME/data/.env`, or from the file in `PHYSICS3_ENV`. It never prints them.

## License

The code of the site shell is under the MIT License, see [LICENSE](LICENSE). The text and the figures of Physics 3.0, and the pages generated from them, are under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The fonts in `shell/fonts/` are under the SIL Open Font License 1.1, see the `OFL-*.txt` files next to them. KaTeX and its fonts are under the MIT License, see `public/katex/LICENSE.txt` after a build.
