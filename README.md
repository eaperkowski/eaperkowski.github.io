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

- `_layouts/default.html` and `_includes/` hold the shared Option C sidebar, navigation, and document head.
- `assets/css/style.css` holds the site styles, including the stacked mobile layout.
- `index.html`, `research/`, `publications/`, `teaching/`, `blog/`, and `cv/` hold the page copy.
- `images/profile.png` is the circular headshot.
- `files/cv.pdf` is the public CV.
- `files/papers/` and `files/bib/` hold paper PDFs and BibTeX entries.
