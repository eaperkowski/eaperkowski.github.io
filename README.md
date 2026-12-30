# Evan A. Perkowski, Ph.D.

Source for my academic website, [eaperkowski.github.io](https://eaperkowski.github.io). I am a plant ecophysiologist and terrestrial ecosystem ecologist in the Department of Biological Sciences at Texas Tech University.

The site is a small, custom Jekyll project. GitHub Pages builds and publishes it automatically from the `master` branch.

## Pages

| Page | Source | Contents |
| --- | --- | --- |
| Home | `index.html` | Research summary and questions, Teaching & Mentoring, Selected Publications |
| Research | `research/index.html` | Research themes with figures |
| Publications | `publications/index.html` | Full publication list with DOI, PDF, and Summary links |
| Teaching | `teaching/index.html` | Courses, mentoring, and student feedback |
| Blog | `blog/index.html`, `_posts/` | Plain-language summaries of each paper |
| CV | `cv/index.html`, `files/cv.pdf` | Public CV |

`about.html`, `portfolio.html`, `resume.html`, `talks.html`, and `year-archive.html` are redirects from the old template and are kept out of the sitemap.

## Local preview

```bash
bundle install
bundle exec jekyll serve
```

Then open `http://localhost:4000`. Local builds skip the analytics script, which loads only when `JEKYLL_ENV=production` (as on GitHub Pages).

## Layout and styling

- `_layouts/default.html` is the shared page layout. `_layouts/post.html` is used for blog posts.
- `_includes/head.html` holds metadata: page descriptions, Open Graph and Twitter tags, Person structured data (JSON-LD), and the GoatCounter analytics snippet.
- `_includes/sidebar.html` and `_includes/nav.html` hold the profile sidebar and navigation.
- `assets/css/style.css` is the single stylesheet. It uses the "Canopy" scheme: a dark green sidebar band (`#1e3a28`), a cream page (`#f7f3e8`), and green headings and links (`#235233`). Pages load it as `style.css?v=N`; increase `N` after each CSS change so browsers fetch the new file.
- `assets/js/theme.js` follows the system light or dark preference.
- `assets/js/lightbox.js` opens figures on the Home and Research pages at full size.

## Common updates

- **New paper:** add it to `publications/index.html`. Put the PDF in `files/papers/` (only when the license allows) and BibTeX in `files/bib/`. For a summary, add a post in `_posts/` named `YYYY-MM-DD-short-title.md` and copy the front matter from an existing post. To feature it on the homepage, edit Selected Publications in `index.html`.
- **Citation metrics:** update the numbers and `as_of` date in `_data/scholar_metrics.json`.
- **CV:** replace `files/cv.pdf`.
- **Images:** keep display images in `images/` at about twice their on-screen width. Full-resolution figures for the lightbox go in `images/full/`.

## Search and analytics

- `jekyll-sitemap` writes `/sitemap.xml`, and `robots.txt` points to it.
- Page views are tracked with [GoatCounter](https://eaperkowski.goatcounter.com/), which uses no cookies.

## License

`LICENSE` is the MIT license carried over from the original Minimal Mistakes theme by Michael Rose.
