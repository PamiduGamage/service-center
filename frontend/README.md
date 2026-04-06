# Frontend — Customer Pages

This file documents the customer-facing pages and how to view or tweak them.

## Overview

Customer pages live under `src/pages` and provide a simple, responsive UI for vehicle owners to register, book services, and view bookings and vehicles.

Key customer pages:

- `CustomerBooking.js` — booking form and details (preferred date/time, vehicle info, notes).
- `CustomerProfile.js` — profile, bookings list, and registered vehicles.
- `CustomerRegister.js` — sign-up form for customers.
- `CustomerBooking` (route: `/customer/book`), `CustomerProfile` (route: `/customer/profile`), `CustomerRegister` (route: `/customer/register`).

## Important components used

- `CustomerNavbar` and `CustomerFooter` — consistent header/footer for customer area.
- `Modal` — used for admin/customer detail dialogs.
- `AuthContext` — manages authentication and profile updates for customer pages.

## Styling

Main styles are in `src/styles/main.css`. Customer pages use utility classes and page-specific selectors such as:

- `.customer-content`, `.booking-grid`, `.booking-hero`, `.booking-panel`, `.booking-side`
- `.profile-hero`, `.profile-details`, `.vehicles-grid`, `.booking-list`
- Form helpers: `.form-grid`, `.form-row`, `.form-row--full`, `.input-error`, `.btn`, `.hero-cta`

For responsive behavior, `main.css` contains media queries targeting 1100px and 820px breakpoints. To adjust spacing or typography for the customer area, update these selectors in `main.css`.

## Running locally

Start the frontend dev server from the `frontend` folder:

```bash
cd frontend
npm install   # if not already installed
npm start
```

Open http://localhost:3000 and visit the customer routes above.

## Quick customization tips

- Change primary colors in `:root` variables inside `src/styles/main.css`.
- Adjust the booking form layout by editing `.form-grid` and `.form-row` rules.
- To add fields to bookings or profile, update the corresponding page component and API calls in `src/services/api.js`.

## Testing and verification

- Create a test customer via `CustomerRegister` and then `Book a service` to exercise end-to-end flows.
- Check network requests in the browser devtools to confirm endpoints under `/service-bookings` and `/customers`.

## Next steps

- Review UI on mobile and desktop, then tell me if you want narrower or bolder styles.
- I can also extract reusable components for forms and cards if you'd like.
