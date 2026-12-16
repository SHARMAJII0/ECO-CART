# 🌿 Eco-Cart (Eco Shop)

A responsive, front-end e-commerce demo for sustainable electronics — built with **vanilla HTML, CSS, and JavaScript** (no frameworks).

> **Live-ready static site**: just open `index.html` or deploy with GitHub Pages.

## ✨ Features

- **Modern responsive UI** — mobile-first layout with fluid typography (`clamp()`), flexible grids, and breakpoints for phone/tablet/desktop.
- **Dynamic shopping experience**
  - Add-to-cart with persistent `localStorage` cart
  - Cart drawer (quick view) + cart summary on order page
  - Quantity controls and remove-from-cart
  - Product quick-view modal
  - Sort & filter on products page
  - Live header cart badge
- **Polished interactions**
  - Sticky header with scroll behavior
  - Scroll-reveal animations & animated stat counters
  - Toast notifications
  - Back-to-top button
  - Mobile hamburger navigation
- **Accessible & device-friendly**
  - Semantic landmarks, labels, skip link, focus-visible styles
  - `viewport-fit=cover` + safe-area padding for notched devices
  - Respects `prefers-reduced-motion`
  - Lazy-loaded images
- **Multi-page flow**: Home, Products, Order/Cart, Payment, Login, Contact, Terms.

## 🧱 Tech Stack

- **HTML5** — semantic structure
- **CSS3** — custom properties, Grid/Flexbox, responsive clamp() sizing
- **JavaScript (ES6)** — DOM interactions, localStorage cart, UI behaviors
- **Google Fonts** — Playfair Display + Sora

## 📁 Project Structure

```text
ECO-CART/
├── index.html        # Home / landing page
├── products.html     # Product listing (filter/sort/quick view)
├── order.html        # Cart summary + order form
├── payment.html      # Payment flow
├── login.html        # Login/signup UI
├── contact.html      # Contact/feedback form
├── terms.html        # Terms & conditions
├── style.css         # Global styles (responsive)
├── main.js           # App behavior (cart, UI, interactions)
├── images/           # Product images
└── README.md
```

## 🚀 Run Locally

No build step required.

1. Clone the repo:
   ```bash
   git clone https://github.com/SHARMAJII0/ECO-CART.git
   cd ECO-CART
   ```
2. Open `index.html` in your browser  
   *(or use VS Code “Live Server” for the best experience).*

## 🌐 Deploy (GitHub Pages)

1. Push to the `main` branch.
2. In GitHub: **Settings → Pages**.
3. Source: **Deploy from a branch** → `main` / `/ (root)`.
4. Save — your site will be published at the Pages URL.

## 📱 Responsive Notes

The UI is tuned for common widths (360px phones up to large desktops) using:
- fluid type/spacing with `clamp()`
- responsive grids (`auto-fit/minmax`)
- mobile navigation drawer
- touch-friendly targets (44px+)

## 👤 Author

**SHARMAJII0**  
GitHub: https://github.com/SHARMAJII0

## 📄 License

This project is for educational/demo purposes.
