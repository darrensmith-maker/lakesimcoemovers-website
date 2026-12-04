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

The moving quote, supply quote and contact forms send their details to a small Google Apps Script, which emails them to Darren's Lake Simcoe Movers Gmail. Press **Reply** on one of those emails to answer the customer. The script only ever emails Darren, never customers.

- The script's code is `google-apps-script/Code.gs`. It runs as the Apps Script project **Lake Simcoe Movers website forms** in Darren's Google account (script.google.com), deployed as a web app (execute as Me, access Anyone).
- Its web app address is `FORM_ENDPOINT` in `src/js/site.js`. If that is ever empty, or the script can't be reached, each form falls back to giving the visitor a ready-made email to send, plus a button to copy their details.
- If the emails ever stop, open the script, pick **authorize** next to Run, press **Run**, and tick every box on Google's permission screen.
- After changing `Code.gs`, paste it into the script and use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

## Build it yourself

```
node build.mjs
```

The finished site goes in `dist/`.
