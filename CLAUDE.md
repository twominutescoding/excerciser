# Excerciser

Static web app (no build step): `index.html` + `js/*.js` + `css/style.css`, deployed from `master`.

## Version
`APP_VERSION` in `js/config.js` (format `v1.0.0_NNN`, NNN = zero-padded fix number) is shown in the top-right corner so the user can see
which build is live. **Before every push, increase the fix number by one** (001 → 002 → 003) and include it in the pushed commits.
