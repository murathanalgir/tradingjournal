# TradeJournal 📈

TradeJournal is a modern, feature-rich trading journal application designed to help traders track their performance, analyze their strategies, and maintain discipline. Built with Next.js 15 and Supabase, it offers a seamless experience for managing your trading journey.

![Project Preview](/public/images/preview.png)

## 🚀 Key Features

*   **📊 Performance Dashboard:** visualize your equity curve, win rate, profit factor, and recent trades.
*   **📓 Trade Journaling:** Log every trade with detailed metrics (entry, exit, PnL, screenshots, tags).
*   **📥 Bulk Import:** Easily import your trade history from exchanges (Binance) or CSV files.
*   **📘 Strategy Playbook:** Define your trading strategies and set strict rules to follow.
*   **🧮 Position Size Calculator:** Built-in tool to calculate risk and position size based on your portfolio.
*   **📅 Performance Calendar:** View your daily PnL and trade frequency in a calendar view.
*   **🌍 Multi-language Support:** Fully localized in **English** and **Turkish**.
*   **🌗 Dark Mode:** Sleek dark interface for late-night analysis.

## 🛠️ Technology Stack

*   **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
*   **Language:** TypeScript
*   **Database & Auth:** [Supabase](https://supabase.com/)
*   **Styling:** Tailwind CSS, Shadcn UI
*   **Internationalization:** next-intl
*   **Charts:** Recharts
*   **Icons:** Lucide React

## 🏁 Getting Started

Follow these steps to set up the project locally:

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/trading-journal.git
cd trading-journal
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Database Setup

Ensure your Supabase project has the required tables:
*   `trades`
*   `accounts`
*   `strategies`
*   `strategy_rules`

*(You can find the migration SQL in the `supabase/migrations` folder if available)*

### 5. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## 📂 Project Structure

```
├── messages/          # Translation files (en.json, tr.json)
├── src/
│   ├── app/           # Next.js App Router
│   │   ├── [locale]/  # Localized routes
│   │   └── api/       # API routes
│   ├── components/    # Reusable UI components
│   ├── lib/           # Supabase client and utilities
│   ├── types/         # TypeScript definitions
│   └── utils/         # Helper functions
└── ...
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
