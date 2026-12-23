# Nozordari: one website for five shop problems
## Problems and solutions
| Problem | Who faces it, why critical | Solution | Test example |
|---|---|---|---|
| Cash flow | Credit sellers; cannot pay rent or suppliers | Invoices, overdue and owed totals | Overdue total is 12,000 |
| Inventory | Shops; lost sales | Reorder at daily sales × delivery days + safety stock | Notebooks (8, point 12) warns |
| Pricing | Makers and sellers; losses | price = cost/(1-margin); units = fixed/(price-cost) | Cost 50, margin 50%, fixed 10,000 gives 100 and 200 units |
| Leads | Sales staff; lost sales | Follow-up dates | Lead A and Lead B are due |
| Complaints | Any business; lost customers | Gemini, with keyword fallback | "My order arrived broken" is flagged |
## Stack and AI
Next.js, TypeScript, plain CSS, Poppins (Google Fonts), browser localStorage. Gemini API (optional) classifies messages and drafts replies. Claude (AI) wrote the first version of the code and this README.
## Run
`npm install`, then `npm run dev`, open http://localhost:3000. For Gemini, copy `.env.example` to `.env.local` and fill in both values.
## Limitations and next
Data stays in one browser; no login; keyword rules miss some complaints; the API route has no rate limit. Next: Supabase database, login, sales history for demand forecasting.
