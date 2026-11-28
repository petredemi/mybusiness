export async function handler() {
  const token = process.env.FINNHUB_TOKEN;
  const shares = ['AMZN', 'AAPL', 'GOOG', 'META', 'TSLA', 'NVDA', 'MSFT', 'AVGO', 'AMD', 'IBM'];

  if (!token) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Missing FINNHUB_TOKEN environment variable' }),
    };
  }

  try {
    const statusRes = await fetch(
      `https://finnhub.io/api/v1/stock/market-status?exchange=US&token=${token}`
    );
    const status = statusRes.ok ? await statusRes.json() : null;

    const quotes = await Promise.all(
      shares.map(async (symbol) => {
        const res = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol}&exchange=US&token=${token}`
        );
        if (!res.ok) return { symbol, data: null };
        return { symbol, data: await res.json() };
      })
    );

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=60',
      },
      body: JSON.stringify({ status, quotes }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'Failed to fetch Finnhub data' }),
    };
  }
}