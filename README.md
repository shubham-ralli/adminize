# Adminize: Free Admin Dashboard Template

Created by **[Pixellize](https://pixellize.io)**.

[![Live Preview](https://img.shields.io/badge/Live%20Preview-2457d6?style=for-the-badge&logo=googlechrome&logoColor=white)](https://shubham-ralli.github.io/adminize/)
[![MIT License](https://img.shields.io/badge/License-MIT-171717?style=for-the-badge)](LICENSE)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-PayPal-0070ba?style=for-the-badge&logo=paypal&logoColor=white)](https://www.paypal.com/ncp/payment/3PFN6YLD8MX3N)

A multi-page admin panel template with 42 ready pages. Plain HTML, CSS, Bootstrap 5.3 and vanilla JavaScript: no npm, no build step and no internet needed, because every library, font, image and video is stored in the project. Open `index.html` in a browser and it runs.

[![Adminize dashboard in light mode](assets/screenshots/dashboard-light.png)](https://shubham-ralli.github.io/adminize/)

<details>
<summary>Dark mode</summary>

![Adminize dashboard in dark mode](assets/screenshots/dashboard-dark.png)

</details>

## Screenshots

| | |
|---|---|
| [![Orders](assets/images/screen-orders.jpg)](https://shubham-ralli.github.io/adminize/orders.html)<br>**Orders**: search, filters, sorting, CSV export | [![Data tables](assets/images/screen-data-tables.jpg)](https://shubham-ralli.github.io/adminize/data-tables.html)<br>**Data tables** (dark mode): three independent tables |
| [![Products](assets/images/screen-products.jpg)](https://shubham-ralli.github.io/adminize/products.html)<br>**Products**: card grid with search and sort | [![Pricing](assets/images/screen-pricing-tables.jpg)](https://shubham-ralli.github.io/adminize/pricing-tables.html)<br>**Pricing**: monthly / yearly switch |
| [![Form layout](assets/images/screen-form-layout.jpg)](https://shubham-ralli.github.io/adminize/form-layout.html)<br>**Form layout** (dark mode): validation, sectioned form | [![UI Elements](assets/images/screen-buttons.jpg)](https://shubham-ralli.github.io/adminize/buttons.html)<br>**UI Elements**: 21 pages, copy any demo's HTML |

## Features

- **42 pages**: dashboard, orders, products, customers, users, settings, profile, forms, tables, pricing, FAQ, 21 UI element pages, sign-in pages and a 404 page.
- **Light and dark mode**, remembered per visitor; the first visit follows the system setting.
- **Sidebar** with submenus, a collapsed icon-only mode that opens on hover, and a slide-out menu on phones.
- **Data tables** with live search, filters, sortable columns, rows per page, pagination and CSV export, any number per page.
- **Forms** with validation, input groups, OTP code boxes, drag & drop upload and password match.
- **Topbar search** that finds any page in the menu (press `/`).
- **Design tokens**: change the brand color in one place and the whole template follows.
- **Works offline**: Bootstrap, icons, Chart.js, Inter and Geist Mono fonts are all local.
- **Accessible basics**: labels on every control, keyboard focus rings, `aria` on icon buttons, reduced-motion support.

## Quick start

```bash
git clone https://github.com/shubham-ralli/adminize.git
cd adminize
open index.html
```

Or download the ZIP from GitHub and double-click `index.html`. For live reload while you edit, open the folder in VS Code and use the Live Server extension.

## Pages

| Section | Pages |
|---|---|
| **Main** | `index.html` dashboard (stats, revenue chart with range switch, category ranking, recent orders, activity) · `orders.html` · `order-detail.html` (printable invoice, `?id=1042`) · `products.html` · `product-add.html` · `customers.html` |
| **Admin** | `users.html` (roles, team, invite) · `settings.html` (general, notifications, security) · `profile.html` |
| **UI Elements** | `alerts` · `avatars` · `badges` · `breadcrumb` · `buttons` · `cards` · `carousel` · `dialogs` · `dropdowns` · `images` · `links` · `list` · `notifications` · `pagination` · `popovers` · `progress-bar` · `ribbons` · `spinners` · `tabs` · `tooltips` · `videos` (`.html`) |
| **Forms** | `form-elements.html` (every control and state) · `form-layout.html` (basic, with icons, contact, sectioned) |
| **Tables** | `basic-tables.html` (five static styles) · `data-tables.html` (search, sort, filter, pages, CSV) |
| **Pages** | `pricing-tables.html` · `faq.html` (searchable) · `404.html` · `blank.html` (starter for new pages) |
| **Authentication** | `login.html` · `register.html` · `forgot-password.html` · `verify-otp.html` (6-digit code, paste / SMS autofill, resend timer) |

All data is sample data and every form is a demo: there is no backend. Each place where you connect your own API is marked in the code.

## Files

```
index.html, orders.html, ...   one HTML file per page
css/style.css                  all styling (design tokens at the top)
js/layout.js                   shared sidebar, topbar, footer, menu and topbar search
js/app.js                      dark mode, sidebar, toasts, modals, validation and other helpers
js/table.js                    TableKit: search, filters, sorting, pagination, CSV export
js/dashboard.js                dashboard charts (Chart.js)
js/code-preview.js             "Code" buttons on the UI Elements pages
assets/screenshots/            README images
assets/images/, assets/video/  sample media used by the UI pages

css/vendor/                    Bootstrap 5.3.3, Bootstrap Icons 1.11.3, fonts (do not edit)
js/vendor/                     Bootstrap 5.3.3 bundle, Chart.js 4.4.1 (do not edit)
```

To upgrade a library, download the new file from its official site or npm and replace the file in `vendor/` with the same name.

## Customize

- **Brand color:** in `css/style.css` change `--app-primary` / `--app-primary-rgb` (buttons, charts, selection) and `--app-link` / `--app-link-rgb` (accent used as text: links, active icons). The dark theme has its own lighter pair so text stays readable.
- **Brand name and menu:** edit `brand` and the `menu` list in `js/layout.js`. For a submenu give an item `children: [{ page, href, text }, ...]` instead of `href`.
- **New page:** copy `blank.html`, change `<title>`, `<body data-page="...">` and the page header, then add it to `menu` with the same `page` value so its link highlights.
- **Sidebar:** it stays dark in both themes. Remove `data-bs-theme="dark"` from the sidebar in `js/layout.js` to let it follow the page theme.
- **Money and IDs:** add `class="num"` to show a figure in Geist Mono with aligned digits.
- **Dark mode colors:** the `[data-bs-theme="dark"]` block at the top of `css/style.css`.

## Design rules

- One primary button per page, at the top right of the page header.
- Buttons: `btn-sm` 32px (tables), default 38px, `btn-lg` 46px (sign-in pages).
- Status colors: success = paid / active, warning = pending, info = shipped, danger = cancelled / failed, secondary = draft (`badge badge-soft-*`).
- Form buttons sit at the bottom right: Cancel (`btn-light`), then Save (`btn-primary`).

## Helpers (`js/app.js`)

Add these attributes in HTML; no extra JavaScript needed.

| Attribute | What it does |
|---|---|
| `data-theme-toggle` | Switches light / dark (remembered) |
| `data-sidebar-collapse` | Icon-only sidebar (remembered) |
| `data-confirm="Delete X?"` | Confirm dialog, then removes the closest `tr` or `[data-item]` (replace with your API call) |
| `data-check-all` | Header checkbox selects the visible rows |
| `data-toggle-password="#id"` | Show / hide a password |
| `form.needs-validation` + `novalidate` | Bootstrap validation styles |
| `form[data-demo-submit="Saved"]` | Stops the real submit and shows a toast (remove when you connect a backend) |
| `data-toast="msg"` | Toast on click |
| `data-copy="text"`, `data-copy-from="#id"` | Copy text or another field's value |
| `data-print` | Print the page (sidebar, topbar and buttons are hidden) |
| `data-modal-title`, `data-modal-submit`, `data-modal-toast`, `data-modal-fill='{"#id":"value"}'` | On the button that opens a modal: one modal for Add and Edit |
| `page.html#modalId` | Opens that modal when the page loads |
| `data-otp`, `data-resend="30"` | One-digit code boxes with paste / autofill, resend countdown |
| `data-card-number`, `data-match="#password"` | Card number in groups of four, confirm field must match |
| `data-dropzone` on `<label for="fileId">` | Drag & drop files onto a file input |
| `data-filter-items="#list .item"` | Live search over a list (FAQ) |
| `data-billing` | Monthly / yearly price switch (pricing) |
| `showToast("msg", "success")`, `copyText("text")` | From your own code |

## Tables (`js/table.js`)

Load `js/table.js` after `js/app.js`, then wrap a table and its controls in `data-table`:

```html
<div class="card" data-table data-per-page="10" data-label="orders">
  <input type="search" class="form-control" data-table-search>
  <select class="form-select" data-table-filter="status">  <!-- matches <tr data-status="paid"> -->
    <option value="">All</option><option value="paid">Paid</option>
  </select>
  <select class="form-select" data-table-per-page>...</select>
  <table class="table">
    <thead><tr><th data-sort>Order</th><th data-sort>Date</th><th data-no-export>Actions</th></tr></thead>
    <tbody>...</tbody>
  </table>
  <span data-table-info></span>
  <ul class="pagination" data-table-pagination></ul>
  <button class="btn btn-light" data-table-export>Export CSV</button>
</div>
```

- Any number of tables per page; each keeps its own search, filters, sort and page.
- Sorting: `data-sort` on a `<th>` (A→Z, Z→A, off). Put `data-sort-value="2026-11-25"` on cells whose text does not sort well, like dates.
- Card grids: put `data-table-body` on the element whose children are the cards (see `products.html`).
- JS: `TableKit.get(el).search('text')`, `.goTo(2)`, `.sortBy('price', 'desc')`, `.exportCSV()`, `.refresh()`.
- It works on rows already in the HTML. For thousands of rows, paginate on the server.

## Support

If Adminize saves you time, you can buy me a coffee. It keeps the free tools coming.

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-PayPal-0070ba?style=for-the-badge&logo=paypal&logoColor=white)](https://www.paypal.com/ncp/payment/3PFN6YLD8MX3N)

Found a bug or want a page added? [Open an issue](https://github.com/shubham-ralli/adminize/issues).

## License

Adminize is released under the [MIT License](LICENSE): free for personal and commercial projects.

It bundles these open-source files (their licenses stay with them):

| Library | Version | License |
|---|---|---|
| [Bootstrap](https://getbootstrap.com/) | 5.3.3 | MIT (header of `css/vendor/bootstrap.min.css`) |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 1.11.3 | MIT (header of `css/vendor/bootstrap-icons.min.css`) |
| [Chart.js](https://www.chartjs.org/) | 4.4.1 | MIT (header of `js/vendor/chart.umd.min.js`) |
| [Inter](https://rsms.me/inter/) font | variable (Fontsource 5.0.16) | SIL Open Font License 1.1 (`css/vendor/fonts/Inter-LICENSE.txt`) |
| [Geist Mono](https://vercel.com/font) font | variable (Fontsource 5.3.0) | SIL Open Font License 1.1 (`css/vendor/fonts/GeistMono-LICENSE.txt`) |

---

Made with ❤️ by **[Pixellize](https://pixellize.io)**. Find more free tools at [pixellize.io](https://pixellize.io).
