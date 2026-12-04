// Builds the Lake Simcoe Movers website into dist/: the old Wix look, rebuilt with faster pages,
// local town pages, current rates, and forms that hand Darren every detail. Run: node build.mjs
// The contact email shown on the site comes from the LSM_CONTACT_EMAIL setting; without it the
// site uses the phone number and the forms only.
import { mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';

const SITE = 'https://www.lakesimcoemovers.com';
const PHONE = '289-500-6683';
const PHONE_WORDS = '289-500-MOVE (6683)';
const TEL = 'tel:+12895006683';
const EMAIL = process.env.LSM_CONTACT_EMAIL || '';
const GOOGLE_URL = 'https://maps.app.goo.gl/CC1crTTtxDsEo42t5'; // the Google listing link from Darren's email signature
const TOWNS_SERVED = 'Keswick, Georgina, Newmarket, Bradford, Barrie, Orillia, Beaverton, Lindsay, Aurora and Innisfil';

/* ---------- Business details, kept in one place so they're easy to update ---------- */
const RATES = [
  { price: '$185', from: false, what: 'Two movers and the truck' },
  { price: '$240', from: false, what: 'Three movers and the truck' },
  { price: '$125', from: true, what: 'Labour only: two movers and equipment, no truck' },
];
const RATE_NOTES = [
  'Every move has a 4-hour minimum.',
  'Moves outside Georgina are still billed dock to dock, plus a one-time $115 truck and travel fee.',
  'With our truck, hours are billed dock to dock from our Keswick yard, to the nearest 15 minutes.',
  'A $350 deposit by e-transfer holds your date and comes off your final bill.',
];
const RATING = { score: 4.8, reviews: 'more than 100' };
const SUPPLY_ITEMS = ['Small boxes', 'Medium boxes', 'Large boxes', 'Extra-large boxes', 'Wardrobe boxes', 'Dish pack boxes', 'Picture and mirror boxes', 'Mattress bags', 'Packing tape, rolls', 'Packing paper, bundles', 'Bubble wrap, rolls', 'Stretch wrap, rolls'];
const TOWN_PAGES = [
  {
    slug: 'newmarket', name: 'Newmarket', count: 'about 50',
    intro: "Newmarket is one of the busiest towns on our calendar. Our yard in Keswick is just up the road, so we're never far away.",
    local: 'From townhouses off Yonge Street to family homes with long driveways, we know how Newmarket moves go: stairs, tight parking and a lot of boxes.',
  },
  {
    slug: 'bradford', name: 'Bradford', count: 'about 20',
    intro: "Bradford is just across the Holland Marsh from our yard in Keswick, so we're close by for moves in town, out to the farms or up to the lake.",
    local: "Moving into one of Bradford's newer subdivisions, or out of an older home downtown? We bring the blankets, dollies and patience for both.",
  },
  {
    slug: 'beaverton', name: 'Beaverton', count: 'nearly 30',
    intro: "Beaverton sits on the east shore of Lake Simcoe, and we've moved plenty of people in and out of it from our yard in Keswick.",
    local: 'Cottages, farmhouses and homes in town all come with their own puzzles, like gravel lanes and narrow stairs. We plan for them so the day runs smoothly.',
  },
];

const band = (cls, inner, id = '') => `<section class="band ${cls}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
const emailLink = (before = '') => (EMAIL ? `<p>${before}<a href="mailto:${EMAIL}">${EMAIL}</a></p>` : '');

/* ---------- Small pieces ---------- */
const STAR = 'M12 2.6l2.85 5.95 6.55.85-4.8 4.5 1.2 6.5L12 17.25 6.2 20.4l1.2-6.5-4.8-4.5 6.55-.85z';
const starRow = [0, 24, 48, 72, 96].map((x) => `<path d="${STAR}" transform="translate(${x} 0)"/>`).join('');
const STARS = `<svg class="stars" viewBox="0 0 120 24" aria-hidden="true"><defs><clipPath id="star-fill"><rect width="${(RATING.score / 5) * 120}" height="24"/></clipPath></defs><g class="star-bg">${starRow}</g><g class="star-fg" clip-path="url(#star-fill)">${starRow}</g></svg>`;
const BADGE = `<a class="g-badge reveal d3" href="${GOOGLE_URL}" aria-label="Rated ${RATING.score} out of 5 on Google, from ${RATING.reviews} reviews. Read our reviews.">
      <span class="g-top">Google rating</span>
      <span class="g-score">${RATING.score}</span>${STARS}
      <span class="g-sub">From ${RATING.reviews} reviews</span>
    </a>`;
const HERO_ART = `<div class="hero-art">
    <img class="logo-art reveal d1" src="img/logo.jpg" width="1020" height="802" alt="The Lake Simcoe Movers logo: a hand-drawn Lake Simcoe, since 1996, www.lakesimcoemovers.com">
    ${BADGE}
  </div>`;
const req = '<span class="req" aria-hidden="true">*</span>';
const field = (id, label, control, cls = '') => `<label for="${id}"${cls ? ` class="${cls}"` : ''}><span>${label}</span>${control}</label>`;
const honeypot = (p) => `<div class="hp" aria-hidden="true"><label for="${p}-company">Company<input id="${p}-company" name="company" tabindex="-1" autocomplete="off"></label></div>`;
const readyPanels = (id) => `<div id="${id}-sent" class="sent" hidden>
    <h2 tabindex="-1">Your details are ready to send</h2>
    <p class="send-failed" hidden>The form couldn't reach us just now, so please send your details another way.</p>
    ${EMAIL
    ? `<p>Send them to Darren by email and he'll get back to you.</p>
    <p class="cta-row"><a class="btn mail-it" href="mailto:${EMAIL}">Open an email to Darren</a><button class="btn ghost copy-it" type="button">Copy my details</button></p>
    <p class="copy-note" aria-live="polite"></p>
    <p>If the email doesn't open, send your details to <strong>${EMAIL}</strong>, or call or text <strong class="nowrap">${PHONE}</strong>.</p>`
    : `<p>Copy them and text them to Darren at <strong class="nowrap">${PHONE}</strong>, or give him a call. He'll get back to you.</p>
    <p class="cta-row"><button class="btn copy-it" type="button">Copy my details</button><a class="btn ghost" href="${TEL}">Call ${PHONE}</a></p>
    <p class="copy-note" aria-live="polite"></p>`}
    <pre></pre>
    <p><button class="link edit-it" type="button">Change my details</button></p>
  </div>
  <div id="${id}-thanks" class="thanks" hidden>
    <h2 tabindex="-1">Thanks, <span class="who"></span></h2>
    <p>Darren has your details and will get back to you soon. Need an answer sooner? Call or text <a class="nowrap" href="${TEL}">${PHONE}</a>.</p>
  </div>`;

const rateBoard = `<div class="rate-board">
    ${RATES.map((r, i) => `<div class="rate reveal d${i + 1}"><span class="from">${r.from ? 'From' : ''}</span><span class="price">${r.price}</span><span class="per">an hour</span><span class="what">${r.what}</span></div>`).join('\n    ')}
  </div>`;

const ratesBand = band('white center', `
  <h2 class="reveal">Our rates</h2>
  <p class="lede reveal d1">Simple hourly rates. HST is included in every price.</p>
  ${rateBoard}
  <ul class="rate-notes reveal">${RATE_NOTES.map((n) => `<li>${n}</li>`).join('')}</ul>
  <p class="cta-row reveal"><a class="btn ghost" href="rates.html">All the details</a></p>`);

const openBand = `<section class="open-band black" aria-labelledby="open-h">
  <div class="wrap open-grid">
    <div class="open-text reveal">
      <h2 id="open-h">We are always open</h2>
      <p>Call anytime: <a class="nowrap" href="${TEL}">${PHONE}</a></p>
      <p>Monday to Friday: 24 hours<br>Saturday and Sunday: 24 hours</p>
    </div>
    <div class="open-sign">
      <div class="neon flick" role="img" aria-label="Neon sign: open 24 hours"><span class="neon-open">OPEN</span><span class="neon-hrs">24HRS</span></div>
    </div>
  </div>
</section>`;

const closing = (title) => band('char center', `
  <h2 class="reveal">${title}</h2>
  <p class="lede reveal d1">Fill in the pre-move form and Darren will email you an estimate. It takes about two minutes.</p>
  <p class="cta-row reveal d2"><a class="btn" href="quote.html">Get a moving quote</a><a class="btn ghost" href="${TEL}">Call or text ${PHONE}</a></p>`);

/* ---------- Shared page frame ---------- */
const NAV = [
  ['index.html', 'Home'],
  ['supplies.html', '<span class="wide">Moving supplies</span><span class="narrow">Supplies</span>'],
  ['rates.html', 'Rates'],
  ['index.html#areas', 'Areas'],
  [GOOGLE_URL, 'Reviews'],
];
// Adds "anim" before first paint so the reveal never flashes; if site.js fails to load, it is removed again.
const ANIM_BOOT = `<script>if('IntersectionObserver' in window&&matchMedia('(prefers-reduced-motion: no-preference)').matches){document.documentElement.classList.add('anim');setTimeout(function(){if(!window.lsmReady)document.documentElement.classList.remove('anim')},2500)}</script>`;

function page({ file, title, description, body, current = '', splash = false, head = '' }) {
  const nav = NAV.map(([href, label]) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const url = `${SITE}/${file === 'index.html' ? '' : file}`;
  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/logo.jpg">
<link rel="icon" href="img/logo-small.jpg">
<link rel="preload" href="fonts/raleway-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/nunito-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
${ANIM_BOOT}${splash ? '\n<noscript><style>.splash{display:none}</style></noscript>' : ''}${head}
</head>
<body${EMAIL ? ` data-email="${EMAIL}"` : ''}>
${splash ? `<button id="splash" class="splash" type="button">
  <span class="splash-q">Moving?</span>
  <span class="splash-go">click here</span>
</button>` : ''}
<header class="site-head">
  <div class="brandbar">
    <a class="brand" href="index.html"><img src="img/logo-small.jpg" width="160" height="126" alt=""><span>Lake Simcoe Movers</span></a>
  </div>
  <nav class="navbar" aria-label="Main">
    <div class="nav-links">${nav}</div>
    <div class="nav-contact">
      ${EMAIL ? `<a class="nav-email" href="mailto:${EMAIL}">${EMAIL}</a>` : ''}
      <a href="${TEL}">${PHONE_WORDS}</a>
      <a class="btn" href="quote.html">Get a quote</a>
    </div>
  </nav>
</header>
<main>
${body}
</main>
<footer class="foot band black">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <p class="foot-name">Lake Simcoe Movers</p>
        <p>Moving the Lake Simcoe area since 1996, from our yard in Keswick, Ontario.</p>
        <p>Open 24 hours, 7 days a week</p>
      </div>
      <div>
        <p>Call or text <a class="nowrap" href="${TEL}">${PHONE_WORDS}</a></p>
        ${emailLink('Email ')}
        <p><a href="index.html#contact">Send us a message</a></p>
      </div>
      <div>
        <p><a href="quote.html">Get a moving quote</a></p>
        <p><a href="supplies.html">Moving supplies</a></p>
        <p><a href="rates.html">Rates</a></p>
        <p><a href="${GOOGLE_URL}">Read our Google reviews</a></p>
      </div>
    </div>
    <p class="fine">All prices include HST. © Lake Simcoe Movers</p>
  </div>
</footer>
<section id="chat" class="chat" aria-label="Quick answers" hidden>
  <div class="chat-head">
    <p><strong>Quick answers</strong>An automatic helper. Darren answers quote requests himself.</p>
    <button type="button" class="chat-x" aria-label="Close quick answers">×</button>
  </div>
  <div class="chat-log" aria-live="polite"></div>
  <form class="chat-ask">
    <label class="sr" for="chat-q">Ask a question</label>
    <input id="chat-q" name="q" autocomplete="off" enterkeyhint="send" placeholder="Ask about prices, towns, dates…">
    <button class="btn" type="submit">Ask</button>
  </form>
</section>
<button id="chat-open" class="chat-open" type="button" data-chat-open aria-controls="chat" aria-expanded="false">Questions? Ask here</button>
<nav class="mbar" aria-label="Quick actions">
  <a href="${TEL}">Call</a>
  <a class="go" href="quote.html">Get a quote</a>
  <button type="button" data-chat-open aria-controls="chat" aria-expanded="false">Questions</button>
</nav>
<script src="js/site.js"></script>
</body>
</html>
`;
}

/* ---------- Home ---------- */
const SERVICES = [
  { img: 'img/crew-1.jpg', w: 401, h: 321, alt: 'Our crew unloading a freestanding bathtub from the truck at a storage unit', title: 'Full service moving',
    text: "If there's one thing we know how to do, it's moving, and there's no limit to what we can move. Whether it's a grand piano or an antique clock, we have the strength and precision to keep your things safe from pickup to delivery." },
  { img: 'img/crew-2.jpg', w: 402, h: 321, alt: "Two of our movers at a customer's front door, with the floor covered", title: 'Customer service',
    text: `We care about our customers. After all, where would we be without you? We love talking with you and giving you the service you need and deserve. Remember, you can call us any time at <a class="nowrap" href="${TEL}">${PHONE}</a>.` },
  { img: 'img/crew-3.jpg', w: 401, h: 321, alt: 'Inside our truck: furniture wrapped in blue moving blankets and boxes stacked tight', title: 'The extra mile',
    text: 'Aside from moving your things, we take special care preparing them for the trip. We like to think of the moving truck as a big game of Tetris, where everything has to be placed just right.' },
];
const LD = {
  '@context': 'https://schema.org',
  '@type': 'MovingCompany',
  name: 'Lake Simcoe Movers',
  url: `${SITE}/`,
  logo: `${SITE}/img/logo.jpg`,
  image: `${SITE}/img/logo.jpg`,
  telephone: '+1-289-500-6683',
  ...(EMAIL ? { email: EMAIL } : {}),
  foundingDate: '1996',
  priceRange: '$$',
  address: { '@type': 'PostalAddress', addressLocality: 'Keswick', addressRegion: 'ON', addressCountry: 'CA' },
  areaServed: ['Keswick', 'Georgina', 'Sutton', 'Newmarket', 'Bradford', 'Barrie', 'Orillia', 'Beaverton', 'Lindsay', 'Aurora', 'Innisfil'].map((name) => ({ '@type': 'City', name })),
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
  sameAs: [GOOGLE_URL],
};
const lineField = (id, label, control, full = false) => field(id, label, control, full ? 'full' : '');

const home = page({
  file: 'index.html', current: 'index.html', splash: true,
  title: 'Lake Simcoe Movers | Local Movers in Keswick, Ontario',
  description: 'Keswick movers since 1996. Two movers and the truck for $185 an hour, HST included. Open 24 hours, moving all around Lake Simcoe.',
  head: `\n<script type="application/ld+json">${JSON.stringify(LD)}</script>`,
  body: `
${band('char hero', `<div class="hero-grid">
  <h1 class="stack-name"><span class="reveal">Lake</span><span class="reveal d1">Simcoe</span><span class="reveal d2">Movers</span></h1>
  <div class="hero-body">
    <p class="call-line reveal d2">Call to book: <a href="${TEL}">${PHONE_WORDS}</a></p>
    <p class="cta-row reveal d3"><a class="btn" href="quote.html">Get a moving quote</a><a class="btn ghost" href="rates.html">See our rates</a></p>
    <p class="reveal d4">When it comes time to move, whether it's for yourself or for an entire company, you want someone you can trust. We are your trusted source.</p>
    <p class="servicing reveal d4">Servicing: ${TOWNS_SERVED}.</p>
    <p class="reveal d4">Our customers are the centre of our business. From residential moves to corporate relocations, we work to make your move smooth and affordable.</p>
  </div>
  ${HERO_ART}
</div>`)}
${band('ice center services', `
  <h2 class="reveal">Our services</h2>
  <p class="intro reveal d1">Lake Simcoe Movers has earned its <a href="${GOOGLE_URL}">positive reputation</a> because we go out of our way to give every customer truly exceptional service. We understand that your needs can change at the last minute, and we're ready to adapt quickly to keep your move on track.</p>
  <div class="svc-grid">
    ${SERVICES.map((s, i) => `<article class="svc reveal d${i + 1}"><img src="${s.img}" width="${s.w}" height="${s.h}" alt="${s.alt}" loading="lazy"><h3>${s.title}</h3><p>${s.text}</p></article>`).join('\n    ')}
  </div>`)}
${ratesBand}
${openBand}
${band('ice center', `
  <h2 class="reveal">Where we move</h2>
  <p class="intro reveal d1">From our yard in Keswick, we move people all around Lake Simcoe: ${TOWNS_SERVED}. Since 2019 alone, we've booked more than 850 moves.</p>
  <p class="town-row reveal d2">${TOWN_PAGES.map((t) => `<a class="btn ghost" href="${t.slug}.html">Movers in ${t.name}</a>`).join('')}</p>`, 'areas')}
${band('char', `<div class="contact-grid">
  <div class="contact-text reveal">
    <h2>Give us a call or ${EMAIL ? 'email us' : 'send us a message'} today</h2>
    ${emailLink()}
    <p><a class="nowrap" href="${TEL}">${PHONE_WORDS}</a></p>
    <p>Open 24 hours, 7 days a week</p>
  </div>
  <div class="reveal d1">
    <form id="contact-form" class="line-form" data-kind="contact" novalidate>
      <p class="form-error full" role="alert" hidden></p>
      ${lineField('c-name', `Name ${req}`, '<input id="c-name" name="name" autocomplete="name" required>')}
      ${lineField('c-email', `Email ${req}`, '<input id="c-email" name="email" type="email" autocomplete="email" required>')}
      ${lineField('c-phone', 'Phone', '<input id="c-phone" name="phone" type="tel" autocomplete="tel">')}
      ${lineField('c-address', 'Address', '<input id="c-address" name="address" autocomplete="street-address">')}
      ${lineField('c-subject', 'Subject', '<input id="c-subject" name="subject">', true)}
      ${lineField('c-message', `Message ${req}`, '<textarea id="c-message" name="message" rows="4" required></textarea>', true)}
      ${honeypot('c')}
      <button class="btn full" type="submit">Send message</button>
    </form>
    ${readyPanels('contact-form')}
  </div>
</div>`, 'contact')}`,
});

/* ---------- Rates ---------- */
const rates = page({
  file: 'rates.html', current: 'rates.html',
  title: 'Rates | Lake Simcoe Movers',
  description: 'Lake Simcoe Movers rates: two movers and the truck $185 an hour, three movers $240 an hour, labour only from $125 an hour. HST included, 4-hour minimum.',
  body: `
${band('char page-head', `<h1>Rates</h1><p class="lede">Simple hourly rates. HST is included in every price.</p>`)}
${band('white center', `${rateBoard}
  <p class="lede reveal">Need more than three movers, or moving a business? Call or text and we'll price it for you.</p>`)}
${band('ice', `<div class="cols3">
  <article class="reveal">
    <h2 class="h3">How the bill works</h2>
    <ul class="dots">
      <li>Every move has a 4-hour minimum.</li>
      <li>Moves outside Georgina are still billed dock to dock, plus a one-time $115 truck and travel fee.</li>
      <li>With our truck, hours are billed dock to dock: from when we leave our Keswick yard until we're back.</li>
      <li>Time is counted to the nearest 15 minutes.</li>
    </ul>
  </article>
  <article class="reveal d1">
    <h2 class="h3">Booking and paying</h2>
    <ul class="dots">
      <li>A $350 deposit by e-transfer holds your date. The e-transfer details come with your estimate.</li>
      <li>The deposit comes off your final bill.</li>
      <li>Pay the rest at the end by cash or e-transfer.</li>
    </ul>
  </article>
  <article class="reveal d2">
    <h2 class="h3">What's included</h2>
    <ul class="dots">
      <li>A 26-foot truck and our moving gear: blankets, dollies and straps.</li>
      <li>Released valuation: $0.90 per pound, up to 100 lbs per item.</li>
      <li>Labour-only jobs come with two movers and their equipment.</li>
    </ul>
  </article>
</div>`)}
${band('white', `<div class="split">
  <div class="reveal">
    <h2>Moving supplies</h2>
    <p>We don't keep supplies in stock, but we can get anything you need. We order supplies for you on orders over $200, and delivery is free when you're moving with us.</p>
  </div>
  <p class="cta-row reveal d1"><a class="btn" href="supplies.html">Ask for a supply quote</a></p>
</div>`)}
${closing('Ready for a price on your move?')}`,
});

/* ---------- Supplies ---------- */
const supplies = page({
  file: 'supplies.html', current: 'supplies.html',
  title: 'Moving Supplies | Lake Simcoe Movers',
  description: "Moving boxes, wardrobe boxes, mattress bags, tape and wrap, ordered for you by Lake Simcoe Movers in Keswick. Free delivery when you're moving with us.",
  body: `
${band('char page-head', `<h1>Moving supplies</h1><p class="lede">We don't keep supplies in stock, but we can get you anything you need for your move.</p>`)}
${band('ice', `<div class="supply-grid">
  <div class="supply-info reveal">
    <h2 class="h3">How it works</h2>
    <ul class="dots">
      <li>We order supplies for you on orders over $200.</li>
      <li>Delivery is free when you're moving with us.</li>
      <li>Prices change often, so there's no set price list. Ask for a supply quote and Darren will give you an estimate on the phone or by email.</li>
    </ul>
    <h2 class="h3">What we can get</h2>
    <ul class="dots two-col">${[...SUPPLY_ITEMS.map((x) => x.replace(/, (rolls|bundles)$/, '')), 'Sofa and chair covers', 'Markers and labels'].map((x) => `<li>${x}</li>`).join('')}</ul>
  </div>
  <div class="panel reveal d1">
    <h2 class="h3">Ask for a supply quote</h2>
    <form id="supplies" class="box-form" data-kind="supplies" novalidate>
      <p class="form-error" role="alert" hidden></p>
      <fieldset>
        <legend>About you</legend>
        ${field('s-name', `Your name ${req}`, '<input id="s-name" name="name" autocomplete="name" required>')}
        ${field('s-email', `Email ${req}`, '<input id="s-email" name="email" type="email" autocomplete="email" required>')}
        ${field('s-phone', `Phone ${req}`, '<input id="s-phone" name="phone" type="tel" autocomplete="tel" required>')}
      </fieldset>
      <fieldset>
        <legend>What you need</legend>
        <p class="hint">Put a rough number beside each one you want. Leave the rest blank.</p>
        <div class="qty-rows">
          ${SUPPLY_ITEMS.map((x, i) => `<label class="qty" for="s-q${i}"><span>${x}</span><input id="s-q${i}" name="q${i}" data-item="${x}" inputmode="numeric" autocomplete="off"></label>`).join('\n          ')}
        </div>
        ${field('s-other', 'Anything else?', '<textarea id="s-other" name="other" rows="3" placeholder="Mattress sizes, other supplies, anything we should know"></textarea>')}
      </fieldset>
      <fieldset>
        <legend>Delivery</legend>
        ${field('s-moving', 'Are you moving with us?', `<select id="s-moving" name="moving"><option value="">Choose one</option><option>Yes, my move is booked</option><option>I'm getting a moving quote</option><option>No, just the supplies</option></select>`)}
        ${field('s-when', 'When do you need them?', '<input id="s-when" name="when" type="date">')}
        ${field('s-where', 'Delivery address or town', '<input id="s-where" name="where" autocomplete="street-address">')}
      </fieldset>
      ${honeypot('s')}
      <p class="hint">Supply orders need to be over $200. Delivery is free when you're moving with us.</p>
      <p><button class="btn" type="submit">Ask for my supply quote</button></p>
    </form>
    ${readyPanels('supplies')}
  </div>
</div>`)}
${closing('Moving too? Get a moving quote')}`,
});

/* ---------- Move quote ---------- */
const STAIRS = ['None', 'One flight', 'Two or more flights', 'Elevator'].map((x) => `<option>${x}</option>`).join('');
const ITEMS = ['King or queen bed', 'Sofa or sectional', 'Fridge or freezer', 'Washer and dryer', 'Piano', 'Safe', 'Gym equipment', 'Large TV'];
const quote = page({
  file: 'quote.html', current: 'quote.html',
  title: 'Get a Moving Quote | Lake Simcoe Movers',
  description: 'Tell Lake Simcoe Movers about your move and get an estimate by email. Local movers in Keswick, serving all of Lake Simcoe.',
  body: `
${band('char page-head', `<h1>Get a moving quote</h1><p class="lede">Tell us about your move and Darren will email you an estimate. Fields marked <span class="req">*</span> are needed.</p>`)}
${band('white', `<div class="form-grid">
  <div>
    <form id="quote" class="box-form" data-kind="quote" novalidate>
      <p class="form-error" role="alert" hidden></p>
      <fieldset>
        <legend>About you</legend>
        ${field('q-name', `Your name ${req}`, '<input id="q-name" name="name" autocomplete="name" required>')}
        ${field('q-email', `Email ${req}`, '<input id="q-email" name="email" type="email" autocomplete="email" required>')}
        ${field('q-phone', `Phone ${req}`, '<input id="q-phone" name="phone" type="tel" autocomplete="tel" required>')}
      </fieldset>
      <fieldset>
        <legend>The move</legend>
        ${field('q-date', `Moving date ${req}`, '<input id="q-date" name="date" type="date" required>')}
        <label class="check" for="q-flex"><input id="q-flex" name="flexible" type="checkbox"> My date is flexible</label>
        ${field('q-from', `Moving from (address) ${req}`, '<input id="q-from" name="from" autocomplete="street-address" required>')}
        ${field('q-to', `Moving to (address) ${req}`, '<input id="q-to" name="to" required>')}
        ${field('q-size', 'How much is moving?', `<select id="q-size" name="size"><option value="">Choose one</option>${['A few items', 'A room or a studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 or more bedrooms', 'An office or business'].map((x) => `<option>${x}</option>`).join('')}</select>`)}
        <div class="two">
          ${field('q-stairs-from', 'Stairs where we pick up', `<select id="q-stairs-from" name="stairsFrom">${STAIRS}</select>`)}
          ${field('q-stairs-to', 'Stairs where we drop off', `<select id="q-stairs-to" name="stairsTo">${STAIRS}</select>`)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Big or heavy items</legend>
        <div class="checks">
          ${ITEMS.map((x, i) => `<label class="check" for="q-item-${i}"><input id="q-item-${i}" type="checkbox" name="items" value="${x}"> ${x}</label>`).join('\n          ')}
        </div>
        ${field('q-boxes', 'About how many boxes or bins?', '<input id="q-boxes" name="boxes" inputmode="numeric" placeholder="For example, 40">')}
        <label class="check" for="q-supplies"><input id="q-supplies" name="wantsSupplies" type="checkbox"> I'd like a quote for boxes and supplies too</label>
        ${field('q-notes', 'Anything else we should know?', '<textarea id="q-notes" name="notes" rows="4" placeholder="Long walks, tight driveways, things that come apart, a start time you prefer"></textarea>')}
        ${field('q-heard', 'How did you hear about us?', `<select id="q-heard" name="heard"><option value="">Choose one</option>${['Google Maps', 'Google search', 'A friend or family member', "I've moved with you before", 'Facebook or Kijiji', 'Something else'].map((x) => `<option>${x}</option>`).join('')}</select>`)}
      </fieldset>
      ${honeypot('q')}
      <p><button class="btn" type="submit">Send my move details</button></p>
    </form>
    ${readyPanels('quote')}
  </div>
  <aside class="next">
    <h2>What happens next</h2>
    <ol class="steps">
      <li>Darren reads your details and checks the date.</li>
      <li>You get an estimate by email with the hours and the price.</li>
      <li>A $350 deposit by e-transfer holds your date.</li>
    </ol>
    <p>Rather talk? Call or text <a class="nowrap" href="${TEL}">${PHONE}</a> any time. We're open 24 hours, 7 days a week.</p>
  </aside>
</div>`)}`,
});

/* ---------- Town pages ---------- */
// Counts come from the Moverbase records (finished and booked jobs since 2019, quotes left out).
const townPages = TOWN_PAGES.map((t) => [`${t.slug}.html`, page({
  file: `${t.slug}.html`, current: `${t.slug}.html`,
  title: `Movers in ${t.name} | Lake Simcoe Movers`,
  description: `Local movers for ${t.name}, Ontario. Lake Simcoe Movers: two movers and the truck for $185 an hour, HST included. Moving the Lake Simcoe area since 1996.`,
  body: `
${band('char hero', `<div class="hero-grid">
  <h1 class="town-title"><span class="reveal">Movers in</span> <span class="reveal d1">${t.name}</span></h1>
  <div class="hero-body">
    <p class="call-line reveal d2">Call to book: <a href="${TEL}">${PHONE_WORDS}</a></p>
    <p class="cta-row reveal d3"><a class="btn" href="quote.html">Get a moving quote</a><a class="btn ghost" href="rates.html">See our rates</a></p>
    <p class="reveal d4">${t.intro}</p>
  </div>
  ${HERO_ART}
</div>`)}
${band('ice', `<div class="split">
  <div class="reveal">
    <h2>Moving in ${t.name}</h2>
    <p>${t.local}</p>
    <p>Our records show ${t.count} moves in and around ${t.name} since 2019, and we've been moving people around Lake Simcoe since 1996.</p>
  </div>
  <div class="reveal d1">
    <h3>Other towns we move</h3>
    <ul class="town-list">
      ${TOWN_PAGES.filter((o) => o !== t).map((o) => `<li><a href="${o.slug}.html">Movers in ${o.name}</a></li>`).join('\n      ')}
      <li><a href="index.html#areas">Every town we move</a></li>
    </ul>
  </div>
</div>`)}
${ratesBand}
${openBand}
${closing(`Moving in ${t.name}? Let's get you a price`)}`,
})]);

/* ---------- Write it all out ---------- */
const pages = [['index.html', home], ['rates.html', rates], ['supplies.html', supplies], ['quote.html', quote], ...townPages];
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
for (const dir of ['css', 'js', 'img', 'fonts']) cpSync(`src/${dir}`, `dist/${dir}`, { recursive: true });
for (const [file, html] of pages) writeFileSync(`dist/${file}`, html);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([file]) => `  <url><loc>${SITE}/${file === 'index.html' ? '' : file}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`built ${pages.length} pages${EMAIL ? '' : ' (no contact email set: phone and forms only)'}`);
