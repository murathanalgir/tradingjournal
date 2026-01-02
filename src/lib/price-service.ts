// Binance API'sinden anlık fiyat çeker
export async function getCurrentPrice(symbol: string): Promise<number | null> {
  try {
    // Sembolü temizle (örn: BTC/USDT -> BTCUSDT)
    const cleanSymbol = symbol.replace("/", "").toUpperCase();
    
    // Binance Public API
    const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${cleanSymbol}`);
    
    if (!res.ok) return null;
    
    const data = await res.json();
    return parseFloat(data.price);
  } catch (error) {
    console.error("Fiyat çekme hatası:", error);
    return null;
  }
}