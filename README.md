# Forge OS website

The website of [Forge OS](https://github.com/abhijiths1998/forge-os): plain HTML, CSS
and JavaScript, no build step. To see it: `npx serve .`

- `index.html` the text, `style.css` the look, `site.js` the lake, themes and tabs
- Colours: the Forge 2.1 feature book; themes named after Forge's own
- Pictures: real screens of Forge 2.1 with sample files; icons from the apps
- Motion stops for visitors whose system asks for less of it

Hosted on Vercel at https://forgeos.page; a push to `main` publishes it. The branch `gh-pages` only sends visitors of the
old address, forgeworks.work.gd, there.

What is new: put a release's notes in `releases/<version>.txt` and run `node tools/changelog.mjs`.
`theme.js` holds the themes for both pages.
