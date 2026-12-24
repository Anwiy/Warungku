# Setting up the server (one time)

You do these steps because they need your own accounts. Everything here has a free plan. Menu names can change a little; tell me if something looks different.

**Safety:** the app only uses the **publishable** key, which is safe to ship. Never paste the **secret** key, the database password or the Google client secret into the project, git or a chat.

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and choose **New project**.
2. Name: `warung`. Region: **Southeast Asia (Singapore)**. Plan: Free.
3. Let it make a database password and keep it in a password manager.

## 2. Create the tables

1. Open **SQL Editor** and start a new query.
2. Paste all of `supabase/migrations/20261224000000_awal.sql` and press **Run**. It should end with "Success".
3. In another new query, paste all of `supabase/tests/aturan.sql` and press **Run**. It checks the security rules and then undoes everything it added. An error here means something is wrong: send me the message.

Run the first file only once.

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

[API keys](https://supabase.com/docs/guides/getting-started/api-keys) · [Google login](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous) · [Cloudflare Pages upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
