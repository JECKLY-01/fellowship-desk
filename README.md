# Fellowship Desk (demo partner site)

A second agent site for Opportunity Finder. It is a student demo, not affiliated with any organisation listed.

## Publish it on GitHub Pages

1. On GitHub, create a **public** repository named `fellowship-desk`.
2. Upload everything inside this folder, keeping the subfolders (`runtime/`, `bridge/`, `data/`). Include the empty file `.nojekyll`.
3. In the repository, open **Settings**, then **Pages**, and choose **Deploy from a branch**, `main`, `/ (root)`.
4. After a few minutes, open `https://YOURNAME.github.io/fellowship-desk/`.

Its network URL is `https://YOURNAME.github.io/fellowship-desk/fellowship_network`.

## Connect the main site to it

From `artifacts/opportunity-finder`:

    node tools/connect-partner.mjs https://YOURNAME.github.io/fellowship-desk/fellowship_network

Then publish the main site again.

## Listings

`data/listings.json` was filled from official pages on 25 December 2026. Re-check every entry before you rely on it. The partner receives only field and level, so it never answers "eligible".
