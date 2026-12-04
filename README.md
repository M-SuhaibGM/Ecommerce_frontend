# Forma storefront

The customer and admin frontend is built with Next.js App Router, TypeScript,
Tailwind CSS, shadcn/ui, and Redux Toolkit.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

The storefront runs at [http://localhost:3000](http://localhost:3000). Set
`NEXT_PUBLIC_API_URL` to the Express API base URL if it is not
`http://localhost:5000/api`.

## Included routes

- Public storefront: `/`, `/products`, `/products/[slug]`, `/cart`
- Customer: `/login`, `/register`, `/checkout`, `/orders`, `/orders/[id]`
- Admin: `/admin`, `/admin/products`, `/admin/products/new`,
  `/admin/products/[id]/edit`, `/admin/categories`,
  `/admin/categories/new`, `/admin/orders`, `/admin/customers`

Cart product IDs and quantities are stored in the browser; the access token and
user session live in Redux memory, while session refresh uses the API's
httpOnly cookie.

## Backend integration status

The product catalog currently uses clearly labeled sample data because the
product and category endpoints are not implemented yet. Auth forms and checkout
are wired to the planned API routes and display API errors rather than
pretending a request succeeded. The existing backend currently provides Google
OAuth, session refresh/logout, and the signed-in user endpoint.

The admin route guard improves the client experience but is not a security
boundary; the Express API must enforce the Admin role on every `/admin` route.

To populate a local backend database with repeatable sample categories,
products, customers, inventory, and orders, run `npm run seed:demo` from the
`server` directory. The script uses reserved `.test` customer emails and should
only be run against a development database.

## Product image uploads

The sample catalog uses Unsplash images with bundled local SVG fallbacks.
Admins can upload JPEG, PNG, WebP, or AVIF images (up to 8 MB) from the
product form using UploadThing. Set `UPLOADTHING_TOKEN` in `client/.env.local`
using a token from the UploadThing dashboard. The UploadThing route verifies
the current bearer token against the backend `/users/me` endpoint and permits
only users with the `ADMIN` role. Set `API_URL` if the backend URL reachable
from the Next.js server differs from `NEXT_PUBLIC_API_URL`.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
