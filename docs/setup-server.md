# Setting up the server (one time)

You do these steps because they need your own accounts. Everything here has a free plan. Menu names can change a little; tell me if something looks different.

**Safety:** the app only uses the **publishable** key, which is safe to ship. Never paste the **secret** key, the database password or the Google client secret into the project, git or a chat.

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and choose **New project**. Plan: Free.
2. Region: **Asia-Pacific**, or **Singapore** if you can pick an exact location.
3. Enable Data API: **on**. Grant API access to new tables automatically: **off**. Enable RLS on new tables automatically: **on**.
4. Postgres type: **Postgres (default)**.
5. Keep the database password in a password manager.

## 2. Create the tables through GitHub

1. In the project's settings, open the **GitHub integration** and connect `Anwiy/Warungku`.
2. Working directory: `.` · Production branch: `main` · **Deploy to production: on**.
3. The next push to `main` runs the new files in `supabase/migrations/`. Don't paste those files into the SQL Editor as well: the second run would fail.
4. Check in **Table Editor** that tables such as `barang` and `penjualan` exist.
5. In **SQL Editor**, paste all of `supabase/tests/aturan.sql` and press **Run**. It checks the security rules and then undoes everything it added. An error means something is wrong: send me the message.

From now on, a new file in `supabase/migrations/` changes the real database as soon as it is pushed to `main`. Never edit a migration that has already run; add a new file instead.

## 3. Allow helper phones

In **Authentication**, open the sign-in settings and turn on **Allow anonymous sign-ins**. This lets a helper's phone join with a code and no account. Such a phone sees nothing until the code is accepted.

## 4. Google login

1. In Supabase, open **Authentication > Sign In / Providers > Google** and copy the **callback URL**. It ends in `/auth/v1/callback`.
2. In [Google Cloud Console](https://console.cloud.google.com), create a project and fill in the consent screen: app name "Warung" and your email.
3. Go to **Credentials > Create credentials > OAuth client ID**, type **Web application**. Under **Authorized redirect URIs**, paste the callback URL.
4. Copy the client ID and client secret into the Google page in Supabase, and turn Google on.
5. While the consent screen is in "Testing", only test users you list can log in. Add your own Google account.

## 5. Tell the app where the server is

1. In the project folder, copy `.env.example` to `.env.local`.
2. Fill in the project URL and the **publishable** key. It starts with `sb_publishable_`. Both are behind the **Connect** button, or under **Settings > API Keys**.

`.env.local` stays on your computer; git ignores it. With it empty, the app shows the sample data.

## 6. Put the app online

Phones need HTTPS to install the app and open it offline.

1. Run `npm run build`. This makes the `dist` folder.
2. In [Cloudflare](https://dash.cloudflare.com), create a **Pages** project by uploading files directly, and upload the `dist` folder. You get an address such as `https://warung-xxx.pages.dev`.
3. In Supabase, open **Authentication > URL Configuration**. Set **Site URL** to that address, and add it to **Redirect URLs** too. To test on this computer, also add `http://localhost:4173`.

After each update, run the build again and upload the new `dist`.

## 7. Check it with two phones

- [ ] Phone A: log in with Google, name the warung, add two products.
- [ ] Phone A: **Harga**, scroll to the end, **HP yang terhubung**, **Tambah HP**.
- [ ] Phone B: **Saya punya kode**, enter the code. The products appear.
- [ ] Change a price on A. It appears on B within seconds.
- [ ] Turn on flight mode on B, make a sale on credit, then turn it off. The hutang appears on A once.
- [ ] Remove B on A. B returns to **Masuk**.

## Sources

[GitHub integration](https://supabase.com/docs/guides/deployment/branching/github-integration) · [API keys](https://supabase.com/docs/guides/getting-started/api-keys) · [Google login](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous) · [Cloudflare Pages upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
