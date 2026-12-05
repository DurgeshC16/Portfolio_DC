'use strict';

function averagingLab(panel, onChange) {
  const fields = [...panel.querySelectorAll('[data-client]')];
  const sliders = [...panel.querySelectorAll('[data-client-range]')];
  const values = [1, 3, 5];
  const names = 'ABC';
  const bars = panel.querySelectorAll('.weight-plot i');
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
  const fixed = new Intl.NumberFormat('en', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const error = panel.querySelector('[data-fed-error]');
  const contrib = panel.querySelector('[data-contrib]');
  const figure = panel.querySelector('[data-fed-svg]');
  const links = [...panel.querySelectorAll('[data-fed-link]')];
  const counts = [...panel.querySelectorAll('[data-fed-n]')];
  const marker = panel.querySelector('[data-fed-mean]');
  const meanLabel = panel.querySelector('[data-fed-mean-label]');
  const axis = { x0: 40, x1: 360, min: 0, max: 6 };
  let drawn = null; // { shares: [..], mean }
  let target = null;
  let frame = 0;
  let t0 = 0;
  let from = null;

  function reduced() {
    return !!(window.DC && DC.prefs && DC.prefs.reduce) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function x(value) {
    return axis.x0 + ((value - axis.min) / (axis.max - axis.min)) * (axis.x1 - axis.x0);
  }
  // Whole percentages that always total 100 (largest remainder).
  function percentages(shares) {
    const floors = shares.map((s) => Math.floor(s * 100));
    let left = 100 - floors.reduce((a, b) => a + b, 0);
    shares
      .map((s, i) => ({ i, r: s * 100 - floors[i] }))
      .sort((a, b) => b.r - a.r)
      .forEach(({ i }) => {
        if (left > 0) {
          floors[i] += 1;
          left -= 1;
        }
      });
    return floors;
  }
  function approx() {
    const NS = 'http://www.w3.org/2000/svg';
    const wrap = document.createElement('span');
    wrap.className = 'approx';
    const icon = document.createElementNS(NS, 'svg');
    icon.setAttribute('viewBox', '0 0 16 16');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    icon.setAttribute('class', 'icon approx__glyph');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M2.5 6.2c1.6-1.6 3.2-1.6 5.5 0s3.9 1.6 5.5 0M2.5 10.8c1.6-1.6 3.2-1.6 5.5 0s3.9 1.6 5.5 0');
    icon.append(path);
    const words = document.createElement('span');
    words.className = 'vh';
    words.textContent = 'approximately equals';
    wrap.append(' ', icon, words, ' ');
    return wrap;
  }

  /* SVG: line weight = share of all samples; the marker sits at the weighted average. */
  function paintFigure(state) {
    links.forEach((link, i) => {
      const share = state.shares[i];
      const zero = !state.valid || share <= 0.0005;
      link.setAttribute('x2', x(state.mean).toFixed(2));
      link.setAttribute('stroke-width', zero ? '1.25' : (1.25 + share * 15).toFixed(2));
      link.classList.toggle('is-zero', zero);
    });
    if (marker) {
      marker.setAttribute('transform', 'translate(' + x(state.mean).toFixed(2) + ' 0)');
      marker.classList.toggle('is-off', !state.valid);
    }
  }
  function step(now) {
    const t = Math.min(1, (now - t0) / 480);
    const p = 1 - Math.pow(2, -10 * t);
    const state = {
      valid: target.valid,
      mean: from.mean + (target.mean - from.mean) * p,
      shares: target.shares.map((s, i) => from.shares[i] + (s - from.shares[i]) * p),
    };
    paintFigure(state);
    drawn = state;
    frame = t < 1 ? requestAnimationFrame(step) : 0;
  }
  function animateTo(next, animate) {
    target = next;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!figure) return;
    if (!animate || !drawn || reduced() || document.hidden || !next.valid || !drawn.valid) {
      paintFigure(next);
      drawn = next;
      return;
    }
    from = { mean: drawn.mean, shares: drawn.shares.slice(), valid: true };
    t0 = performance.now();
    frame = requestAnimationFrame(step);
  }

  function render(animate) {
    const raw = fields.map((input) => input.valueAsNumber);
    const valid = fields.map(
      (field, i) => Number.isInteger(raw[i]) && field.validity.valid && raw[i] >= 0,
    );
    fields.forEach((field, i) => {
      field.setAttribute('aria-invalid', String(!valid[i]));
      if (error) {
        if (!valid[i]) field.setAttribute('aria-describedby', error.id);
        else field.removeAttribute('aria-describedby');
      }
      const slider = sliders[i];
      if (slider && valid[i]) {
        slider.value = String(Math.min(raw[i], Number(slider.max)));
        slider.setAttribute('aria-valuetext', raw[i] + ' samples' + (raw[i] > Number(slider.max) ? ' (above the slider range)' : ''));
      }
    });
    const total = raw.reduce((a, b) => a + b, 0);
    const allValid = valid.every(Boolean);
    const canAverage = allValid && total > 0;
    const equation = panel.querySelector('[data-equation]');
    const output = panel.querySelector('[data-average]');
    const shares = raw.map((n) => (canAverage ? n / total : 0));
    let result = null;
    if (canAverage) {
      result = raw.reduce((sum, n, i) => sum + n * values[i], 0) / total;
      const exact = Math.abs(result * 1000 - Math.round(result * 1000)) < 1e-6;
      output.textContent = exact ? number.format(result) : fixed.format(result);
      // Text stays "(1 × 1 + 3 × 1 + 5 × 2) ÷ 4 = 3.5"; the tail "÷ N = result" never wraps apart.
      const tail = document.createElement('span');
      tail.className = 'formula__tail';
      tail.append('÷ ' + total);
      if (exact) tail.append(' = ');
      else tail.append(approx());
      const value = document.createElement('b');
      value.textContent = output.textContent;
      tail.append(value);
      equation.replaceChildren('(' + raw.map((count, i) => values[i] + ' × ' + count).join(' + ') + ') ', tail);
    } else {
      output.textContent = '—';
      equation.textContent = allValid
        ? 'Set at least one positive sample count to calculate a global parameter.'
        : 'Enter a whole sample count from 0 to 9,999 for each client.';
    }
    equation.classList.toggle('is-message', !canAverage);
    if (error) error.hidden = allValid;
    panel.classList.toggle('is-empty', allValid && total === 0);
    const pct = canAverage ? percentages(shares) : [0, 0, 0];
    let cumulative = 0;
    bars.forEach((bar, i) => {
      const fraction = shares[i];
      cumulative += fraction;
      bar.style.setProperty('--height', 4 + fraction * 104 + 'px');
      bar.style.setProperty('--share', fraction.toFixed(4));
      bar.style.setProperty('--cum', (canAverage ? cumulative : 0).toFixed(4));
      bar.parentElement.querySelector('small').textContent =
        names[i] + ' · ' + (canAverage ? pct[i] + '%' : '—');
    });
    counts.forEach((label, i) => {
      label.textContent = 'n=' + (valid[i] ? raw[i] : '?');
    });
    if (contrib) {
      const rows = contrib.querySelectorAll('tbody tr');
      rows.forEach((row, i) => {
        const cells = row.querySelectorAll('td');
        cells[0].textContent = valid[i] ? String(raw[i]) : '—';
        cells[1].textContent = canAverage ? raw[i] + '/' + total : '—';
        cells[2].textContent = String(values[i]);
        cells[3].textContent = canAverage ? number.format(shares[i] * values[i]) : '—';
      });
      const foot = contrib.querySelectorAll('tfoot td');
      if (foot.length) {
        foot[0].textContent = allValid ? String(total) : '—';
        foot[1].textContent = canAverage ? '1' : '—';
        foot[3].textContent = canAverage ? output.textContent : '—';
      }
    }
    if (marker && meanLabel) meanLabel.textContent = canAverage ? output.textContent : '';
    if (figure) {
      figure.setAttribute(
        'aria-label',
        canAverage
          ? 'Clients A, B and C hold parameters 1, 3 and 5 with ' + raw.join(', ') + ' samples, shares ' +
            pct.join('%, ') + '%. The server’s weighted average is ' + output.textContent + '.'
          : 'Clients A, B and C hold parameters 1, 3 and 5. No weighted average: ' + equation.textContent,
      );
    }
    animateTo({ valid: canAverage, mean: canAverage ? result : drawn ? drawn.mean : 3, shares }, animate);
  }
  fields.forEach((field) =>
    field.addEventListener('input', () => {
      render(true);
      onChange();
    }),
  );
  sliders.forEach((slider, i) =>
    slider.addEventListener('input', () => {
      fields[i].value = slider.value;
      render(true);
      onChange();
    }),
  );
  panel.querySelector('[data-equal]').addEventListener('click', () => {
    fields.forEach((f) => (f.value = '1'));
    render(true);
    onChange();
  });
  return {
    restore(params) {
      const counts = (params.get('counts') || '').split(',');
      const valid = counts.length === 3 && counts.every((s) => /^\d{1,4}$/.test(s));
      fields.forEach((field, i) => (field.value = valid ? String(Number(counts[i])) : '1'));
      render(false);
    },
    params() {
      const params = new URLSearchParams();
      if (fields.every((f) => f.value && f.validity.valid)) {
        const counts = fields.map((f) => f.valueAsNumber).join(',');
        if (counts !== '1,1,1') params.set('counts', counts);
      }
      return params;
    },
  };
}
