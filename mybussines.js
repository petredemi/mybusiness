// --- 1. SPA Page Navigation ---
const navLinks = document.querySelectorAll('nav a[data-page]');
const pages = document.querySelectorAll('.page-view');
const navbar = document.querySelector('nav');
const dropBtn = document.querySelector('.drop');

function showPage(pageName) {
  pages.forEach((page) => {
    page.hidden = page.id !== `page-${pageName}`;
  });

  navLinks.forEach((link) => {
    const isActive = link.dataset.page === pageName;
    link.style.color = isActive ? 'red' : 'white';
  });

  document.body.style.background = pageName === 'about' ? '#f8fafc' : 'var(--bg-color)';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-page]');
  if (!trigger) return;
  e.preventDefault();
  showPage(trigger.dataset.page);
  closeMobileMenu();
});

// --- 2. Mobile Menu ---
let menuOpen = false;

function closeMobileMenu() {
  if (window.innerWidth < 550) {
    navbar.style.width = '0px';
    menuOpen = false;
    dropBtn.setAttribute('aria-expanded', 'false');
  }
}

dropBtn.addEventListener('click', () => {
  if (window.innerWidth >= 550) return;
  menuOpen = !menuOpen;
  navbar.style.transition = 'width 0.4s ease';
  navbar.style.zIndex = '3';
  navbar.style.width = menuOpen ? '200px' : '0px';
  dropBtn.setAttribute('aria-expanded', String(menuOpen));
});

// --- 3. Hero Image Slideshow ---
const heroImage = document.getElementById('myimage');
const slideshowImages = [
  './pictures/blog.webp',
  './pictures/cafe.webp',
  './pictures/catering.webp',
  './pictures/food.webp',
  './pictures/hotel.webp',
  './pictures/interiordesign.webp',
  './pictures/nature.webp',
];

let slideIndex = 0;
setInterval(() => {
  slideIndex = (slideIndex + 1) % slideshowImages.length;
  heroImage.src = slideshowImages[slideIndex];
}, 4000);

// --- 4. New York Clock ---
const timeDisplay = document.querySelector('.time');
const nyFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/New_York',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function updateNYTime() {
  timeDisplay.textContent = `NewYork: ${nyFormatter.format(new Date())} o'clock`;
}
updateNYTime();
setInterval(updateNYTime, 10000);

// --- 5. Finnhub Stock & Crypto Ticker ---
// Note: Consider moving this API token to a Netlify serverless function so it isn't public.
// --- 5. Finnhub Stock & Crypto Ticker ---
const FINNHUB_TOKEN = 'd2c3hr9r01qvh3vdtos0d2c3hr9r01qvh3vdtosg';
const SHARES = ['AMZN', 'AAPL', 'GOOG', 'META', 'TSLA', 'NVDA', 'MSFT', 'AVGO', 'AMD', 'IBM'];
const tickerContainer = document.getElementById('stockTicker');
const marketStatusEl = document.querySelector('.marketstatus');

const tickerItems = Object.fromEntries(
  SHARES.map((symbol) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'stock';

    const label = document.createElement('div');
    label.className = 'sp';
    label.textContent = `${symbol}:`;

    const icon = document.createElement('img');
    icon.height = 16;
    icon.width = 16;
    icon.alt = 'simbol';

    wrapper.append(label, icon);
    tickerContainer.appendChild(wrapper);
    return [symbol, { label, icon }];
  })
);

async function fetchMarketData() {
  try {
    const statusRes = await fetch(
      `https://finnhub.io/api/v1/stock/market-status?exchange=US&token=${FINNHUB_TOKEN}`
    );
    if (statusRes.ok) {
      const status = await statusRes.json();
      marketStatusEl.textContent = `US Markets: ${status.isOpen ? 'Open' : 'Closed'}`;
    }

    await Promise.all(
      SHARES.map(async (symbol) => {
        const res = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol}&exchange=US&token=${FINNHUB_TOKEN}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data.dp !== 'number') return;

        const { label, icon } = tickerItems[symbol];
        label.textContent = `${symbol}: ${data.c}  ${data.dp.toFixed(2)}%`;
        icon.src = data.dp >= 0 ? './icons/trianglegreen.png' : './icons/trianglered.png';
      })
    );
  } catch (err) {
    console.error('Market data fetch failed:', err);
  }
}

// Build crypto ticker DOM placeholders immediately
const cryptoLiveEl = document.getElementById('cryptoLive');
const lastPrice = { 'BINANCE:BTCUSDT': 0, 'BINANCE:ETHUSDT': 0 };
const coinEls = {};

if (cryptoLiveEl) {
  const liveTag = document.createElement('div');
  liveTag.className = 'stock';
  liveTag.style.marginRight = '4px';
  liveTag.style.color = 'var(--text-muted)';
  liveTag.textContent = 'Live:';
  cryptoLiveEl.appendChild(liveTag);

  [
    { symbol: 'BINANCE:BTCUSDT', label: 'BITCOIN:' },
    { symbol: 'BINANCE:ETHUSDT', label: 'ETHER:' },
  ].forEach(({ symbol, label }) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'stock';
    wrapper.style.marginRight = '6px';

    const title = document.createElement('p');
    title.style.margin = '2px';
    title.textContent = label;

    const value = document.createElement('div');
    value.className = 'sp';
    value.style.wordSpacing = '2px';
    value.style.fontSize = '0.9rem';
    value.style.marginLeft = '4px';

    wrapper.append(title, value);
    cryptoLiveEl.appendChild(wrapper);
    coinEls[symbol] = value;
  });
}

// Delay all Finnhub REST & WebSocket network calls by 2.5s so FCP/LCP paint first
setTimeout(() => {
  fetchMarketData();
  setInterval(fetchMarketData, 120000);

  if (!cryptoLiveEl) return;

  const socket = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_TOKEN}`);

  socket.addEventListener('open', () => {
    socket.send(JSON.stringify({ type: 'subscribe', symbol: 'BINANCE:BTCUSDT' }));
    socket.send(JSON.stringify({ type: 'subscribe', symbol: 'BINANCE:ETHUSDT' }));
  });

  socket.addEventListener('message', (event) => {
    const payload = JSON.parse(event.data);
    if (payload.type !== 'trade' || !payload.data?.length) return;

    const { s: symbol, p: price } = payload.data[0];
    const el = coinEls[symbol];
    if (!el) return;

    const prev = lastPrice[symbol];
    el.textContent = ` $${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    el.style.backgroundColor =
      price > prev ? 'rgb(8, 200, 8)' : price < prev ? 'rgba(251, 56, 56, 0.76)' : 'white';
    lastPrice[symbol] = price;
  });
}, 5500);
 

// --- 6. Contact Form (Native Fetch for Netlify Forms) ---
const contactForm = document.getElementById('contactForm');
const banner = document.getElementById('confirmationBanner');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(contactForm);

  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData).toString(),
    });

    if (!response.ok) throw new Error('Submission failed');

    banner.style.display = 'block';
    banner.style.color = 'green';
    banner.style.borderColor = 'var(--accent)';
    banner.textContent = 'Multumim! Formularul a fost transmis cu succes!';
    contactForm.reset();
  } catch (err) {
    banner.style.display = 'block';
    banner.style.color = 'red';
    banner.style.borderColor = 'var(--accent)';
    banner.textContent = 'Formularul nu a reusit sa fie trimis. Va rugam mai incercati odata!';
  }
});