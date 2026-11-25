/* ==========================================================================
   Adminize — table.js
   Live search, filters, sorting, pagination and CSV export for any number of
   tables (or card grids) on one page. Every instance keeps its own state and
   only reads controls inside its own [data-table] wrapper, so instances never
   affect each other.

   <div class="card" id="ordersTable" data-table data-per-page="5" data-label="orders">
     <input type="search" data-table-search>
     <select data-table-filter="status">        matches <tr data-status="...">
       <option value="">All</option><option value="paid">Paid</option>
     </select>
     <select data-table-per-page>...</select>
     <select data-table-sort>                   "key:asc|desc", key = data-* name
       <option value="">Default</option><option value="price:asc">Price</option>
     </select>
     <table class="table">
       <thead><tr>
         <th data-sort>Order</th>               click to sort by this column
         <th data-sort>Date</th>                <td data-sort-value="2026-11-25"> overrides the text
         <th data-no-export>Actions</th>        left out of the CSV
       </tr></thead>
       <tbody> rows </tbody>
     </table>
     <span data-table-info></span>
     <ul class="pagination" data-table-pagination></ul>
     <button data-table-export>Export</button>  (or data-table-export="#ordersTable" anywhere)
   </div>

   Card grid instead of a table: put data-table-body on the element whose
   children are the items (search, filters, sort select and pagination work;
   header sorting and export need a <table>).

   JS: TableKit.get(el).search('x') / .goTo(2) / .sortBy('price', 'desc') /
       .exportCSV() / .refresh(). A "table:change" event fires after updates.
   ========================================================================== */
class TableKit {
  static get(el) {
    return el.tableKit || new TableKit(el);
  }

  static initAll(scope = document) {
    scope.querySelectorAll('[data-table]').forEach((el) => TableKit.get(el));
  }

  constructor(root, options = {}) {
    if (root.tableKit) return root.tableKit;
    root.tableKit = this;

    this.root = root;
    this.table = this.find('table');
    this.body = this.find('[data-table-body]') || this.table?.tBodies[0];
    if (!this.body) {
      console.warn('TableKit: no <tbody> or [data-table-body] inside', root);
      return;
    }

    this.perPage = Number(options.perPage ?? root.dataset.perPage ?? 10);
    this.label = root.dataset.label || 'entries';
    this.page = 1;
    this.query = '';
    this.filters = {};
    this.sort = null;          // { key: columnIndex | 'dataName', dir: 'asc' | 'desc' }
    this.nextIndex = 0;        // remembers original row order
    this.matchedRows = [];

    this.searchInput = this.find('[data-table-search]');
    this.filterInputs = this.findAll('[data-table-filter]');
    this.perPageInput = this.find('[data-table-per-page]');
    this.sortSelect = this.find('[data-table-sort]');
    this.sortHeaders = this.findAll('th[data-sort]');
    this.info = this.find('[data-table-info]');
    this.pager = this.find('[data-table-pagination]');
    this.checkAll = this.find('[data-check-all]');

    if (this.perPageInput) this.perPageInput.value = String(this.perPage);
    this.buildEmpty();
    this.buildSortHeaders();
    this.bindEvents();
    // Rows added/removed later (delete confirm, your own code) -> re-render
    this.observer = new MutationObserver(() => this.render());
    this.observer.observe(this.body, { childList: true });
    this.render();
  }

  // Only elements that belong to THIS wrapper (not to a nested [data-table])
  findAll(selector) {
    return [...this.root.querySelectorAll(selector)]
      .filter((el) => el.closest('[data-table]') === this.root);
  }

  find(selector) {
    return this.findAll(selector)[0] || null;
  }

  rows() {
    return [...this.body.children];
  }

  buildEmpty() {
    const html = `
      <i class="bi bi-search"></i>
      <span class="d-block fw-medium">No matching ${this.label}</span>
      <small class="text-muted">Try a different search or filter.</small>`;
    if (this.body.tagName === 'TBODY') {
      const cols = this.table.tHead?.rows[0]?.cells.length || 1;
      this.empty = document.createElement('tbody');
      this.empty.innerHTML = `<tr><td colspan="${cols}" class="table-empty">${html}</td></tr>`;
      this.table.append(this.empty);
    } else {
      this.empty = document.createElement('div');
      this.empty.className = 'table-empty';
      this.empty.innerHTML = html;
      this.body.after(this.empty);
    }
    this.empty.hidden = true;
  }

  headerKey(th) {
    return th.dataset.sort || th.cellIndex;   // data-sort="price" or column index
  }

  buildSortHeaders() {
    this.sortHeaders.forEach((th) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'th-sort';
      btn.innerHTML = `${th.innerHTML}<i class="bi bi-chevron-expand" aria-hidden="true"></i>`;
      th.replaceChildren(btn);
      btn.addEventListener('click', () => {
        const key = this.headerKey(th);
        const same = this.sort && String(this.sort.key) === String(key);
        // none -> asc -> desc -> none
        const dir = !same ? 'asc' : this.sort.dir === 'asc' ? 'desc' : null;
        this.sortBy(dir ? key : null, dir);
      });
    });
  }

  bindEvents() {
    this.searchInput?.addEventListener('input', () => this.search(this.searchInput.value));

    this.filterInputs.forEach((input) => {
      input.addEventListener('change', () => {
        this.filters[input.dataset.tableFilter] = input.value;
        this.page = 1;
        this.render();
      });
    });

    this.perPageInput?.addEventListener('change', () => {
      this.perPage = Number(this.perPageInput.value) || 10;
      this.page = 1;
      this.render();
    });

    this.sortSelect?.addEventListener('change', () => {
      const [key, dir] = this.sortSelect.value.split(':');
      this.sortBy(key ? (/^\d+$/.test(key) ? Number(key) : key) : null, dir || 'asc');
    });

    this.pager?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-goto]');
      if (btn && !btn.disabled) this.goTo(Number(btn.dataset.goto));
    });
  }

  search(query) {
    this.query = query.trim().toLowerCase();
    this.page = 1;
    this.render();
  }

  sortBy(key, dir = 'asc') {
    this.sort = key === null || key === undefined || key === '' ? null : { key, dir };
    this.page = 1;
    this.render();
  }

  goTo(page) {
    this.page = page;
    this.render();
  }

  refresh() {
    this.render();
  }

  matches(row) {
    const text = row.textContent.toLowerCase();
    const words = this.query.split(/\s+/).filter(Boolean);
    return words.every((w) => text.includes(w)) &&
      Object.entries(this.filters).every(([key, value]) =>
        !value || (row.dataset[key] || '').toLowerCase() === value.toLowerCase());
  }

  sortValue(row, key) {
    let raw;
    if (typeof key === 'number') {
      const cell = row.cells?.[key];
      raw = cell ? (cell.dataset.sortValue ?? cell.textContent) : '';
    } else {
      raw = row.dataset[key] ?? '';
    }
    raw = raw.trim();
    const num = raw.replace(/[₹$€,%\s]/g, '');
    return num !== '' && !Number.isNaN(Number(num)) ? Number(num) : raw.toLowerCase();
  }

  order(rows) {
    rows.forEach((row) => { if (row.tkIndex === undefined) row.tkIndex = this.nextIndex++; });
    const ordered = [...rows].sort((a, b) => a.tkIndex - b.tkIndex);
    if (!this.sort) return ordered;
    const { key, dir } = this.sort;
    const sign = dir === 'desc' ? -1 : 1;
    return ordered.sort((a, b) => {
      const x = this.sortValue(a, key);
      const y = this.sortValue(b, key);
      const diff = typeof x === 'number' && typeof y === 'number'
        ? x - y
        : String(x).localeCompare(String(y), undefined, { numeric: true });
      return diff * sign;
    });
  }

  render() {
    const rows = this.rows();
    const ordered = this.order(rows);
    if (ordered.some((row, i) => row !== rows[i])) {
      // Re-ordering the DOM must not trigger our own observer
      this.observer?.disconnect();
      this.body.append(...ordered);
      this.observer?.observe(this.body, { childList: true });
    }

    const matched = ordered.filter((row) => this.matches(row));
    this.matchedRows = matched;
    const pages = Math.max(1, Math.ceil(matched.length / this.perPage));
    this.page = Math.min(Math.max(1, this.page), pages);

    const start = (this.page - 1) * this.perPage;
    const shown = new Set(matched.slice(start, start + this.perPage));
    rows.forEach((row) => { row.hidden = !shown.has(row); });
    this.empty.hidden = matched.length > 0;
    if (this.checkAll) this.checkAll.checked = false;

    if (this.info) {
      const end = Math.min(start + this.perPage, matched.length);
      this.info.textContent = matched.length
        ? `Showing ${start + 1}–${end} of ${matched.length} ${this.label}` +
          (matched.length < rows.length ? ` (filtered from ${rows.length})` : '')
        : `0 of ${rows.length} ${this.label}`;
    }
    if (this.pager) this.renderPager(pages);
    this.syncSortUI();

    this.root.dispatchEvent(new CustomEvent('table:change', {
      detail: { page: this.page, pages, total: matched.length }
    }));
  }

  syncSortUI() {
    this.sortHeaders.forEach((th) => {
      const active = this.sort && String(this.sort.key) === String(this.headerKey(th));
      const dir = active ? this.sort.dir : null;
      th.setAttribute('aria-sort', dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none');
      th.querySelector('.th-sort i').className =
        `bi bi-${dir === 'asc' ? 'chevron-up' : dir === 'desc' ? 'chevron-down' : 'chevron-expand'}`;
    });
    if (this.sortSelect) {
      this.sortSelect.value = this.sort ? `${this.sort.key}:${this.sort.dir}` : '';
    }
  }

  renderPager(pages) {
    const item = (label, page, { disabled = false, active = false, aria = '' } = {}) => `
      <li class="page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>
        <button type="button" class="page-link" data-goto="${page}"${disabled ? ' disabled' : ''}${aria ? ` aria-label="${aria}"` : ''}>${label}</button>
      </li>`;

    // 1 … 4 5 6 … 12
    const numbers = [];
    for (let p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - this.page) <= 1) numbers.push(p);
      else if (numbers[numbers.length - 1] !== '…') numbers.push('…');
    }

    this.pager.innerHTML =
      item('<i class="bi bi-chevron-left"></i>', this.page - 1, { disabled: this.page === 1, aria: 'Previous page' }) +
      numbers.map((p) => p === '…'
        ? '<li class="page-item disabled"><span class="page-link">…</span></li>'
        : item(p, p, { active: p === this.page, aria: `Page ${p}` })).join('') +
      item('<i class="bi bi-chevron-right"></i>', this.page + 1, { disabled: this.page === pages, aria: 'Next page' });
  }

  // Downloads every row that matches the current search/filters (all pages)
  exportCSV(filename = `${this.label}.csv`) {
    if (!this.table?.tHead) return;
    const heads = [...this.table.tHead.rows[0].cells];
    const cols = heads
      .map((th, i) => ({ i, name: th.textContent.trim() }))
      .filter((c) => c.name && !heads[c.i].hasAttribute('data-no-export'));

    const cellText = (cell) => {
      if (!cell) return '';
      const parts = [];
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        // Skip decorative text such as avatar initials
        if (walker.currentNode.parentElement.closest('.avatar, [aria-hidden="true"]')) continue;
        const t = walker.currentNode.textContent.trim();
        if (t) parts.push(t);
      }
      return parts.join(' ');
    };
    const csv = (value) => {
      const v = /^[=+@]/.test(value) ? `'${value}` : value;   // no spreadsheet formulas
      return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    };

    const lines = [cols.map((c) => csv(c.name)).join(',')];
    this.matchedRows.forEach((row) => {
      lines.push(cols.map((c) => csv(cellText(row.cells[c.i]))).join(','));
    });

    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.showToast?.(`Exported ${this.matchedRows.length} ${this.label}`);
  }
}

window.TableKit = TableKit;
document.addEventListener('DOMContentLoaded', () => TableKit.initAll());

// Export buttons: inside a [data-table], or data-table-export="#wrapperId" anywhere
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-table-export]');
  if (!btn) return;
  const target = btn.dataset.tableExport
    ? document.querySelector(btn.dataset.tableExport)
    : btn.closest('[data-table]');
  if (target) TableKit.get(target).exportCSV();
});
