/* ==========================================================================
   Adminize — dashboard.js (needs Chart.js, loaded only on index.html)
   Chart colors are read from the CSS tokens, so they follow the brand color
   and redraw when dark mode is toggled.
   ========================================================================== */
(() => {
  let charts = [];
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // Sample data per range (replace with your API). "year" = monthly, others = daily.
  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };
  const daily = (n, base) => ({
    labels: Array.from({ length: n }, (_, i) => day(n - 1 - i)),
    current: Array.from({ length: n }, (_, i) => Math.round(base + 4 * Math.sin(i / 2) + i * 0.3)),
    previous: Array.from({ length: n }, (_, i) => Math.round(base - 3 + 3 * Math.cos(i / 3)))
  });
  const ranges = {
    year: {
      caption: 'Monthly, amount in thousands',
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      current: [32, 41, 38, 52, 48, 61, 58, 72, 66, 70, 78, 74],
      previous: [24, 30, 29, 35, 40, 42, 45, 50, 47, 52, 56, 60]
    },
    30: { caption: 'Daily, amount in thousands', ...daily(30, 14) },
    7: { caption: 'Daily, amount in thousands', ...daily(7, 16) }
  };
  const rangeSelect = document.querySelector('[data-chart-range]');
  const rangeData = () => ranges[rangeSelect?.value || 'year'];

  function render() {
    charts.forEach((c) => c.destroy());
    const primary = css('--app-primary');
    const muted = css('--app-muted');
    const surface = css('--app-surface');

    Chart.defaults.color = muted;
    Chart.defaults.borderColor = css('--app-border');
    Chart.defaults.font.family = css('--app-font');

    const range = rangeData();
    const caption = document.querySelector('[data-chart-caption]');
    if (caption) caption.textContent = range.caption;

    // Only the latest point is marked: the number the owner checks first
    const last = range.current.length - 1;
    const marker = (size) => range.current.map((_, i) => (i === last ? size : 0));
    const mono = { family: css('--app-mono'), size: 11 };

    charts = [
      new Chart(document.getElementById('revenueChart'), {
        type: 'line',
        data: {
          labels: range.labels,
          datasets: [
            {
              label: 'This period',
              data: range.current,
              borderColor: primary,
              backgroundColor: `rgba(${css('--app-primary-rgb')}, .06)`,
              fill: true,
              tension: 0.35,
              borderWidth: 2,
              pointRadius: marker(4),
              pointHoverRadius: 4,
              pointBackgroundColor: primary,
              pointBorderColor: surface,
              pointBorderWidth: 2
            },
            {
              label: 'Previous period',
              data: range.previous,
              borderColor: muted,
              borderDash: [4, 4],
              tension: 0.35,
              borderWidth: 1.5,
              pointRadius: 0,
              pointHoverRadius: 3
            }
          ]
        },
        options: {
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          // Line markers: with point styles the dashed series' legend item did not show
          plugins: {
            legend: { align: 'end', labels: { boxWidth: 14, boxHeight: 2, color: css('--app-text-2') } },
            tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ₹${c.parsed.y}k` } }
          },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { font: mono } },
            y: {
              border: { display: false },
              ticks: { font: mono, maxTicksLimit: 5, callback: (v) => '₹' + v + 'k' }
            }
          }
        }
      })
    ];
  }

  // Wait for the Inter font so Chart.js measures legend/axis text correctly
  document.addEventListener('DOMContentLoaded', () => document.fonts.ready.then(render));
  document.addEventListener('themechange', render);
  rangeSelect?.addEventListener('change', render);
})();
