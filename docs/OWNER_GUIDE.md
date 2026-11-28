# Tadka 96 Website — Owner's Guide

Everything on the website can be changed from the **staff dashboard** — no coding needed. Changes go live on the website the moment you press save.

**Sign in:** go to `yourwebsite.com/admin` (or tap **Staff Login** at the very bottom of any page). It works on a phone, tablet or computer.

---

## First time: 5-minute setup

1. **Change the password.** *Account & Staff → Change Your Password.* The dashboard shows a red warning until you do.
2. **Check your contact info.** *Hours & Settings → Contact Info*: phone, email, address.
3. **Check your hours.** *Hours & Settings → Hours & Closures.*
4. **Check your ordering links.** *Hours & Settings → Ordering & Social*: DoorDash, Uber Eats, and (if you have one) your direct online-ordering link from Toast, Square, Clover, etc.
5. **Add staff** who help with the website: *Account & Staff → Add a Staff Account.*

---

## Everyday tasks

### A dish ran out (“86” it)
*Menu* → tap the green **Available** button next to the dish. It turns red (**Sold out**) and the website shows “Sold out today”. Tap it again when it's back. The dashboard lists everything that's currently sold out so you remember to turn it back on.

> Tip: tap **Sold out only** on the Menu page to see just the sold-out dishes.

### Change a price, description or photo
*Menu* → tap the dish (or **Edit**) → change it → **Save Changes**.
- **Photos:** tap **Upload photo** — you can take a picture right from your phone. Photos are automatically resized and rotated. Dishes without a photo are marked “needs photo”.
- **Small/large sizes:** turn on “Comes in small & large sizes” (for drinks, ice cream, etc.).
- **Best seller ⭐** dishes appear on the homepage.

### Add or remove a dish
*Menu → + Add Dish* (or **+ Add here** inside a category). To remove one permanently, open it and tap **Delete this dish**. If it's only temporarily unavailable, mark it **Sold out** instead.

### Change the order of dishes or menu sections
Use the **▲ ▼** arrows on the *Menu* page. The *Categories* tab lets you rename sections, add notes like “All entrees served with rice and naan”, add new sections, and reorder them.

### Post a special
*Specials → + Add Special.* Add a title, price, a short label like “Fri–Sun Only”, and a photo. Specials appear on the homepage under **Today's Specials**. You can schedule a start and end time so it appears and disappears automatically, or flip the switch to hide it.

### Show an announcement banner
*Hours & Settings → Announcement.* Turn it on, type a short message (e.g. “Goat Biryani is back this weekend!”), optionally a link like `/menu`, and save. It appears as a colored strip at the top of every page. Turn it off when you're done.

---

## Hours, holidays & unexpected closures

- **Regular weekly hours:** *Hours & Settings → Hours & Closures.* The “Open now / Closed” badge on the website updates automatically using these hours.
- **Holidays & one-off days** (Eid, Thanksgiving, closing early, opening late): add the date under **Holiday Hours & Special Dates** — either “Closed all day” or special hours, with an optional reason. Upcoming dates are listed on the website automatically.
- **Closed unexpectedly** (power outage, emergency): turn on **Temporarily Closed** and write a short message. The site shows you as closed until you turn it off.

Remember to press **Save Changes** at the bottom.

---

## Messages & catering requests

Everything sent through the website's contact form and catering form lands in the **Inbox** (the number next to *Inbox* is how many are unread).

- **Reply by email** opens a reply already addressed to the customer; **Call** dials them on a phone.
- **Catering requests** show the event type, date, guest count and venue. Track each one with the status buttons: **New → Contacted → Booked → Closed**.
- **Staff notes** are private — only visible in the dashboard. Use them for things like “Sent quote for 60 people on 3/14”.

**Email alerts:** the website can email you whenever a new message arrives. Ask whoever manages the website hosting to set this up (see “For your web person” below). Choose which email address receives them under *Hours & Settings → Contact Info → Send alerts to*.

---

## Other settings

| Where | What you can change |
|---|---|
| *Ordering & Social* | DoorDash / Uber Eats / Grubhub / direct ordering links, Instagram, Facebook, TikTok, your Google rating and review links |
| *Website Text* | Taglines, “Our Story” (About page), menu intro, gratuity note, catering headline |
| *Reviews* | The customer reviews shown on the homepage — paste favorites from Google |
| *Subscribers* | People who signed up for updates. **Download CSV** to import into Mailchimp, Gmail, etc. The page lists the newest 500; the CSV and **Copy all emails** include everyone. |

Keep your **Google rating** up to date under *Ordering & Social* (check it on your Google Business Profile every month or so). Leave it blank to hide the badge.

---

## Staff accounts & passwords

- Add or remove people under *Account & Staff*. Removing someone signs them out immediately.
- **Locked out after wrong passwords?** After 10 wrong tries, sign-in pauses for 15 minutes *on that device only* — sign in from another phone or computer, or wait. Correct sign-ins never count.
- **Forgot your password?** Another staff member can't see it, but if anyone else has a login they can add you again with a new temporary password. If nobody can sign in, ask your web person to do an emergency reset (below).

---

## For your web person

- Setup, hosting and environment variables are documented in the [README](../README.md).
- **Email alerts:** create a free [Resend](https://resend.com) account, verify the restaurant's domain, and set `RESEND_API_KEY` and `NOTIFY_FROM` in the hosting settings.
- **Emergency password reset:** set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_RESET_PASSWORD=true`, redeploy once, then remove `ADMIN_RESET_PASSWORD`.
