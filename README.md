# Lake Simcoe Movers website

The website for www.lakesimcoemovers.com: the home page with the "Moving?" opener, rates, moving supplies, the quote form and the town pages for Newmarket, Bradford and Beaverton.

## How it's published

GitHub builds the site and publishes it on GitHub Pages every time something changes on the `main` branch. You can also publish by hand: **Actions** tab > **Publish website** > **Run workflow**.

- Rates, the supply list and the town pages are near the top of `build.mjs`.
- The look is in `src/css/site.css`. The quick-answers helper and the forms are in `src/js/site.js`.
- Photos, the logo and fonts are in `src/img` and `src/fonts`.

## Contact email

The email address shown on the site is a repository setting, not part of the code: **Settings > Secrets and variables > Actions > Variables > `LSM_CONTACT_EMAIL`**. Change it there, then run **Publish website** again.

## Forms

Until a form address is set as `FORM_ENDPOINT` in `src/js/site.js`, each form gives the visitor a ready-made email to send, plus a button to copy their details.

## Build it yourself

```
node build.mjs
```

The finished site goes in `dist/`.
