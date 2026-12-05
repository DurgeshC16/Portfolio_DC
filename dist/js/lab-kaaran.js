'use strict';

function evidenceLab(panel, onChange) {
  const { records, captured } = kaaranEvidence;
  const body = panel.querySelector('[data-evidence-body]');
  const details = panel.querySelector('.records');
  const choice = panel.querySelector('select');
  const languageButtons = panel.querySelectorAll('[data-language]');
  const resetButton = panel.querySelector('[data-reset]');
  const readout = panel.querySelector('[data-k-readout]');
  const ledger = panel.querySelector('[data-k-ledger]');
  const cells = [...panel.querySelectorAll('[data-k-cell]')];
  const snapshot = panel.querySelector('[data-snapshot]');
  const letters = 'abc';
  const text = {
    en: {
      type: 'Education analytics · Synthetic sample',
      question: 'Which block needs the most attention?',
      answer: 'Pandharpur has three flagged clusters in the district sample.',
      inspect: 'Inspect 3 clusters',
      choose: 'Why does this cluster need attention?',
      source: 'View source record',
      snapshot: 'Synthetic evidence captured',
      period: 'Comparison period',
    },
    mr: {
      type: 'शैक्षणिक विश्लेषण · कृत्रिम नमुना',
      question: 'कोणत्या तालुक्याकडे सर्वाधिक लक्ष देणे आवश्यक आहे?',
      answer: 'जिल्ह्याच्या नमुन्यात पंढरपूर तालुक्यातील तीन केंद्रांकडे लक्ष देणे आवश्यक आहे.',
      inspect: '३ केंद्रांच्या नोंदी तपासा',
      choose: 'या केंद्राकडे लक्ष देणे का आवश्यक आहे?',
      source: 'मूळ नोंद पहा',
      snapshot: 'कृत्रिम नमुन्याची नोंद घेतल्याची तारीख',
      period: 'तुलना कालावधी',
    },
  };
  // The headline figure of each record, read from its English finding (data stays untouched).
  function figure(record) {
    const match = /(\d+(?:\.\d+)?) percentage points/.exec(record.en);
    return match ? match[1] + ' pp' : '';
  }
  let language = 'en';
  let shown = null;
  function render(recordId) {
    const record = records.find((item) => item.id === recordId) || records[0];
    const index = records.indexOf(record);
    const strings = text[language];
    const marathi = language === 'mr';
    body.lang = language;
    languageButtons.forEach((button) =>
      button.setAttribute('aria-pressed', button.dataset.language === language),
    );
    body.querySelectorAll('[data-e-text]').forEach((element) => {
      element.textContent = strings[element.dataset.eText];
    });
    choice.replaceChildren(
      ...records.map((item) => new Option(marathi ? item.mrName : item.name, item.id)),
    );
    choice.value = record.id;
    panel.querySelector('[data-record-name]').textContent = marathi ? record.mrName : record.name;
    panel.querySelector('[data-record-finding]').textContent = record[language];
    panel.querySelector('[data-record-period]').textContent =
      strings.period + ' · ' + (marathi ? record.mrPeriod : record.period);
    panel.querySelector('[data-workbooks]').replaceChildren(
      ...record.workbooks.map((filename) => {
        const item = document.createElement('li');
        item.textContent = filename;
        return item;
      }),
    );
    const source = panel.querySelector('[data-record-url]');
    source.href = record.url;
    const sourceLabel = source.querySelector('[data-record-url-label]');
    if (sourceLabel) sourceLabel.textContent = strings.source;
    else source.textContent = strings.source;
    if (snapshot) {
      snapshot.lang = language;
      snapshot.textContent = strings.snapshot + ' · ' + captured;
    }
    // The ledger: one row per source record, aligned under the count; the open record is marked.
    if (ledger) {
      ledger.replaceChildren(
        ...records.map((item, i) => {
          const row = document.createElement('li');
          row.className = 'kledger__row';
          row.dataset.kPick = item.id;
          if (details.open && i === index) row.setAttribute('aria-current', 'true');
          const key = document.createElement('span');
          key.className = 'kledger__key';
          key.textContent = letters[i];
          const name = document.createElement('span');
          name.className = 'kledger__name';
          name.textContent = marathi ? item.mrName : item.name;
          const value = document.createElement('span');
          value.className = 'kledger__value';
          value.lang = 'en';
          value.textContent = figure(item);
          row.append(key, name, value);
          return row;
        }),
      );
    }
    cells.forEach((cell, i) => {
      cell.classList.toggle('is-current', details.open && i === index);
      cell.classList.toggle('is-muted', details.open && i !== index);
    });
    if (readout) {
      readout.textContent =
        (details.open ? 'Record ' + letters[index] + ' of 3 · ' + record.id : '3 flagged clusters') +
        ' · ' + language.toUpperCase();
    }
    const extract = panel.querySelector('.source-extract');
    if (extract && shown !== null && shown !== record.id + language) {
      extract.classList.remove('is-swapping');
      void extract.offsetWidth;
      extract.classList.add('is-swapping');
    }
    shown = record.id + language;
  }
  languageButtons.forEach((button) =>
    button.addEventListener('click', () => {
      language = button.dataset.language;
      render(choice.value);
      onChange();
    }),
  );
  choice.addEventListener('change', () => {
    render(choice.value);
    onChange();
  });
  details.addEventListener('toggle', () => {
    render(choice.value);
    onChange();
  });
  // Pointer shortcut: a ledger row or a chart cell picks that record (the select stays the
  // keyboard and screen-reader control, so these are not separate tab stops).
  panel.addEventListener('click', (event) => {
    const pick = event.target.closest('[data-k-pick]');
    if (!pick || !panel.contains(pick)) return;
    const id = pick.dataset.kPick;
    if (!details.open) details.open = true;
    render(id);
    onChange();
  });
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      language = 'en';
      const wasOpen = details.open;
      details.open = false;
      render(records[0].id);
      if (!wasOpen) onChange();
    });
  }
  const extract = panel.querySelector('.source-extract');
  if (extract) extract.addEventListener('animationend', () => extract.classList.remove('is-swapping'));
  return {
    restore(params) {
      language = params.get('lang') === 'mr' ? 'mr' : 'en';
      const id = params.get('cluster');
      details.open = records.some((record) => record.id === id);
      shown = null;
      render(id);
    },
    params() {
      const params = new URLSearchParams();
      if (language === 'mr') params.set('lang', language);
      if (details.open) params.set('cluster', choice.value);
      return params;
    },
  };
}
