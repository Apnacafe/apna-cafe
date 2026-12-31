# Apna Cafe — setup & launch

This is a GitHub Pages-ready frontend starter with a Supabase backend integration.

## Included
- Premium responsive cafe landing page with CSS animated chai cup.
- Menu categories, cart, quantity controls, automatic subtotal/discount/total.
- Dine-in and takeaway checkout.
- Admin sign-in, menu CRUD, discount/payment QR settings, order status workflow.
- Live admin order feed through Supabase Realtime.
- PWA manifest and service worker.

## 1. Create the Supabase backend (free tier)
1. Create a project at https://supabase.com.
2. Open SQL Editor and run all contents of `supabase-schema.sql`.
3. Open Project Settings → API. Copy the Project URL and `anon` / publishable key.
4. Paste both into `config.js`. Do NOT use a `service_role` key.
5. In Authentication → Users, create the cafe admin user. Use the admin email/password to sign in at `admin.html`.
6. In Authentication → URL Configuration, add your final GitHub Pages URL to Site URL and Redirect URLs.

## 2. Publish on GitHub Pages
1. Create a public GitHub repository named exactly `YOUR_GITHUB_USERNAME.github.io`.
2. Upload all files and the `assets` folder to the repository root.
3. In repository Settings → Pages, select Deploy from a branch, `main`, `/ (root)`, then Save.
4. After GitHub Pages deploys, open `https://YOUR_GITHUB_USERNAME.github.io`.

## 3. Common QR
Generate a QR code pointing to your published home URL and print it. Since you selected one common QR, all tables can scan the same code. Customers select Dine-in or Takeaway on checkout.

## 4. Payment QR
Upload your UPI QR image to a public image host or Supabase Storage bucket and paste its public URL in Admin → Cafe settings. This starter currently tells customers to pay at the counter; the next iteration should show the configured QR on the checkout confirmation/payment section. No payment gateway is used.

## 5. Important production hardening
The starter policies let anonymous visitors create orders. Admin-only reads/updates are protected by Supabase Auth. Before taking real customer orders, add server-side validation / an Edge Function for prices, discount calculation, rate limiting, and order totals. The current browser sends the displayed line prices and totals, so a technically skilled visitor could tamper with them. Never expose service-role credentials in frontend files.

## 6. Customization pending
- Replace demo menu with your actual menu and prices in Admin.
- Add real cafe address, phone, opening hours and social links.
- Add your payment QR image.
- Confirm GST/service charge policy before enabling any extra bill component.
- Add actual logo/photos if you have them.
