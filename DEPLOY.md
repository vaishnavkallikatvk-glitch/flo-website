# Launching `greatbharatbeverages.com` on GitHub Pages

This folder is already prepared as a zero-build static site with `CNAME`, `.nojekyll`, `404.html`, `robots.txt`, `sitemap.xml`, canonical URLs, and Open Graph metadata for **`https://greatbharatbeverages.com`**.

---

## 1. Push to GitHub

1. Create a new GitHub repository (e.g., `flo-website`). If you use GitHub Free, make the repository **Public** to enable GitHub Pages.
2. In PowerShell inside this folder, connect and push:
   ```powershell
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

## 2. Enable GitHub Pages

1. Open your repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)`
3. Click **Save**. The included `CNAME` file automatically configures `greatbharatbeverages.com`.

## 3. Configure DNS for `greatbharatbeverages.com`

At your domain registrar's DNS settings, add:

| Type  | Name  | Value                 |
| ----- | ----- | --------------------- |
| `A`   | `@`   | `185.199.108.153`     |
| `A`   | `@`   | `185.199.109.153`     |
| `A`   | `@`   | `185.199.110.153`     |
| `A`   | `@`   | `185.199.111.153`     |
| `CNAME` | `www` | `<your-username>.github.io` |

Remove any conflicting `A` or `AAAA` parking records on `@`. After DNS propagates (usually 15 min – 2 hours), return to **Settings → Pages** and check **Enforce HTTPS**.

*(Note: verify the current GitHub Pages IPv4 addresses in GitHub's docs if DNS verification reports a mismatch.)*

---

## 4. Connect Remaining Launch Integrations

### A. Partner Form (`partner.html`)
`partner.html` already supports direct AJAX form submission with zero backend code:
1. Create a free form at **Formspree** (`https://formspree.io`) or **Web3Forms** (`https://web3forms.com`) pointing to `bharatbeveragesflo@gmail.com`.
2. Copy the form endpoint URL (e.g., `https://formspree.io/f/xxxxxxxx`).
3. Paste it into `data-endpoint=""` on `<form id="partnerForm" ...>` in `partner.html`.
   - **Formspree:** nothing else is needed.
   - **Web3Forms:** the endpoint is always `https://api.web3forms.com/submit`, and you must also add your access key as the first line inside the form: `<input type="hidden" name="access_key" value="YOUR-ACCESS-KEY">`.
4. Remove the `<p class="form-hint">` line under the buttons, which says the form opens an email draft.
5. Commit and push. Submissions will email you directly with inline success/error messages on the page.

### B. External Store Links (`index.html` `#shop`)
When your Amazon, Blinkit, Swiggy Instamart, or storefront listings go live:
- The site currently says **Coming soon near you** instead of offering orders. Change that text on the menu button (all pages), the homepage hero and `#shop` section, and the three buttons in `flavors.html`.
- Add the live product URLs to the three cards inside `<section class="shop" id="shop">` in `index.html`.

### C. Cookie-Free Analytics (Cloudflare Web Analytics)
1. Go to Cloudflare Dashboard → **Web Analytics** → **Add a site** → `greatbharatbeverages.com`.
2. Copy the single `<script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "..."}'></script>` snippet.
3. Paste it right before `</body>` on the HTML pages. No cookie consent banner is required; `privacy.html` already discloses cookie-free analytics.

### D. Post-Launch Content Swaps
- **Social Links:** Replace `<span class="footer-link-pending">Instagram (Coming Soon)</span>` and `Facebook (Coming Soon)` across the HTML files (including `404.html`) once your handles are live.
- **Nutrition Facts & Tender Coconut Size:** Nutrient figures are hidden until final. Once the lab-verified values arrive, add them to `index.html` and `flavors.html` (the old homepage panel is in git at commit `a11915d`; its styles are still in `style.css`), and add Tender Coconut's `ml` size.
- **Customer Reviews:** When you have verified customer quotes, re-add the `.reviews` section in `index.html` (its CSS styles are already preserved in `style.css`).
- **Search Console:** Submit `https://greatbharatbeverages.com/sitemap.xml` in Google Search Console after HTTPS is active.
