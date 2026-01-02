import { ImageResponse } from "next/og";
import { supabase } from "@/lib/supabase";

export const runtime = "edge";

export const alt = "Trade Details";
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function Image({ params }: Props) {
  const { id } = await params;
  

  const { data } = await supabase
    .from("trades")
    .select("pair, direction, pnl, entry_price, status")
    .eq("id", id)
    .single();
    
  const trade = data as any;

  if (!trade) {
    return new ImageResponse(
      (
        <div
          style={{
            fontSize: 48,
            background: "#0f172a",
            color: "white",
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Trade Not Found
        </div>
      ),
      { ...size }
    );
  }

  const isWin = trade.pnl > 0;
  const pnlColor = isWin ? "#22c55e" : trade.pnl < 0 ? "#ef4444" : "#94a3b8";
  const directionColor = trade.direction === "Long" ? "#3b82f6" : "#f97316";

  return new ImageResponse(
    (
      <div
        style={{
          background: "#0f172a",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            background: "#1e293b",
            padding: "60px 100px",
            borderRadius: 30,
            border: "1px solid #334155",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
          }}
        >

          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div
              style={{
                fontSize: 64,
                fontWeight: "bold",
                color: "#f8fafc",
              }}
            >
              {trade.pair}
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: "bold",
                color: "white",
                background: directionColor,
                padding: "10px 30px",
                borderRadius: 50,
              }}
            >
              {trade.direction}
            </div>
          </div>

          <div style={{ height: 4, width: "100%", background: "#334155", margin: "30px 0" }} />


          <div style={{ display: "flex", gap: 80 }}>
             <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontSize: 30, color: "#94a3b8", marginBottom: 10 }}>Entry</div>
                <div style={{ fontSize: 48, fontWeight: "bold" }}>{trade.entry_price}</div>
             </div>
             <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontSize: 30, color: "#94a3b8", marginBottom: 10 }}>PnL</div>
                <div style={{ fontSize: 48, fontWeight: "bold", color: pnlColor }}>
                  {trade.pnl > 0 ? "+" : ""}{trade.pnl}$
                </div>
             </div>
          </div>

          <div style={{ marginTop: 60, fontSize: 30, color: "#cbd5e1", opacity: 0.8 }}>
            Shared via TradeJournal
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
