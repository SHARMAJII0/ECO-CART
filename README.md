# Eco-Cart (Eco Shop) 🌿

This is a small front-end project I built for a sustainable electronics store concept. The idea is simple: sell eco-friendly gadgets in a clean, easy-to-use shop.

It’s built with plain **HTML, CSS, and JavaScript** — no frameworks, no build step. I wanted it to feel like a real store, but still be simple to read and tweak.

## What it does

- Works well on mobile, tablet, and desktop
- Shows products with search, category filters, and sorting
- Lets you add items to a cart (saved in your browser with `localStorage`)
- Has a cart drawer so you can check your cart from any page
- Includes a quick product preview modal
- Has an order form with basic validation
- Includes a demo payment page (card / UPI / cash on delivery UI)
- Has a simple demo login/signup flow (also saved locally)
- Includes a contact/feedback form and shows saved feedback on the home page
- Small UI touches like toasts, scroll reveal, sticky header, and a back-to-top button

## Pages

- `index.html` — home page
- `pages/products.html` — product catalog
- `pages/order.html` — cart + order form
- `pages/payment.html` — demo checkout
- `pages/login.html` — login/signup demo
- `pages/contact.html` — contact & feedback
- `pages/terms.html` — terms and conditions

## Project structure

```text
ECO-CART/
├── index.html
├── pages/
│   ├── products.html
│   ├── order.html
│   ├── payment.html
│   ├── login.html
│   ├── contact.html
│   └── terms.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   └── images/
└── README.md
```

## Run it locally

No install needed.

1. Clone or download the repo
2. Open `index.html` in your browser

If you use VS Code, the Live Server extension is handy too.

## Notes

- This is a front-end demo (no backend).
- Cart, login, and order info are stored in `localStorage` in your browser.
- The payment page is only a UI demo — it doesn’t process real payments.

## Author

Made by **SHARMAJII0**.

If you spot something broken or want to improve it, feel free to open an issue or PR.
