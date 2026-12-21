# Files

- [Contact Form Submission Flow](contact-form.md) - End-to-end flow of the /contact page, from the client form using useActionState through the server action, honeypot, zod validation and Resend email delivery, including error handling and user-facing messages.
- [Product Detail Page, Images and Price Formatting](product-detail.md) - How /products/[id] validates the route id, loads a product with its category and ordered images, returns 404 when absent, resolves image names to static URLs with a placeholder, and formats prices including missing or invalid values.
- [Product Listing, Search, Filter, Sort and Pagination](product-listing.md) - End-to-end flow of /products, covering URL state parsing and href building, the single Supabase query with search escaping, category filter, sort and null ordering, range pagination and the out-of-range fallback, empty-state selection, and loading and error boundaries.
