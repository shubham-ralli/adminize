/* ==========================================================================
   Adminize — layout.js
   Puts the shared sidebar, topbar and footer into every page, so they live in
   ONE place. Load it in <head> (not deferred) so the saved theme applies
   before the page paints.

   - Add / remove a sidebar link: edit the `menu` array below.
   - Submenu: give an item `children: [...]` instead of `href`. It opens by
     itself when one of its children is the current page.
   - Highlight the current link: <body data-page="orders"> matches `page`.
   - Placeholders in a page: <div data-include="sidebar|topbar|footer"></div>
   ========================================================================== */
(() => {
  const root = document.documentElement;

  // Saved theme + sidebar state (before first paint)
  try {
    const theme = localStorage.getItem('theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.setAttribute('data-bs-theme', theme);
    if (localStorage.getItem('sidebar') === 'collapsed') root.classList.add('sidebar-collapsed');
  } catch (e) { /* storage blocked: defaults are fine */ }

  const brand = 'Adminize';

  const menu = [
    { label: 'Main' },
    { page: 'dashboard',  href: 'index.html',      icon: 'speedometer2',       text: 'Dashboard' },
    { page: 'orders',     href: 'orders.html',     icon: 'bag',                text: 'Orders', badge: '12' },
    { icon: 'box-seam', text: 'Products', children: [
      { page: 'products',    href: 'products.html',    text: 'All Products' },
      { page: 'product-add', href: 'product-add.html', text: 'Add Product' }
    ] },
    { page: 'customers',  href: 'customers.html',  icon: 'people',             text: 'Customers' },
    { label: 'Admin' },
    { page: 'users',      href: 'users.html',      icon: 'person-gear',        text: 'Users & Roles' },
    { page: 'settings',   href: 'settings.html',   icon: 'gear',               text: 'Settings' },
    { label: 'Others' },
    { page: 'profile',    href: 'profile.html',    icon: 'person-circle',      text: 'Profile' },
    { icon: 'grid-1x2', text: 'UI Elements', children: [
      { page: 'ui-alerts', href: 'alerts.html', text: 'Alerts' },
      { page: 'ui-avatars', href: 'avatars.html', text: 'Avatar' },
      { page: 'ui-badges', href: 'badges.html', text: 'Badge' },
      { page: 'ui-breadcrumb', href: 'breadcrumb.html', text: 'Breadcrumb' },
      { page: 'ui-buttons', href: 'buttons.html', text: 'Buttons' },
      { page: 'ui-cards', href: 'cards.html', text: 'Cards' },
      { page: 'ui-carousel', href: 'carousel.html', text: 'Carousel' },
      { page: 'ui-dialogs', href: 'dialogs.html', text: 'Dialogs' },
      { page: 'ui-dropdowns', href: 'dropdowns.html', text: 'Dropdowns' },
      { page: 'ui-images', href: 'images.html', text: 'Images' },
      { page: 'ui-links', href: 'links.html', text: 'Links' },
      { page: 'ui-list', href: 'list.html', text: 'List' },
      { page: 'ui-notifications', href: 'notifications.html', text: 'Notification' },
      { page: 'ui-pagination', href: 'pagination.html', text: 'Pagination' },
      { page: 'ui-popovers', href: 'popovers.html', text: 'Popovers' },
      { page: 'ui-progress-bar', href: 'progress-bar.html', text: 'Progressbar' },
      { page: 'ui-ribbons', href: 'ribbons.html', text: 'Ribbons' },
      { page: 'ui-spinners', href: 'spinners.html', text: 'Spinners' },
      { page: 'ui-tabs', href: 'tabs.html', text: 'Tabs' },
      { page: 'ui-tooltips', href: 'tooltips.html', text: 'Tooltips' },
      { page: 'ui-videos', href: 'videos.html', text: 'Videos' }
    ] },
    { icon: 'ui-checks', text: 'Forms', children: [
      { page: 'form-elements', href: 'form-elements.html', text: 'Form Elements' },
      { page: 'form-layout',   href: 'form-layout.html',   text: 'Form Layout' }
    ] },
    { icon: 'table', text: 'Tables', children: [
      { page: 'basic-tables', href: 'basic-tables.html', text: 'Basic Tables' },
      { page: 'data-tables',  href: 'data-tables.html',  text: 'Data Tables' }
    ] },
    { icon: 'files', text: 'Pages', children: [
      { page: 'pricing-tables', href: 'pricing-tables.html', text: 'Pricing Tables' },
      { page: 'faq',            href: 'faq.html',            text: 'FAQ' },
      { page: '404',            href: '404.html',            text: 'Error 404' },
      { page: 'blank',          href: 'blank.html',          text: 'Blank Page' }
    ] },
    { icon: 'shield-lock', text: 'Authentication', children: [
      { page: 'login',    href: 'login.html',    text: 'Login' },
      { page: 'register', href: 'register.html', text: 'Register' },
      { page: 'forgot-password', href: 'forgot-password.html', text: 'Forgot Password' },
      { page: 'verify-otp', href: 'verify-otp.html', text: 'OTP Verification' }
    ] }
  ];

  const link = (m, current) => `
    <a class="sidebar-link${m.page === current ? ' active" aria-current="page' : ''}" href="${m.href}">
      <i class="bi bi-${m.icon}"></i><span class="nav-text">${m.text}</span>
      ${m.badge ? `<span class="sidebar-badge">${m.badge}</span>` : ''}
    </a>`;

  const group = (m, current, i) => {
    const open = m.children.some((c) => c.page === current);
    return `
    <button type="button" class="sidebar-link${open ? ' has-active' : ' collapsed'}" data-bs-toggle="collapse"
            data-bs-target="#sidebar-sub-${i}" aria-expanded="${open}" aria-controls="sidebar-sub-${i}">
      <i class="bi bi-${m.icon}"></i><span class="nav-text">${m.text}</span>
      <i class="bi bi-chevron-down sidebar-caret"></i>
    </button>
    <div class="collapse sidebar-sub${open ? ' show' : ''}" id="sidebar-sub-${i}">
      ${m.children.map((c) => `<a class="sidebar-sublink${c.page === current ? ' active" aria-current="page' : ''}" href="${c.href}">${c.text}</a>`).join('')}
    </div>`;
  };

  // data-bs-theme="dark" keeps the sidebar dark in both themes.
  // Remove it to let the sidebar follow the page theme.
  const sidebar = (current) => `
<aside class="sidebar offcanvas-lg offcanvas-start" data-bs-theme="dark" tabindex="-1" id="appSidebar" aria-label="Main menu">
  <div class="sidebar-inner">
    <div class="sidebar-header">
      <a href="index.html" class="brand">
        <span class="brand-logo"><i class="bi bi-lightning-charge-fill"></i></span>
        <span class="nav-text">${brand}</span>
      </a>
      <button type="button" class="btn-close ms-auto d-lg-none" data-bs-dismiss="offcanvas" data-bs-target="#appSidebar" aria-label="Close menu"></button>
    </div>
    <nav class="sidebar-nav">
      ${menu.map((m, i) => m.label ? `<div class="sidebar-label">${m.label}</div>`
        : m.children ? group(m, current, i)
        : link(m, current)).join('')}
    </nav>
    <div class="sidebar-footer d-none d-lg-block">
      <button type="button" class="sidebar-link" data-sidebar-collapse title="Collapse sidebar">
        <i class="bi bi-chevron-double-left"></i><span class="nav-text">Collapse</span>
      </button>
    </div>
  </div>
</aside>`;

  const topbar = () => `
<header class="topbar">
  <button class="btn btn-light btn-icon d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#appSidebar" aria-controls="appSidebar" aria-label="Open menu">
    <i class="bi bi-list fs-5"></i>
  </button>
  <form class="topbar-search d-none d-md-block" role="search">
    <i class="bi bi-search"></i>
    <input class="form-control" type="search" placeholder="Search" aria-label="Search pages"
           autocomplete="off" aria-controls="searchResults">
    <kbd class="search-kbd" aria-hidden="true">/</kbd>
    <div class="dropdown-menu search-results" id="searchResults" hidden></div>
  </form>
  <div class="topbar-actions">
    <button class="btn btn-light btn-icon" type="button" data-theme-toggle aria-label="Toggle dark mode">
      <i class="bi bi-moon-stars"></i>
    </button>
    <div class="dropdown">
      <button class="btn btn-light btn-icon" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifications">
        <i class="bi bi-bell"></i><span class="notify-dot"></span>
      </button>
      <div class="dropdown-menu dropdown-menu-end p-0 notify-menu">
        <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <strong>Notifications</strong><button type="button" class="btn btn-link btn-sm p-0" data-mark-read>Mark all read</button>
        </div>
        <a class="dropdown-item notify-item" href="orders.html">
          <span class="icon-box icon-box-sm"><i class="bi bi-cart"></i></span>
          <span><span class="d-block">New order #1042 received</span><small class="text-muted">2 min ago</small></span>
        </a>
        <a class="dropdown-item notify-item" href="customers.html">
          <span class="icon-box icon-box-sm"><i class="bi bi-person-plus"></i></span>
          <span><span class="d-block">New customer registered</span><small class="text-muted">1 hour ago</small></span>
        </a>
        <a class="dropdown-item notify-item" href="products.html">
          <span class="icon-box icon-box-sm"><i class="bi bi-exclamation-triangle"></i></span>
          <span><span class="d-block">3 products low on stock</span><small class="text-muted">Today</small></span>
        </a>
      </div>
    </div>
    <div class="dropdown">
      <button class="btn btn-light topbar-user" type="button" data-bs-toggle="dropdown" aria-expanded="false">
        <span class="avatar avatar-sm">AK</span>
        <span class="d-none d-sm-inline">Admin</span>
        <i class="bi bi-chevron-down small"></i>
      </button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="profile.html"><i class="bi bi-person me-2"></i>My Profile</a></li>
        <li><a class="dropdown-item" href="settings.html"><i class="bi bi-gear me-2"></i>Settings</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="login.html"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
      </ul>
    </div>
  </div>
</header>`;

  const footer = () => `
<footer class="app-footer">
  <span>&copy; ${new Date().getFullYear()} <a href="https://pixellize.io/" target="_blank" rel="noopener">${brand}</a>. All rights reserved.</span>
  <span>Built with Bootstrap 5</span>
</footer>`;

  // Topbar search: finds pages from the menu. Enter opens the first result,
  // arrow keys move through results, "/" focuses the box from anywhere.
  const pages = menu.flatMap((m) => m.children
    ? m.children.map((c) => ({ ...c, icon: m.icon, group: m.text }))
    : m.href ? [m] : []);

  function initSearch() {
    const form = document.querySelector('.topbar-search');
    if (!form) return;
    const input = form.querySelector('input');
    const list = form.querySelector('.search-results');
    const links = () => [...list.querySelectorAll('a')];
    const close = () => { list.hidden = true; };

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      const hits = pages.filter((p) => `${p.text} ${p.group || ''}`.toLowerCase().includes(q)).slice(0, 6);
      list.innerHTML = hits.length
        ? hits.map((p) => `<a class="dropdown-item" href="${p.href}"><i class="bi bi-${p.icon}"></i>${p.text}${p.group ? `<small>${p.group}</small>` : ''}</a>`).join('')
        : '<span class="dropdown-item-text text-muted">No pages found</span>';
      list.hidden = !q;
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (links()[0]) location.href = links()[0].href;
    });
    form.addEventListener('keydown', (e) => {
      const all = links();
      const i = all.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (all[i + 1] || all[0])?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? all[i - 1] : input).focus(); }
      if (e.key === 'Escape') { close(); input.focus(); }
    });
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable]')) {
        e.preventDefault();
        input.focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const parts = { sidebar: () => sidebar(document.body.dataset.page), topbar, footer };
    document.querySelectorAll('[data-include]').forEach((el) => {
      const part = parts[el.dataset.include];
      if (part) el.outerHTML = part();
    });
    initSearch();
  });
})();
