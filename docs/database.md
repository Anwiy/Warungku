# Database proposal (milestone 2)

Status: **decisions made on 24 December 2026.** Nothing has been created in Supabase yet.

The database is the shared copy of the warung's prices, sales and hutang. Each phone keeps its own copy so it works offline, and sends new sales when the internet is back.

## Decisions

| # | Question | Decision |
|---|---|---|
| 1 | How does the owner log in? | **Google account.** No password to remember and no login emails to send |
| 2 | How does a helper's phone join? | **A 6-digit code shown on the owner's phone.** It works once, for 15 minutes. The helper needs no account. If they clear the browser or change phone, the owner gives a new code |
| 3 | What can helpers do? | **The same as the owner**, including changing prices, cancelling any sale and seeing Laporan. The exceptions are adding and removing phones, and (since 26 December 2026) deleting sales from Riwayat |
| 4 | When is a customer's name needed? | **Required for hutang, optional for cash and QRIS.** The app never insists on one for cash or QRIS |
| 5 | Free or paid Supabase? | **Free for now.** It has no automatic backups, and a project is paused after about a week with little activity. Look at this again before real use |

## Tables

Every table has `warung_id`, so one warung can never see another's data. Names are Indonesian, to match the code. "Phone ID" means the ID is made on the phone, so sending the same thing twice saves it once.

### People

**`warung`**: one row per stall

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `nama` | text | |
| `dibuat_pada` | timestamptz | |

**`anggota`**: who belongs to the warung

| Column | Type | Notes |
|---|---|---|
| `warung_id`, `user_id` | uuid | Together the key. `user_id` comes from Supabase login. A user belongs to one warung |
| `nama` | text | "Pemilik", "HP Dewi" |
| `peran` | text | `pemilik` or `pembantu` |
| `dicabut_pada` | timestamptz, empty | Filled when the owner removes a phone. Its past sales keep the name |

**`undangan`**: codes for adding a helper's phone

| Column | Type | Notes |
|---|---|---|
| `id`, `warung_id` | uuid | |
| `kode_hash` | text | The code itself is never stored |
| `kedaluwarsa_pada` | timestamptz | 15 minutes after it was made |
| `dipakai_oleh` | uuid, empty | Filled once used |

### Products and prices

**`barang`**

| Column | Type | Notes |
|---|---|---|
| `id`, `warung_id` | uuid | |
| `nama` | text | No two visible products with the same name |
| `diubah_pada` | timestamptz | Lets a phone fetch only what changed |
| `dihapus_pada` | timestamptz, empty | Deleting only hides it |

**`satuan`**: one row per unit, each with its own price

| Column | Type | Notes |
|---|---|---|
| `id`, `warung_id`, `barang_id` | uuid | |
| `jumlah` | numeric(10,3) | 0.5 for ½ kg. More than 0 |
| `nama` | text | kg, bungkus, butir |
| `harga` | bigint | Whole rupiah, more than 0 |
| `utama` | boolean | The unit shown in the list. Exactly one per product |
| `dihapus_pada` | timestamptz, empty | |

Telur ayam has four rows: ¼ kg, ½ kg, 1 kg and 1 butir. Changing one never touches the others.

**`riwayat_harga`**: every price change

| Column | Type | Notes |
|---|---|---|
| `id`, `warung_id`, `satuan_id` | uuid | |
| `harga_lama` | bigint, empty | Empty for a new unit |
| `harga_baru` | bigint | |
| `oleh`, `waktu` | uuid, timestamptz | |

The database writes this itself whenever a price changes, so the app can't forget it. Nobody can edit it.

### Sales

**`penjualan`**

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Phone ID |
| `warung_id`, `oleh` | uuid | |
| `cara` | text | `cash`, `qris` or `hutang` |
| `pelanggan_id` | uuid, empty | Required for hutang. May be empty for cash and QRIS |
| `total` | bigint | Must equal the sum of its lines |
| `uang`, `kembalian` | bigint | Cash only. `uang` must cover the total |
| `waktu` | timestamptz | When it was sold, by the phone's clock |
| `diterima_pada` | timestamptz | When it reached the server. Later than `waktu` for offline sales |
| `dibatalkan_pada`, `dibatalkan_oleh` | empty | Filled when cancelled. The row is never deleted |
| `dihapus_pada`, `dihapus_oleh` | empty | Filled when the owner deletes the sale from Riwayat. It is then also marked as cancelled, so nothing counts it |

**`baris_penjualan`**: the items in a sale

| Column | Type | Notes |
|---|---|---|
| `penjualan_id`, `urutan` | uuid, int | Together the key |
| `warung_id`, `barang_id` | uuid | |
| `nama_barang`, `jumlah`, `satuan`, `harga` | | **Copied at the moment of sale**, so later price changes don't alter old sales |
| `banyak` | int | How many of that unit |

Your example, 3 × Rp3.500 + ½ kg telur, is stored as:

| nama_barang | jumlah | satuan | harga | banyak |
|---|---|---|---|---|
| Mi instan goreng | 1 | bungkus | 3500 | 3 |
| Telur ayam | 0.5 | kg | 14000 | 1 |

`total` 24500, `uang` 50000, `kembalian` 25500.

### Hutang

**`pelanggan`**: people who have taken hutang, or whose name was added to a sale by choice

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Phone ID, so a new name works offline |
| `warung_id` | uuid | |
| `nama`, `wa` | text | `wa` may be empty |

**`bayar_hutang`**: repayments, kept apart from sales

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Phone ID |
| `warung_id`, `pelanggan_id`, `oleh` | uuid | |
| `jumlah` | bigint | More than 0 |
| `cara` | text | `cash` or `qris` |
| `waktu`, `diterima_pada` | timestamptz | |

**The balance is never stored.** It is always hutang sales that aren't cancelled, minus repayments. A stored balance can drift from its records; a calculated one can't.

## Who can do what

The database enforces this through Row Level Security, not only the app's screens.

| | Owner | Helper | Others |
|---|---|---|---|
| See everything: prices, sales, hutang, Laporan | Yes | Yes | No |
| Add products, change prices, delete | Yes | Yes | No |
| Record sales, hutang and repayments | Yes | Yes | No |
| Cancel a sale | Yes | Yes | No |
| Delete a sale from Riwayat | Yes | No | No |
| Add or remove phones | Yes | No | No |

Every price change, sale, repayment and cancellation records which phone did it.

Helpers can do almost everything, so the code matters: whoever enters it can see hutang and change prices. The owner can remove a phone at any time, and the server then refuses it.

The app can't write to the tables directly. It calls a few database functions that check everything first, and each saves completely or not at all:

- `buat_warung`, `buat_undangan`, `pakai_undangan`, `cabut_anggota`
- `simpan_barang`, `hapus_barang`, `pulihkan_barang`: needs internet
- `hapus_penjualan`: owner only, needs internet
- `catat_penjualan`, `batalkan_penjualan`, `catat_bayar_hutang`: safe to send twice

Wrong invitation codes are limited per phone and across the warung, because six digits could otherwise be guessed.

## How phones stay in step

1. **Price changes:** the database signals the warung's phones that something changed, and they fetch the new rows. The signal contains no names or amounts.
2. **After being offline:** the phone catches up on anything it missed when it reopens or reconnects.
3. **Offline sales:** they wait in a queue on the phone and are sent in order. An item leaves the queue only after the server confirms it.

Three cases to know about:

- **Sold offline at an old price:** the sale keeps the price the customer actually paid. The server doesn't correct it.
- **Two phones record the same repayment while offline:** both are kept, because the server can't tell whether the money came twice. If a balance goes below zero, the app should say so. That message needs a small screen proposal.
- **A phone is lost or its browser data is cleared before sending:** sales still in its queue are gone. The app should show how many are waiting.

## Not included yet

- **Stock:** milestone 5 adds its own columns and history. The flag stays off, so nothing is missing now.
- **Assistant:** needs no table. It will use `simpan_barang` and `hapus_barang` with the permission of whoever pressed **Ya**.
- **Laporan:** needs no table. The server adds up the sales per month (`laporan_bulanan`), because phones only keep the last two days of cash and QRIS sales.
- **The sample data:** it won't be copied. A real warung starts with an empty price list.

## After your OK

1. I propose the missing screens: login, adding a helper's phone, and the offline, loading and empty states.
2. You create the Supabase project (Singapore is the region closest to Indonesia) and the Google login. I'll give you exact steps. Secret keys never go in the app or in git.
3. I write the tables as migration files, with tests that a stranger sees nothing, a removed phone is refused, and a sale sent twice is saved once.
4. I connect the app and turn the `asisten`, `laporan` and `stok` flags off.
5. We put the app on a web host with HTTPS, so it can be installed and used offline on real phones.

## Sources

Checked on 24 December 2026. Limits can change, so check the pricing page before choosing a plan.

- [Supabase pricing](https://supabase.com/pricing) and [project pausing](https://supabase.com/kb/faqs/platform/free-project-pausing)
- [Email sending limits](https://supabase.com/docs/guides/auth/auth-smtp)
- [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous), used for helper phones
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Realtime signals from the database](https://supabase.com/docs/guides/realtime/subscribing-to-database-changes)
