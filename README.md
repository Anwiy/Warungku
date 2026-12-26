# Aplikasi Warung

A price list, cashier and debt book for an Indonesian *warung sembako* (small grocery stall).

Prices are hard to remember, and the customer is waiting. With this app, anyone at the warung can find a price within seconds, even if they rarely use apps. The app itself is in Indonesian.

![Four screens: the list of best sellers, the cart as a paper receipt, choosing the customer's banknote, and the change to hand back](docs/gambar/jual.png)

## What it does

- **Jual (sell):** search or tap a best seller, then take cash, QRIS or put it on credit. The last screen shows the change, and which notes and coins to give.
- **Harga (prices):** every unit has its own price, such as ¼ kg, ½ kg and 1 kg.
- **Hutang (debts):** who owes what, since when, with full or partial repayments.
- **Setelan (settings):** larger text, dark or light, voice speed, connected phones.
- **Read aloud:** the total and the change can be spoken in Indonesian.
- **Shared and offline:** all phones in one warung share the same prices. Searching and selling keep working without internet, and those sales are sent later.

![Four screens: the price list, changing prices per unit, the total owed, and one person's debt history](docs/gambar/harga-hutang.png)

It is built for older users too: text is at least 16px, buttons are at least 48px, and nearly every icon has a word beside it. There is also a light theme for bright places.

![Four screens in the light theme: selling, finished sale, debts and settings](docs/gambar/terang.png)

All names and prices in these pictures are sample data.

## Still being built

The screenshots show sample mode with every feature on. These are switched off in the normal app for now:

- **Laporan:** sales totals and best sellers
- **Asisten:** change prices by saying or typing a sentence, always with approval first
- **Stock:** how much of each item is left

## Try it on your computer

You need Node 22.12 or newer.

```bash
git clone https://github.com/Anwiy/Warungku.git
cd Warungku
npm install
npm run dev -- --mode contoh
```

Open the address it prints. Without server settings, the app uses sample data that stays in your browser. Leave out `-- --mode contoh` to see only the finished features.

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and builds the app |
| `npm run hp` | Builds it and serves it to phones on the same Wi-Fi |

To connect a real database and login, follow [docs/setup-server.md](docs/setup-server.md). The tables are described in [docs/database.md](docs/database.md).

## Built with

React, TypeScript, Vite and Tailwind CSS, as an installable web app for Android and iPhone. Supabase provides the database, login and live updates.
