// Lake Simcoe Movers website: the "Moving?" opener, the gentle reveal animation,
// the quick-answers helper and the three forms (move quote, supply quote, contact).
{
  window.lsmReady = true; // tells the page head that this script loaded, so nothing stays hidden

  const PHONE = '289-500-6683';
  // The contact email comes from the page (set when the site is built), so it lives in one setting.
  const EMAIL = document.body.dataset.email || '';
  // Once the site is live, put the form's web address here (a Google Apps Script web app)
  // and requests go straight to Darren. Left empty, each form hands the visitor a ready-made email.
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxXOzOgDDpIr37UhIRr6WV6eT5K1lMBSxUvBD8CCoKb7kSTaZzuP5KAjXFWuqEfKpGb/exec';

  const root = document.documentElement;
  const store = {
    get(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { sessionStorage.setItem(key, value); } catch (e) { /* private mode: fine */ } },
  };
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  /* ---------- Gentle reveal as things scroll into view ---------- */
  let startReveal = () => {};
  if (root.classList.contains('anim') && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    startReveal = () => document.querySelectorAll('.reveal:not(.in), .flick:not(.in)').forEach((n) => seen.observe(n));
  }

  /* ---------- "Moving?" opener: first visit to the home page in a session ---------- */
  const splash = document.getElementById('splash');
  if (splash && !store.get('lsm-entered') && !location.hash) {
    const others = [...document.body.children].filter((n) => n !== splash && n.tagName !== 'SCRIPT');
    root.classList.add('splashing');
    others.forEach((n) => { n.inert = true; });
    splash.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === 'Escape') enter(); };
    const enter = () => {
      if (!splash.isConnected || splash.classList.contains('out')) return;
      store.set('lsm-entered', '1');
      document.removeEventListener('keydown', onKey);
      others.forEach((n) => { n.inert = false; });
      root.classList.remove('splashing');
      startReveal();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { splash.remove(); return; }
      splash.classList.add('out');
      setTimeout(() => splash.remove(), 550);
    };
    splash.addEventListener('click', enter);
    document.addEventListener('keydown', onKey);
  } else {
    if (splash) splash.remove();
    store.set('lsm-entered', '1');
    startReveal();
  }

  /* ---------- Quick answers: a scripted helper, no live person ---------- */
  const ACTIONS = {
    quote: { label: 'Get a moving quote', href: 'quote.html', go: true },
    rates: { label: 'See our rates', href: 'rates.html' },
    supplies: { label: 'Ask for a supply quote', href: 'supplies.html', go: true },
    call: { label: `Call or text ${PHONE}`, href: 'tel:+12895006683' },
    email: { label: 'Email Darren', href: `mailto:${EMAIL}` },
  };
  if (!EMAIL) delete ACTIONS.email;
  const ANSWERS = [
    { q: 'How much does it cost?', acts: ['quote', 'rates'],
      keys: ['cost', 'costs', 'price', 'prices', 'much', 'rate', 'rates', 'charge', 'hour', 'hourly', 'expensive', 'cheap', 'quote', 'estimate', 'minimum', 'budget'],
      a: ['Two movers and the truck are $185 an hour, and three movers and the truck are $240 an hour, HST included.',
        'Every move has a 4-hour minimum. With our truck, hours are billed dock to dock from our Keswick yard, to the nearest 15 minutes, and moves outside Georgina also have a one-time $115 truck and travel fee.',
        'Have your own truck or container? Labour only starts at $125 an hour for two movers and equipment.'] },
    { q: 'Which towns do you move?', acts: ['quote', 'call'],
      keys: ['area', 'areas', 'town', 'towns', 'where', 'serve', 'service', 'travel', 'far', 'distance', 'city', 'keswick', 'newmarket', 'bradford', 'barrie', 'beaverton', 'orillia', 'innisfil', 'sutton', 'aurora', 'lindsay', 'uxbridge', 'pefferlaw', 'toronto', 'gta', 'cottage'],
      a: ['We are based in Keswick and move people all around Lake Simcoe: Keswick, Georgina, Newmarket, Bradford, Barrie, Orillia, Beaverton, Lindsay, Aurora, Innisfil and the towns in between.',
        'Moving farther than that? Call or text and ask. We will tell you straight.'] },
    { q: 'Is there a travel fee?', acts: ['rates', 'quote'],
      keys: ['fee', 'fees', 'georgina', 'surcharge', 'extra', 'charges', 'gas', 'fuel'],
      a: ['Moves outside Georgina are still billed dock to dock, plus a one-time $115 truck and travel fee. Keswick, Sutton and Pefferlaw are all in Georgina.'] },
    { q: 'How do I book?', acts: ['quote', 'call'],
      keys: ['book', 'booking', 'reserve', 'deposit', 'date', 'dates', 'available', 'availability', 'schedule', 'when', 'open', 'weekend', 'sunday', 'saturday', 'today', 'tomorrow', 'transfer', 'etransfer', 'night', 'hours'],
      a: [`Send your move details with the quote form, or call or text ${PHONE}. Darren checks the date and emails you an estimate.`,
        'When you are ready, a $350 deposit by e-transfer holds your date. The e-transfer details come with your estimate, and the deposit comes off your final bill. We are open 24 hours, 7 days a week.'] },
    { acts: ['quote'], keys: ['big', 'size', 'foot', 'feet', 'long', 'truck', 'trucks', 'fit'],
      a: ['Our truck is 26 feet long and comes with moving blankets, dollies and straps. Tell us what is moving in the quote form and we will plan the load.'] },
    { q: 'Do you have movers without a truck?', acts: ['quote', 'call'],
      keys: ['labour', 'labor', 'uhaul', 'haul', 'rental', 'pod', 'pods', 'container', 'load', 'loading', 'unload', 'unloading', 'trailer', 'internal', 'helpers', 'muscle', 'without', 'guys', 'men', 'only', 'truck', 'own'],
      a: ['Yes. If you have your own truck, trailer or container, labour only starts at $125 an hour for two movers and their equipment, with a 4-hour minimum.'] },
    { q: 'Can you get boxes?', acts: ['supplies', 'quote'],
      keys: ['box', 'boxes', 'supplies', 'supply', 'tape', 'mattress', 'bag', 'bags', 'wardrobe', 'materials', 'bubble', 'wrap', 'paper'],
      a: ['We don\'t keep supplies in stock, but we can get anything you need: boxes in every size, wardrobe boxes, mattress bags, tape, paper and wrap.',
        'We order supplies for you on orders over $200, and delivery is free when you\'re moving with us. Prices change often, so ask for a supply quote and Darren will send you an estimate.'] },
    { q: 'How should I get ready?', acts: ['quote'],
      keys: ['ready', 'prepare', 'prep', 'pack', 'packing', 'tip', 'tips', 'label', 'disassemble', 'apart', 'parking', 'driveway', 'checklist'],
      a: ['Being ready saves you money, because the hours are what you pay for. Have boxes packed, taped and labelled by room, empty drawers that hold anything heavy or loose, and take apart what you can.',
        'Keep a clear path to the door and leave room close by for a 26-foot truck. If you would like help packing, say so in the quote form.'] },
    { q: 'What if something gets damaged?', acts: ['quote', 'call'],
      keys: ['damage', 'damaged', 'insurance', 'insured', 'coverage', 'cover', 'break', 'broken', 'valuation', 'liability', 'protect', 'protected', 'scratch', 'fragile'],
      a: ['Every move comes with our standard released valuation: $0.90 per pound, up to 100 lbs per item.',
        'If you have something especially valuable or fragile, tell us in the quote form and we will talk it through before moving day.'] },
    { q: 'Can I talk to Darren?', acts: ['call', 'email', 'quote'],
      keys: ['talk', 'call', 'phone', 'number', 'text', 'speak', 'person', 'human', 'darren', 'contact', 'email', 'reach', 'owner'],
      a: [`Sure. Call or text Darren at ${PHONE} any time, day or night${EMAIL ? `, or email ${EMAIL}` : ''}.`] },
    { acts: ['quote'], keys: ['piano', 'safe', 'heavy', 'pool', 'gym', 'treadmill', 'appliance', 'appliances', 'washer', 'dryer', 'freezer', 'tub'],
      a: ['Yes, we move pianos, safes, appliances and other heavy pieces. List them in the quote form, with the stairs at each end, so we come ready.'] },
    { acts: ['quote', 'call'], keys: ['office', 'business', 'commercial', 'company', 'corporate', 'store', 'shop', 'warehouse'],
      a: ['Yes, we move offices and businesses too. Tell us about it in the quote form or call to talk it through, and we will price it for you.'] },
    { acts: ['quote'], keys: ['pay', 'payment', 'cash', 'credit', 'card', 'debit', 'visa', 'mastercard', 'cheque'],
      a: ['The $350 deposit is paid by e-transfer and comes off your final bill. You pay the rest at the end of the move, by cash or e-transfer.'] },
    { acts: ['quote'], keys: ['hst', 'tax', 'taxes'], a: ['Our prices include HST.'] },
    { acts: [], menu: true, keys: ['hi', 'hello', 'hey', 'morning', 'afternoon', 'evening'],
      a: ['Hi there! Ask me about your move, or pick a question.'] },
    { acts: ['quote'], keys: ['thanks', 'thank', 'thx', 'cheers', 'great', 'perfect', 'awesome'],
      a: ['You are welcome! When you are ready, the quote form takes about two minutes.'] },
  ];
  const GREETING = ['Hi! I can answer quick questions about prices, towns and booking. I am an automatic helper, so for your price, send your details and Darren will email you back.'];
  const NOT_SURE = [`I don't have an answer for that one. Send your details with the quote form and Darren will email you back, or call or text ${PHONE}.`];

  const tokens = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const bestAnswer = (text) => {
    const words = new Set(tokens(text).flatMap((w) => (w.length > 3 && w.endsWith('s') ? [w, w.slice(0, -1)] : [w])));
    let best = null;
    let top = 0;
    for (const item of ANSWERS) {
      const score = item.keys.filter((k) => words.has(k)).length;
      if (score > top) { top = score; best = item; }
    }
    return best;
  };

  const chat = document.getElementById('chat');
  if (chat) {
    const log = chat.querySelector('.chat-log');
    const ask = chat.querySelector('.chat-ask');
    const input = chat.querySelector('#chat-q');
    const openers = [...document.querySelectorAll('[data-chat-open]')];
    let started = false;
    let opener = null;

    const say = (lines, who, acts = [], menu = false) => {
      const box = el('div', `msg ${who}`);
      lines.forEach((line) => box.append(el('p', '', line)));
      if (who === 'bot') {
        const row = el('div', 'acts');
        acts.filter((key) => ACTIONS[key]).forEach((key) => {
          const a = el('a', ACTIONS[key].go ? 'chip go' : 'chip', ACTIONS[key].label);
          a.href = ACTIONS[key].href;
          row.append(a);
        });
        if (menu) {
          ANSWERS.filter((x) => x.q).forEach((x) => {
            const b = el('button', 'chip', x.q);
            b.type = 'button';
            b.addEventListener('click', () => answer(x.q, x));
            row.append(b);
          });
        } else {
          const more = el('button', 'chip', 'Other questions');
          more.type = 'button';
          more.addEventListener('click', () => say(['Here is what people ask most:'], 'bot', [], true));
          row.append(more);
        }
        box.append(row);
      }
      log.append(box);
      log.scrollTop = log.scrollHeight;
    };
    const answer = (text, picked) => {
      say([text], 'me');
      const hit = picked || bestAnswer(text);
      if (hit) say(hit.a, 'bot', hit.acts, Boolean(hit.menu));
      else say(NOT_SURE, 'bot', ['quote', 'call']);
    };
    const open = (from) => {
      opener = from || null;
      chat.hidden = false;
      openers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      if (!started) { started = true; say(GREETING, 'bot', [], true); }
      const lastBot = [...log.querySelectorAll('.msg.bot')].pop();
      const first = lastBot && lastBot.querySelector('.chip');
      (first || input).focus({ preventScroll: true });
    };
    const close = () => {
      chat.hidden = true;
      openers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      if (opener && opener.isConnected) opener.focus();
    };
    openers.forEach((b) => b.addEventListener('click', () => (chat.hidden ? open(b) : close())));
    chat.querySelector('.chat-x').addEventListener('click', close);
    chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    ask.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      answer(text);
    });
  }

  /* ---------- Forms: move quote, supply quote, contact ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const niceDate = (v) => {
    if (!v) return 'not given';
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };
  const listWords = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const filled = (v) => v !== '';
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const isPhone = (v) => v.replace(/\D/g, '').length >= 10;
  const orNot = (v, none = 'not given') => v || none;

  const KINDS = {
    quote: {
      needed: [['name', 'your name', filled], ['email', 'your email', isEmail], ['phone', 'your phone number', isPhone],
        ['date', 'your moving date', (v) => v !== '' && v >= TODAY], ['from', 'the address you are moving from', filled], ['to', 'the address you are moving to', filled]],
      subject: (d) => `Moving quote request: ${d.name}, ${niceDate(d.date)}`,
      summary: (d) => [
        'Moving quote request',
        `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${d.phone}`,
        `Moving date: ${niceDate(d.date)}${d.flexible ? ' (flexible)' : ''}`,
        `From: ${d.from}`, `To: ${d.to}`,
        `How much is moving: ${orNot(d.size)}`,
        `Stairs where we pick up: ${d.stairsFrom}`, `Stairs where we drop off: ${d.stairsTo}`,
        `Big or heavy items: ${d.items.length ? d.items.join(', ') : 'none listed'}`,
        `Boxes or bins: ${orNot(d.boxes)}`,
        `Supply quote too: ${d.wantsSupplies ? 'yes' : 'no'}`,
        `Notes: ${orNot(d.notes, 'none')}`,
        `Heard about us: ${orNot(d.heard)}`,
      ].join('\n'),
    },
    supplies: {
      needed: [['name', 'your name', filled], ['email', 'your email', isEmail], ['phone', 'your phone number', isPhone]],
      extra: (d, form) => (supplyLines(form).length || d.other ? '' : 'what supplies you need'),
      subject: (d) => `Supply quote request: ${d.name}`,
      summary: (d, form) => [
        'Supply quote request',
        `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${d.phone}`,
        'Supplies:', ...supplyLines(form).map((line) => `  ${line}`),
        `Anything else: ${orNot(d.other, 'nothing')}`,
        `Moving with us: ${orNot(d.moving)}`,
        `Needed by: ${niceDate(d.when)}`,
        `Delivery address or town: ${orNot(d.where)}`,
      ].join('\n'),
    },
    contact: {
      needed: [['name', 'your name', filled], ['email', 'your email', isEmail], ['message', 'your message', filled]],
      subject: (d) => `${d.subject || 'Message from the website'}: ${d.name}`,
      summary: (d) => [
        'Message from the website',
        `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${orNot(d.phone)}`, `Address: ${orNot(d.address)}`,
        `Subject: ${orNot(d.subject)}`, '', d.message,
      ].join('\n'),
    },
  };
  const supplyLines = (form) => [...form.querySelectorAll('[data-item]')]
    .filter((input) => input.value.trim())
    .map((input) => `${input.dataset.item}: ${input.value.trim()}`);

  // Plain values, used for drafts and to keep a half-filled form through a refresh.
  const readRaw = (form) => {
    const out = {};
    for (const field of form.elements) {
      if (!field.name || field.name === 'company') continue;
      if (field.type === 'checkbox') {
        if (field.name === 'items') { out.items = out.items || []; if (field.checked) out.items.push(field.value); } else out[field.name] = field.checked;
      } else out[field.name] = field.value;
    }
    return out;
  };
  const fill = (form, data) => {
    if (!data || typeof data !== 'object') return;
    for (const field of form.elements) {
      if (!field.name || !(field.name in data)) continue;
      if (field.type === 'checkbox') field.checked = field.name === 'items' ? [].concat(data.items).includes(field.value) : Boolean(data[field.name]);
      else if (typeof data[field.name] === 'string') field.value = data[field.name];
    }
  };

  const forms = [...document.querySelectorAll('form[data-kind]')];
  forms.forEach((form) => {
    const kind = KINDS[form.dataset.kind];
    const f = form.elements;
    const sent = document.getElementById(`${form.id}-sent`);
    const thanks = document.getElementById(`${form.id}-thanks`);
    const errorBox = form.querySelector('.form-error');
    const submit = form.querySelector('[type=submit]');
    const submitLabel = submit.textContent;
    const DRAFT = `lsm-draft-${form.id}`;
    form.querySelectorAll('input[type=date]').forEach((d) => { d.min = TODAY; });
    try { fill(form, JSON.parse(store.get(DRAFT) || 'null')); } catch (e) { /* no draft */ }
    form.addEventListener('input', () => store.set(DRAFT, JSON.stringify(readRaw(form))));

    const showEmail = (d, failed) => {
      const text = kind.summary(d, form);
      sent.querySelector('pre').textContent = text;
      sent.querySelector('.send-failed').hidden = !failed;
      const mail = sent.querySelector('.mail-it');
      if (mail && EMAIL) mail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(kind.subject(d))}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
      sent.querySelector('.copy-note').textContent = '';
      form.hidden = true;
      sent.hidden = false;
      sent.querySelector('h2').focus();
    };
    const showThanks = (d) => {
      thanks.querySelector('.who').textContent = d.name.split(' ')[0];
      form.hidden = true;
      thanks.hidden = false;
      thanks.querySelector('h2').focus();
      store.set(DRAFT, '');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = readRaw(form);
      const d = { ...raw, items: raw.items || [] };
      for (const k of Object.keys(d)) if (typeof d[k] === 'string') d[k] = d[k].trim();
      const missing = [];
      for (const [name, label, ok] of kind.needed) {
        const good = ok(d[name] || '');
        f[name].setAttribute('aria-invalid', good ? 'false' : 'true');
        if (!good) missing.push([f[name], label]);
      }
      const extra = kind.extra ? kind.extra(d, form) : '';
      if (missing.length || extra) {
        errorBox.textContent = `Please check ${listWords([...missing.map((m) => m[1]), ...(extra ? [extra] : [])])}.`;
        errorBox.hidden = false;
        (missing.length ? missing[0][0] : form.querySelector('[data-item]')).focus();
        return;
      }
      errorBox.hidden = true;
      if (f.company && f.company.value) return; // a robot filled the hidden field
      if (!FORM_ENDPOINT) { showEmail(d, false); return; }
      submit.disabled = true;
      submit.textContent = 'Sending…';
      try {
        // The script answers {"ok":true} once the email to Darren is sent; anything else falls back to the ready-made email.
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: JSON.stringify({ form: form.id, ...d, summary: kind.summary(d, form) }) });
        const out = await res.json();
        if (!out || out.ok !== true) throw new Error('form not delivered');
        showThanks(d);
      } catch (err) {
        showEmail(d, true);
      } finally {
        submit.disabled = false;
        submit.textContent = submitLabel;
      }
    });
    form.addEventListener('change', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false');
    });

    sent.querySelector('.copy-it').addEventListener('click', async () => {
      const note = sent.querySelector('.copy-note');
      const pre = sent.querySelector('pre');
      try {
        await navigator.clipboard.writeText(pre.textContent);
        note.textContent = EMAIL ? `Copied. Paste it into an email to ${EMAIL}.` : `Copied. Paste it into a text to ${PHONE}.`;
      } catch (err) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        note.textContent = 'Your details are selected below, ready to copy.';
      }
    });
    sent.querySelector('.edit-it').addEventListener('click', () => {
      sent.hidden = true;
      form.hidden = false;
      form.querySelector('input:not([type=hidden])').focus();
    });
  });

  // Keep half-filled forms when the preview reloads.
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ forms: Object.fromEntries(forms.map((form) => [form.id, readRaw(form)])) }));
  const restore = (data) => { if (data && data.forms) forms.forEach((form) => fill(form, data.forms[form.id])); };
  if (hot && hot.ready) hot.ready(restore); else restore((hot && hot.data) || {});
}
