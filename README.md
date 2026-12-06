# Every Weekend: Travel Website

A responsive, multi-page travel booking website where visitors can browse destinations, compare packages, build a trip cart and share feedback. Built with HTML, CSS and vanilla JavaScript, using [MockAPI.io](https://mockapi.io) as the backend.

**Live demo:** https://ritikraw121.github.io/every-weekend-travel-web/
(Replace `every-weekend-travel-web` with your repository name if you use a different one.)

## Features

- **Home page:** search with suggestions as you type, and featured cards that show your top-rated Indian destination and top-rated destination from abroad.
- **Destinations:** smart search (place, state, country, description, things to do; handles typos with "Did you mean...?"), filters for rating, price and country built from your own data, sorting, paging, a details popup, and add to cart. Filters and search are kept in the page address so results can be shared.
- **Pictures:** each destination uses its own image link. If it has none, a photo is fetched automatically from Wikipedia.
- **Cart:** change the number of people and days, pick a tier (Basic, Premium or Luxury), see the live total, save the cart and check out (demo).
- **Pricing:** side-by-side Basic, Premium and Luxury tiers with details.
- **Feedback:** read customer reviews and, once logged in, post your own rating and review.
- **Login and Signup:** simple account system backed by MockAPI.
- **Admin panel:** add, edit and delete destinations and view or remove users.
- **Responsive:** works on phones, tablets and desktops, with a hamburger menu on every page.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript (no framework) |
| Backend (mock) | MockAPI.io REST endpoints |
| Hosting | GitHub Pages (any static host works) |

## Project structure

```
every-weekend-travel-web/
├── index.html          Home page
├── destination.html    Destinations list
├── prices.html         Pricing tiers
├── feedback.html       Customer reviews
├── login.html          Login and Signup
├── checkout.html       Cart and checkout
├── admin.html          Admin panel
├── config.js           API URL and admin login (edit this)
├── main.js             Shared code: messages, login state, mobile menu
├── main.css            Base styles
├── theme.css           Colours and responsive fixes
├── script/
│   ├── data.js         Shared destination data, search and image helpers
│   ├── destination.js  Destinations page logic
│   └── home.js         Home page search suggestions and featured cards
├── styles/             Home page section styles
└── assets/             Logo, icons, illustrations, avatars
```

## Run locally

1. Download or clone the repository.
2. Start a local server in the project folder:
   ```bash
   python3 -m http.server 8000
   ```
3. Open http://localhost:8000 in your browser.

## Set up the backend

1. Create a free project on [mockapi.io](https://mockapi.io) with two resources:

   | Resource | Fields |
   | --- | --- |
   | `users` | name, email, password, dob, imgAvatar, cart, rating, review |
   | `destinations` | name, country, description, attractions (array), estimatedCost, rating, activity (array), food (array), img |

2. Open `config.js` and set `API_BASE` to your MockAPI project URL (no trailing slash).
3. Open the site, go to Login, then Signup, and register with the email and password from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `config.js`. Do this first, then change those values.
4. Log in with that account to open the Admin panel. Click **Import starter destinations** to add popular Indian and world destinations in one go (names already in your database are skipped), or add your own with the form. Until the database has destinations, the Destinations page shows a sample list.
5. Optional: to show another currency, add `const CURRENCY = "₹";` to `config.js`. Prices are per person per day.

## Deploy on GitHub Pages

1. Create a new repository on your account and upload everything **inside** the project folder, keeping the sub-folders. `index.html` must be at the top level of the repository.
2. Go to **Settings, then Pages**, choose the `main` branch and the root folder, and save.
3. After a minute, the site is live at `https://ritikraw121.github.io/<repository-name>/`.

## How the price is calculated

```
total = base price × tier multiplier × days × people
```

Basic is ×1, Premium is ×2 and Luxury is ×3.

## Known limitations

- Login and the admin check run in the browser only, and passwords are stored as plain text in MockAPI. This is fine for a demo or learning project, not for real customers.
- "Buy Now" is a demo and does not take payments.

## Credits

Based on the original Travel-Web project by Vansh Choudhary (@vanshchoudhary78). Updated and maintained by [@ritikraw121](https://github.com/ritikraw121).
