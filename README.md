# Adminize: Bootstrap 5 Admin Template

Created by **[Pixellize](https://pixellize.io)**.

**[🔗 Live Preview](https://shubham-ralli.github.io/adminize/)**

Multi-page admin panel template. Plain HTML + CSS + Bootstrap 5.3 + vanilla JS. No build step and no internet needed: every library and font is stored in the project. Open `index.html` in a browser.

[![Adminize dashboard in light mode](assets/screenshots/dashboard-light.png)](https://shubham-ralli.github.io/adminize/)

<details>
<summary>Dark mode</summary>

![Adminize dashboard in dark mode](assets/screenshots/dashboard-dark.png)

</details>

## Pages
| File | Page |
|---|---|
| `index.html` | Dashboard (stats, charts, recent orders, activity) |
| `orders.html` | Orders table: search, filter, sort, pagination, CSV export, Add Order modal |
| `order-detail.html` | Order details + printable invoice (`?id=1042`) |
| `products.html` | Product grid with search, category filter, sort, pagination |
| `product-add.html` | Add / edit product form with validation |
| `customers.html` | Customers table + one modal for Add and Edit |
| `users.html` | Roles + team members + invite modal |
| `settings.html` | General / Notifications / Security tabs |
| `profile.html` | Profile with activity and edit tabs |
| UI Elements (21 pages) | `alerts`, `avatars`, `badges`, `breadcrumb`, `buttons`, `cards`, `carousel`, `dialogs`, `dropdowns`, `images`, `links`, `list`, `notifications`, `pagination`, `popovers`, `progress-bar`, `ribbons`, `spinners`, `tabs`, `tooltips`, `videos` `.html`. Every demo card has a **Code** button to copy its HTML |
| `faq.html` | FAQ in three styles: spaced accordion with search, two-column accordion, open answers with a contact box |
| `pricing-tables.html` | Pricing: plans with a monthly/yearly switch, one-time licenses, compact four-plan row |
| `basic-tables.html` | Static tables in five styles: default, hover with actions, striped compact, without header, bordered |
| `data-tables.html` | Three data tables: search, sortable columns, rows per page, filters, selection, actions, CSV download |
| `form-elements.html` | Every form control: inputs, selects, searchable select, textarea, states, input groups, file, checkbox/radio, switches, drag & drop zone |
| `form-layout.html` | Form layouts: basic, with icons, contact form, sectioned form with option cards |
| `blank.html` | Starter for new pages |
| `login.html`, `register.html`, `forgot-password.html`, `verify-otp.html`, `404.html` | Pages without sidebar (`verify-otp.html`: 6-digit code with paste, autofill and resend timer) |

## Files
```
css/style.css     all styling (tokens at the top)
js/layout.js      shared sidebar, topbar, footer + saved theme
js/app.js         dark mode, sidebar collapse, delete confirm, toasts, validation
js/dashboard.js   Chart.js charts (dashboard only)
js/table.js       live search, filters, pagination for tables (TableKit)
js/code-preview.js  "Code" buttons on the UI Elements pages

css/vendor/       third-party CSS (do not edit; override in css/style.css)
  bootstrap.min.css           Bootstrap 5.3.3
  bootstrap-icons.min.css     Bootstrap Icons 1.11.3
  fonts/                      bootstrap-icons.woff2/.woff, Inter variable font (latin + latin-ext)
js/vendor/
  bootstrap.bundle.min.js     Bootstrap 5.3.3 (includes Popper)
  chart.umd.min.js            Chart.js 4.4.1
```

To upgrade a library, download the new file from its official site / npm and replace the file in `vendor/` with the same name.

## Topbar search
Type in the topbar search (or press `/`) to find any page in the sidebar menu; Enter opens the first result. It searches the `menu` in `js/layout.js`, so new pages show up automatically.

## Customize
- **Brand color:** in `css/style.css` change `--app-primary` / `--app-primary-rgb` (buttons, chart, selection) and `--app-link` / `--app-link-rgb` (accent used as text: links, active icons). The dark theme has its own lighter pair so text stays readable. Surfaces stay neutral grey on purpose: the accent is used on a few things only.
- **Money and order numbers:** add `class="num"` to show a figure in Geist Mono with aligned digits.
- **Brand name / menu:** edit `brand` and the `menu` array in `js/layout.js`. For a submenu give the item `children: [{ page, href, text }, ...]` instead of `href`.
- **Collapsed sidebar:** the "Collapse" button at the bottom of the sidebar shrinks it to icons. Hovering it then opens the full menu on top of the page without moving the content.
- **New page:** copy `blank.html`, change `<title>`, `<body data-page="...">` and the page header. Add the page to `menu` with the same `page` value so its link highlights.
- **Dark mode colors:** the `[data-bs-theme="dark"]` block in `css/style.css`.

## Design rules
- One primary button per page (top-right of the page header).
- Buttons: `btn-sm` 32px (tables), default 38px, `btn-lg` 46px (auth pages).
- Status colors: Paid/Active = success, Pending = warning, Shipped = info, Cancelled/Blocked = danger, Draft = secondary (`badge badge-soft-*`).
- Form buttons sit bottom-right: Cancel (`btn-light`) then Save (`btn-primary`).

## Helpers (`js/app.js`)
| Attribute | What it does |
|---|---|
| `data-confirm="Delete X?"` | Confirm modal; on Delete removes the closest `tr` or `[data-item]` (replace with your API call) |
| `data-check-all` | Header checkbox selects every row |
| `data-toggle-password="#id"` | Show / hide password |
| `form.needs-validation` + `novalidate` | Bootstrap validation styles |
| `form[data-demo-submit="Saved"]` | Stops real submit, shows a toast (remove when wiring a backend) |
| `data-toast="msg"` | Toast on click (placeholder for actions without a backend) |
| `data-copy="text"` | Copy text (empty = current page URL) |
| `data-print` | Print the page (sidebar, topbar and buttons are hidden in print) |
| `data-demo-file` on `<input type="file">` | Toast with the chosen file name |
| `data-modal-title`, `data-modal-submit`, `data-modal-toast`, `data-modal-fill='{"#id":"value"}'` | On the button that opens a modal: reuse one modal for Add and Edit |
| `page.html#modalId` | Opens that modal when the page loads |
| `data-otp` on a wrapper of one-digit inputs | Moves to the next box as you type, Backspace goes back, a pasted or SMS-autofilled code fills all boxes |
| `data-resend="30"` | Button counts down 30s before a code can be resent |
| `data-copy-from="#id"` | Copies another field's value |
| `data-card-number` | Formats a card number in groups of four |
| `data-match="#password"` | Confirm field must equal the other field |
| `data-dropzone` on `<label for="fileId">` | Drag & drop files onto a file input, shows the chosen names |
| `showToast("msg", "success")`, `copyText("text")` | From your own code |

## Tables: search + pagination (`js/table.js`)
Load `js/table.js` after `js/app.js`, then wrap a table and its controls in `data-table`:

```html
<div class="card" data-table data-per-page="10" data-label="orders">
  <input type="search" class="form-control" data-table-search>
  <select class="form-select" data-table-filter="status">  <!-- matches <tr data-status="paid"> -->
    <option value="">All</option><option value="paid">Paid</option>
  </select>
  <select class="form-select" data-table-per-page>...</select>
  <table class="table">...</table>
  <span data-table-info></span>
  <ul class="pagination" data-table-pagination></ul>
</div>
```

- Any number of tables per page: each keeps its own search text, filters and page, and only reads controls inside its own wrapper.
- Sorting: add `data-sort` to a `<th>` (click cycles A→Z, Z→A, off). Put `data-sort-value="2026-11-25"` on a cell when its text does not sort well (dates). Or a `<select data-table-sort>` with values like `price:asc` that sort by `data-price` on each row.
- Export: a button with `data-table-export` inside the wrapper, or `data-table-export="#wrapperId"` anywhere, downloads the filtered rows as CSV. Add `data-no-export` to a `<th>` to leave that column out.
- Card grids: put `data-table-body` on the element whose children are the cards (see `products.html`). Search, filters, sort select and pagination work the same.
- Rows deleted with `data-confirm` (or added by your code) are picked up automatically.
- JS API: `TableKit.get(el).search('text')`, `.goTo(2)`, `.sortBy('price', 'desc')`, `.exportCSV()`, `.refresh()`. A `table:change` event fires on the wrapper after each update.
- Works on the rows already in the HTML. For thousands of rows, paginate on the server instead.

The sample data and forms are static demos: there is no backend.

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
