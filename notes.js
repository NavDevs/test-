const express = require('express');
const app = express();
const PORT = 3000;

// --- BACKEND: Live Market Simulator ---
// This acts as our own internal exchange API
let marketData = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', priceUsd: 65000.00, changePercent24Hr: 2.5 },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', priceUsd: 3500.00, changePercent24Hr: 1.2 },
    { id: 'solana', symbol: 'SOL', name: 'Solana', priceUsd: 145.00, changePercent24Hr: -0.5 },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano', priceUsd: 0.45, changePercent24Hr: 0.8 },
    { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', priceUsd: 7.20, changePercent24Hr: -1.2 },
    { id: 'chainlink', symbol: 'LINK', name: 'Chainlink', priceUsd: 18.50, changePercent24Hr: 4.1 }
];

// Fluctuate prices randomly every 2 seconds on the backend
setInterval(() => {
    marketData = marketData.map(coin => {
        // Random fluctuation between -1% and +1%
        const volatility = (Math.random() * 2 - 1) / 100;
        const newPrice = coin.priceUsd * (1 + volatility);
        const newChange = coin.changePercent24Hr + (volatility * 10);
        return { ...coin, priceUsd: newPrice, changePercent24Hr: newChange };
    });
}, 2000);

// API Endpoint to serve the live simulated data
app.get('/api/crypto', (req, res) => {
    res.json({ data: marketData });
});

// --- FRONTEND UI ---
const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Crypto Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }
        .glass { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
        .pulse-green { animation: pulseGreen 1.5s ease-out; }
        .pulse-red { animation: pulseRed 1.5s ease-out; }
        
        @keyframes pulseGreen {
            0% { background-color: rgba(34, 197, 94, 0.4); }
            100% { background-color: transparent; }
        }
        @keyframes pulseRed {
            0% { background-color: rgba(239, 68, 68, 0.4); }
            100% { background-color: transparent; }
        }
    </style>
</head>
<body class="p-8">
    <div class="max-w-5xl mx-auto">
        <div class="flex justify-between items-end mb-8">
            <div>
                <h1 class="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                    Live Crypto Market
                </h1>
                <p class="text-slate-400 mt-2">Prices simulated and streamed from your Node.js Backend</p>
            </div>
            <div id="status" class="text-sm font-medium text-emerald-400 flex items-center gap-2">
                <span class="relative flex h-3 w-3">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                Live Connection
            </div>
        </div>

        <div id="crypto-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Loading Skeletons -->
            <div class="glass rounded-xl p-6 h-32 animate-pulse"></div>
            <div class="glass rounded-xl p-6 h-32 animate-pulse"></div>
            <div class="glass rounded-xl p-6 h-32 animate-pulse"></div>
        </div>
    </div>

    <script>
        let previousPrices = {};

        async function fetchCrypto() {
            try {
                // Fetching from your CollabCode Node.js backend
                const res = await fetch('api/crypto');
                const json = await res.json();
                
                const grid = document.getElementById('crypto-grid');
                grid.innerHTML = '';
                
                json.data.forEach(coin => {
                    const price = parseFloat(coin.priceUsd);
                    const change = parseFloat(coin.changePercent24Hr);
                    const isPositive = change >= 0;
                    
                    // Determine if price went up or down since last tick
                    let flashClass = '';
                    if (previousPrices[coin.id]) {
                        if (price > previousPrices[coin.id]) flashClass = 'pulse-green';
                        if (price < previousPrices[coin.id]) flashClass = 'pulse-red';
                    }
                    previousPrices[coin.id] = price;

                    const card = document.createElement('div');
                    card.className = \`glass rounded-xl p-6 transition-transform hover:scale-105 \${flashClass}\`;
                    card.innerHTML = \`
                        <div class="flex justify-between items-start mb-4">
                            <div>
                                <h3 class="font-bold text-xl">\${coin.name}</h3>
                                <span class="text-xs font-bold px-2 py-1 bg-slate-800 rounded text-slate-300">\${coin.symbol}</span>
                            </div>
                            <div class="text-right">
                                <p class="text-2xl font-bold">$\${price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                                <p class="text-sm font-semibold \${isPositive ? 'text-emerald-400' : 'text-rose-400'}">
                                    \${isPositive ? '▲' : '▼'} \${Math.abs(change).toFixed(2)}%
                                </p>
                            </div>
                        </div>
                    \`;
                    grid.appendChild(card);
                });
            } catch (err) {
                document.getElementById('status').innerHTML = '<span class="text-rose-400">Connection Error</span>';
            }
        }

        fetchCrypto();
        // Auto update fast to see the cool flashing animations!
        setInterval(fetchCrypto, 2000);
    </script>
</body>
</html>
`;

app.get('/', (req, res) => res.send(html));

app.listen(PORT, () => console.log('\\n📈 Live Market Simulator running! Open the Live Preview.\\n'));