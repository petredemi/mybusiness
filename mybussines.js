// --- 1. Mobile Menu ---
const navbar = document.querySelector('nav');
const dropBtn = document.querySelector('.drop');
let menuOpen = false;
// Highlight active nav link based on current URL
const currentPath = window.location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index';
document.querySelectorAll('nav a').forEach((link) => {
  const linkPath = new URL(link.href).pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index';
  link.classList.toggle('active', linkPath === currentPath);
});



function closeMobileMenu() {
  if (window.innerWidth < 550 && navbar && dropBtn) {
    navbar.style.width = '0px';
    menuOpen = false;
    dropBtn.setAttribute('aria-expanded', 'false');
  }
}

if (dropBtn && navbar) {
  dropBtn.addEventListener('click', () => {
    if (window.innerWidth >= 550) return;
    menuOpen = !menuOpen;
    navbar.style.transition = 'width 0.4s ease';
    navbar.style.zIndex = '3';
    navbar.style.width = menuOpen ? '200px' : '0px';
    dropBtn.setAttribute('aria-expanded', String(menuOpen));
  });

  navbar.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
}

// --- 2. Hero Image Slideshow (Home Page) ---
const heroImage = document.getElementById('myimage');
if (heroImage) {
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
}

// --- 3. New York Clock (Home Page) ---
const timeDisplay = document.querySelector('.time');
if (timeDisplay) {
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
}

// --- 4. Live London Weather & GBP Exchange Rates (Home Page) ---
const weatherLiveEl = document.getElementById('weatherLive');
const fxLiveEl = document.getElementById('fxLive');

async function fetchWeatherAndFX() {
  if (weatherLiveEl) {
    try {
      const weatherRes = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,wind_speed_10m'
      );
      console.log(weatherRes)
      if (weatherRes.ok) {
        const { current } = await weatherRes.json();
        weatherLiveEl.innerHTML = `<span>London: <strong style="color: var(--text-main);">${current.temperature_2m}°C</strong> · Wind ${current.wind_speed_10m} km/h</span>`;
      }
    } catch (err) {
      console.error('Weather fetch failed:', err);
    }
  }

  if (fxLiveEl) {
    try {
      const fxRes = await fetch(
        'https://api.frankfurter.dev/v2/rates?base=GBP&quotes=USD,EUR,RON,CHF,JPY'
      );
      if (fxRes.ok) {
        const rates = await fxRes.json();
        fxLiveEl.innerHTML = rates
          .map(
            (item) =>
              `<span class="fx-pill">1 GBP = ${item.rate.toFixed(item.quote === 'JPY' ? 2 : 4)} ${item.quote}</span>`
          )
          .join('');
      }
    } catch (err) {
      console.error('FX fetch failed:', err);
    }
  }
}

if (weatherLiveEl || fxLiveEl) {
  setTimeout(() => {
    fetchWeatherAndFX();
    setInterval(fetchWeatherAndFX, 600000);
  }, 2000);
}

// --- 5. Finnhub Stock & Crypto Ticker (Home Page) ---
const tickerContainer = document.getElementById('stockTicker');
const marketStatusEl = document.querySelector('.marketstatus');
const cryptoLiveEl = document.getElementById('cryptoLive');
  if (tickerContainer && marketStatusEl) {
  const SHARES = ['AMZN', 'AAPL', 'GOOG', 'META', 'TSLA', 'NVDA', 'MSFT', 'AVGO', 'AMD', 'IBM'];
  const tickerItems = Object.fromEntries(SHARES.map((symbol) => [symbol, []]));

  // Render two identical sets of stocks for a seamless infinite loop
  for (let copy = 0; copy < 2; copy++) {
    SHARES.forEach((symbol) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'stock';

      const label = document.createElement('div');
      label.className = 'sp';
      label.textContent = `${symbol}:`;

      const icon = document.createElement('img');
      icon.height = 16;
      icon.width = 16;
      icon.alt = '';

      wrapper.append(label, icon);
      tickerContainer.appendChild(wrapper);
      tickerItems[symbol].push({ label, icon });
    });
  }

  async function fetchMarketData() {
    try {
      const res = await fetch('/.netlify/functions/market-data');
      if (!res.ok) return;
      const { status, quotes } = await res.json();

      if (status) {
        marketStatusEl.textContent = `US Markets: ${status.isOpen ? 'Open' : 'Closed'}`;
      }

      quotes.forEach(({ symbol, data }) => {
        if (!data || typeof data.dp !== 'number') return;
        tickerItems[symbol].forEach(({ label, icon }) => {
          label.textContent = `${symbol}: ${data.c}  ${data.dp.toFixed(2)}%`;
          icon.src = data.dp >= 0 ? './icons/trianglegreen.png' : './icons/trianglered.png';
        });
      });
    } catch (err) {
      console.error('Market data fetch failed:', err);
    }
  }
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
  setTimeout(() => {
    fetchMarketData();
    setInterval(fetchMarketData, 120000);

    if (!cryptoLiveEl) return;

    const socket = new WebSocket(
      'wss://data-stream.binance.vision/stream?streams=btcusdt@trade/ethusdt@trade'
    );

    socket.addEventListener('message', (event) => {
      const payload = JSON.parse(event.data);
      const trade = payload.data;
      if (!trade?.s || !trade?.p) return;

      const symbol = `BINANCE:${trade.s}`;
      const price = parseFloat(trade.p);
      const el = coinEls[symbol];
      if (!el) return;

      const prev = lastPrice[symbol];
      el.textContent = ` $${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      el.style.backgroundColor =
        price > prev ? 'rgb(8, 200, 8)' : price < prev ? 'rgba(251, 56, 56, 0.76)' : 'white';
      lastPrice[symbol] = price;
    });

    socket.addEventListener('error', (err) => {
      console.error('Crypto WebSocket error:', err);
    });
  }, 2000);
}

// --- 6. Contact Form (Contact Page) ---
const contactForm = document.getElementById('contactForm');
const banner = document.getElementById('confirmationBanner');

if (contactForm && banner) {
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
      banner.style.color = '#34d399';
      banner.style.borderColor = '#34d399';
      banner.textContent = 'Thank you! Your project details have been sent successfully.';
      contactForm.reset();
    } catch (err) {
      banner.style.display = 'block';
      banner.style.color = '#f87171';
      banner.style.borderColor = '#f87171';
      banner.textContent = 'Something went wrong sending your message. Please try again.';
    }
  });
}