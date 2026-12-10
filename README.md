# simpsonsoftwaresolutions.com

Static website for Simpson Software Solutions. Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

## Files

```
index.html                 home page
css/styles.css             all styles (colors are variables at the top)
js/main.js                 mobile menu, footer year, demo dashboard animation
demos/<demo>/index.html    chooser page for each demo (food-truck, contractor,
                           machine-dashboard, job-tracker)
demos/<demo>/a|b|c.html    three versions of each demo, each an invented business
demos/demo.css, demo.js    shared demo styles and behavior (forms, cart, sign-in,
                           live sample data, CSV export). Nothing is sent anywhere.
demos/*.html               old demo URLs, now redirects to the folders
404.html                   page-not-found
favicon.svg                tab icon (swap when the logo is ready)
CNAME                      custom domain for GitHub Pages
```

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

Then go to http://localhost:8000.

## Change the colors

Edit the variables at the top of `css/styles.css`:

```css
--accent: #0F766E;  /* buttons, links, highlights */
--soft:   #CDEFE0;  /* mint panels and tags */
--ground: #F3F6F3;  /* page background */
--ink:    #0F2A2B;  /* text and dark blocks */
```

## Put it online (GitHub Pages)

1. Create a public repo, for example `esimpson07/simpsonsoftwaresolutions-site`, and push these files to the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment**, set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Under **Custom domain**, enter `simpsonsoftwaresolutions.com` (the `CNAME` file already holds it).
4. At your domain registrar, add these DNS records:
   - `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` pointing to `esimpson07.github.io`
5. Once the domain check passes (DNS can take up to a day), tick **Enforce HTTPS**.

Check GitHub's current Pages docs before setting DNS, in case the addresses change.

## Before launch

- [ ] Set up the business email. Every contact link uses `hello@simpsonsoftwaresolutions.com`; change it in `index.html`, the `demos/` pages and `404.html` if you use another address.
- [x] Replace the four demo placeholder pages with the real demos.
- [ ] Swap `favicon.svg` for the logo once it exists.
- [ ] Re-read the About section and prices.
