# Aplikasi Warung

An app for the owner of an Indonesian *warung sembako* (small grocery stall). The main problem it solves: prices are hard to remember. Anyone at the warung must find a price within 3 seconds, while the customer waits. Many users are elderly or rarely use apps, so **ease of use beats extra features**.

One installable web app (PWA) for Android and iPhone. All phones in one warung share the same prices.

## Working with me

- **Existing code: show me first.** Before changing or deleting code that already exists, tell me (1) the file, (2) where in the file, (3) what the change affects, then the code. Wait for my OK.
- **New files:** list the files you plan to create in a milestone and what each is for. After my OK, create them without asking one by one.
- Work on **one milestone at a time**. Stop at the end so I can try it on my phone.
- If something isn't covered here or in `design/`, ask me. Don't invent features or screens.
- Talk to me in English. All text inside the app is Indonesian.

## Design reference

The app was redesigned in December 2026. **The code in `src/` is now the design.** Match its look when adding or changing a screen; don't restyle it.

| Path | What it is |
|---|---|
| `src/theme.css` | Colors for the dark and light themes, text sizes, corners |
| `src/index.css` | Paper and banknote looks, press effect, reduced motion |
| `src/ui/components/` | Shared components: buttons, rows, choices, money |
| `src/bagian/` | Screen frame, tab bar, bottom sheets, icons, read aloud |
| `design/` | The first design. Its looks are out of date; use it only for screen numbers and flow |

- Never import from `design/`, and keep it out of the build and Tailwind's scan (`@source not`).
- Fonts: Figtree for text, Barlow Condensed for money and other big numbers (weights 500, 600).
- New text sizes, fonts, corners or spacing in `theme.css` must also be registered in `src/ui/utils.ts`.

### Design rules

- The idea is money and receipts on a dark counter: paper for the cart and a finished sale, real rupiah note colors for money. Everything else stays quiet. No glass, gradients or glow.
- Dark is the default. Every screen must also work in light, and with **Besar** text.
- Colors only from the tokens. Green `utama` = main action, orange `hutang` = anything about debt, red `habis` = delete, cancel or out of stock. Cream (black in light) = selected.
- Text contrast is at least 7:1 (`src/theme.test.ts` checks the tokens).
- Text is never smaller than 16px. Tap targets are at least 48px. Every icon has a word beside it, except back, − and +.
- One main button per screen, fixed at the bottom. The content above it scrolls.
- Respect `prefers-reduced-motion`. Don't draw a clock at the top; use the safe-area insets.
- Controls are real buttons and links, usable with a keyboard and screen reader.
- Every screen must work at 390×844 and **360×640**. In 22–24, **the owner must see the full change before Ya can be pressed.**
- A second quick tap that lands on the next screen's button is ignored (`src/bagian/ketukGanda.ts`). Keep this.

## Screens

Five tabs: **Jual, Harga, Hutang, Laporan, Setelan**. Numbers match the files in `design/`.

| # | Screen | What it does |
|---|---|---|
| 00, 01 | Jual | Search and best sellers. Tapping a product adds it. The paper strip with item count and total appears once the cart has something, and opens 03 |
| 02 | Pilih jumlah | For products with several units. Pick a unit, set the quantity, **Masukkan keranjang** → 01 |
| 03 | Keranjang | −/+ and Hapus per item, **Tambah barang lagi** → 01, **Bayar** → 04 |
| 04 | Bayar, Cash | Default. Pick or type the customer's money, and the change appears. **Selesai** → 06 |
| 13 | Bayar, QRIS | Two instructions, then **Uang sudah masuk** → 06 |
| 05 | Bayar, Hutang | Pick a customer, **Catat hutang [nama]** → 06 |
| 14 | Nama baru | New customer. The WhatsApp number is optional |
| 06 | Selesai | Shows the change, also as notes and coins. **Layani pembeli berikutnya** → 00 with an empty cart |
| 07 | Harga | Search and full price list. A row → 08, **Tambah barang baru** → 16 |
| 08 | Ubah harga | A price for each unit, and optional stock. **Simpan** → 07 |
| 16 | Barang baru | Name, unit, price. **Simpan barang** → 07 |
| 09 | Hutang | Total unpaid and the list of people. A row → 10 |
| 10 | Hutang per orang | What was taken and paid. **Lunas semua** → 19, **Bayar sebagian** → 15 |
| 15 | Bayar sebagian | Amount and payment method, shows what remains |
| 11, 12 | Laporan | Ringkasan (month total, 4-month bars, top 3) and Riwayat (sales today). Only the owner sees **Hapus** on each sale, with a confirmation sheet |
| 17, 18, 19 | Confirmation sheets | Bottom sheets over 03, 06 and 10: remove item, cancel sale, mark as paid |
| 20, 21 | Asisten | Examples, speak or type. Listening state |
| 22, 23, 24 | Izin | Approve adding, changing a price, deleting |
| 25, 26, 27 | Sudah ... | Result, with **Urungkan** (undo) |
| – | Setelan | Text size, theme, voice speed, connected phones, sign out |
| 28–31 | Suara | The "being read aloud" state of 03, 04, 06 and 23 |

## Behavior

**Cart**
- A product with one unit is added straight away, and tapping again adds one more. A product with several units opens 02.
- "2 barang" on the paper strip counts different lines, not pieces.
- Pressing − at quantity 1 opens the remove sheet (17).
- The cart stays on the phone and survives closing the app.
- If a price changes while the product is in a cart, tell the user. Never change the total silently.

**Payment**
- Cash: **Selesai** stays disabled until the money covers the total. Suggest *Uang pas* and the next sensible notes.
- QRIS is only a label. The app can't check that the money arrived.
- Hutang always needs a customer.
- Cancelling a sale keeps the record, marked as cancelled, and removes it from totals, hutang and stock.
- Deleting a sale (owner only, needs internet) also takes it out of Riwayat on every phone. The server keeps the row, marked with who deleted it and when.

**Hutang**
- Repayments can be partial. A repayment is **not** a new sale. Keep *total sales* and *money received* separate.

**Stock (optional)**
- Empty stock = no label, and sales work as normal. Labels: *Sisa 24* (enough), *Sisa 3* (below the minimum), *Habis*.
- A product marked *Habis* can still be sold.

**Read aloud (Bacakan)**
- Use the browser's `speechSynthesis` with an `id-ID` voice. Write numbers as Indonesian words: 24500 → "dua puluh empat ribu lima ratus". Cover this with tests.
- Show the same sentence on screen while speaking, with **Berhenti**. If the phone has no Indonesian voice, still show the sentence.
- Sentences: "Totalnya … rupiah." · "Uangnya …. Kembaliannya … rupiah." · "Beri kembalian … rupiah."

**Formats:** `Rp24.500` (no space), `18,5 jt` on charts, `20 Des`, 24-hour time `14.32`. Time zone Asia/Jakarta.

## Assistant

The owner says or types a request, and the LLM turns it into **one proposal**. It never changes data itself.

1. The app sends the sentence to a Supabase Edge Function, which adds the product list and calls the LLM.
2. The LLM picks one tool: `tambah_barang(nama, harga, satuan)`, `ubah_harga(barang_id, satuan, harga_baru)` or `hapus_barang(barang_id)`.
3. The app checks it: the product exists, the unit exists, the price is a positive whole number. If two products match, ask which one.
4. The app shows the approval card (22–24). Only after **Ya** does the *app* save it, with the owner's own permission.
5. **Urungkan** reverses it.

- Model: Gemini 3.5 Flash-Lite on the free tier. Keep the model name in a server setting so it can change without an app update. Check Google's current docs before writing the call.
- The API key lives only in Supabase secrets, never in the app or in git.
- Send product data only. **Never send customer names or hutang**: Google may use free-tier data to improve its products.
- No internet, or limit reached: say so kindly and point to editing by hand.
- Speech input: use the phone keyboard's microphone first. Don't add a paid speech service.

## Technology

React, TypeScript, Vite, Tailwind v4, React Router, `vite-plugin-pwa`. Supabase for database, login, Realtime and Edge Functions. Vitest for logic tests. Needs Node 22.12 or newer. Ask before adding other large libraries.

**Data rules**
- Money is a whole number of rupiah, never a decimal. Quantities can be decimal (0.5 kg).
- Each unit of a product has its own price. Changing the 1 kg price does not change the ½ kg price.
- A sale stores the product name, unit and price as they were at that moment.
- Every price change records who, when, old and new price. Deleting a product hides it, and past sales stay.
- Every table belongs to a warung. Supabase Row Level Security keeps other warungs out. Helpers can do everything the owner can, except add or remove phones and delete sales from Riwayat.
- Prices can only be changed online. Search, cart and sales work offline. Offline sales are sent later, each with an ID made on the phone, so none is saved twice.

## Milestones

Hide unfinished features with simple flags: `asisten`, `laporan`, `stok`.

1. **UI with sample data.** Every screen above, working navigation, a real cart, change and hutang calculations, and data kept on the phone. No Supabase and no real AI: the assistant understands only the three examples on screen 20. Turn all flags on.
   *Done when:* I can go from an empty cart to **Selesai** with cash, QRIS and hutang on my phone, and every screen matches its screenshot.
2. **Version 1, real data.** First propose the database tables in `docs/database.md` and wait for my OK. Then login, live price updates, offline use and real sales. Flags off.
   *Done when:* a price changed on one phone appears on another within seconds, and a sale made offline arrives once.
3. **Version 2, assistant.** Test it with about 50 real sentences and show me the score.
4. **Version 3, Laporan.** Started before the assistant: the tab is on, with this month's totals and today's sales. Still to do: history, totals per day/week/month, best sellers by quantity and by rupiah.
5. **Version 4, stock.**

## Not designed yet

The prototype has no screen for these. Before building one, propose it using the existing components and wait for my OK:

- Login, and adding a helper's phone
- Empty, loading, error and offline states, search with no result, and "Diperbarui 5 menit lalu"
- Typing an amount or weight (*Ketik sendiri*, *Ketik berat sendiri*), and *Tambah satuan lain*
- Selling an item that isn't in the list
- Deleting or renaming a product by hand (today only the assistant can delete)
- Payment method for **Lunas semua** (15 asks for it, 19 doesn't)

**Not now:** barcode, wholesale prices, buying by amount ("beras Rp10.000"), several carts, split payment, hutang limits, cost price, WhatsApp lists.

## Before you say a milestone is done

- Run the type check, tests and build.
- Check each changed screen at 390×844 and 360×640, in dark and light, and with **Besar** text, for anything cut off or hidden.
- Test the calculations with this example: 3 × Rp3.500 + ½ kg telur Rp14.000 = Rp24.500. Paid Rp50.000, change Rp25.500.
- Tell me plainly what you didn't test.
