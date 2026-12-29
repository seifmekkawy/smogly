# Smogly store

Plain HTML, CSS and JavaScript streetwear store. No build step.

## Files
- `index.html`, `collections.html`, `product.html`, `checkout.html`, `contact.html`, `policy.html`: the site pages
- `css/style.css`: all styles
- `js/main.js`: behaviour (cart, slider, filters, checkout) and store settings (`STORE`)
- `js/products.js`: the products (written by `admin.html`)
- `img/`: logo and product photos
- `admin.html`: product editor for the owner (open it from the folder on your computer)
- `mobile-preview.html`: shows the site inside a phone frame

## Settings to fill in before launch
In `js/main.js`, the `STORE` block: delivery fee, WhatsApp number, InstaPay and Vodafone Cash details.

## Updating products
1. Open `admin.html`, edit, press **Export to site**.
2. Unzip into the site folder (replace files).
3. Commit and push, or upload the folder to the host.
