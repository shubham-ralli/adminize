/* ==========================================================================
   Adminize — components.js (UI Components page only)
   Adds a "Code" button to every card that has a [data-demo] block. The code
   shown is the demo's own HTML, so it never goes out of date.
   Runs before DOMContentLoaded, so it captures the HTML before other scripts
   (tooltips, tables) change it.
   ========================================================================== */
(() => {
  const dedent = (html) => {
    const lines = html.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(indent)).join('\n');
  };

  const copy = (text) => window.copyText(text, 'Code copied');

  // Demo links (href="#") should not jump to the top of the page
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-demo] a[href="#"]')) e.preventDefault();
  });

  document.querySelectorAll('[data-demo]').forEach((demo, i) => {
    const card = demo.closest('.card');
    const header = card?.querySelector(':scope > .card-header');
    if (!header) return;

    const panel = document.createElement('div');
    panel.className = 'demo-code';
    panel.id = `demo-code-${i}`;
    panel.hidden = true;
    panel.innerHTML = `
      <button type="button" class="btn btn-light btn-sm demo-copy"><i class="bi bi-clipboard"></i> Copy</button>
      <pre class="code-block"><code></code></pre>`;
    const code = dedent(demo.innerHTML);
    panel.querySelector('code').textContent = code;
    panel.querySelector('.demo-copy').addEventListener('click', () => copy(code));
    demo.after(panel);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn btn-light btn-sm';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', panel.id);
    toggle.innerHTML = '<i class="bi bi-code-slash"></i> Code';
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });
    header.append(toggle);
  });
})();
