export default async function () {
  const token = process.env.FINNHUB_API_KEY;
  const shares = ['AMZN', 'AAPL', 'GOOG', 'META', 'TSLA', 'NVDA', 'MSFT', 'AVGO', 'AMD', 'IBM'];

  if (!token) {
    return new Response(
      JSON.stringify({ error: 'Missing FINNHUB_API_KEY environment variable' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const statusRes = await fetch(
      `https://finnhub.io/api/v1/stock/market-status?exchange=US&token=${token}`
    );
    const status = statusRes.ok ? await statusRes.json() : null;

    const quotes = await Promise.all(
      shares.map(async (symbol) => {
        const res = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${token}`
        );
        if (!res.ok) return { symbol, data: null };
        return { symbol, data: await res.json() };
      })
    );

    return new Response(JSON.stringify({ status, quotes }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=60',
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Failed to fetch Finnhub data' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
}