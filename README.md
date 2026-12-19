# Evan A. Perkowski, Ph.D.

Academic website for [eaperkowski.github.io](https://eaperkowski.github.io).

The site is a small Jekyll project with one shared layout, one stylesheet, and six content pages: Home, Research, Publications, Teaching, Blog, and CV. GitHub Pages builds it from the `master` branch.

## Local preview

```bash
bundle install
bundle exec jekyll serve
```

Then open `http://localhost:4000`.

A plain Jekyll install also works:

```bash
jekyll serve
```

## Files

- `_layouts/default.html` and `_includes/` hold the shared Liquid Glass layout, sidebar, navigation, and document head.
- `assets/css/style.css` holds the light and dark themes, glass surfaces, sticky sidebar, and stacked mobile layout.
- `assets/js/theme.js` follows the system light or dark preference on each load, keeps the manual toggle for the current page, and updates if the system preference changes while the page is open.
- `index.html`, `research/`, `publications/`, `teaching/`, `blog/`, and `cv/` hold the page copy.
- `images/profile_field.jpg` is the circular headshot. Other files in `images/` are section photos and figures.
- `_data/scholar_metrics.json` holds the Google Scholar citation, h-index, and i10-index values shown on the Publications page. Update the numbers and `as_of` date there by hand.
- `files/cv.pdf` is the public CV.
- `files/papers/` and `files/bib/` hold paper PDFs and BibTeX entries.
