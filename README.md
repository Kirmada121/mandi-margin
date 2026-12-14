# Mandi Margin

**The highest mandi price isn’t always the best deal.** Mandi Margin compares a farmer’s estimated take-home across three sample Uttarakhand markets and shows when splitting a truck changes the ranking.

This is an SIH-inspired student prototype, not a submission, real price feed, farm-profit estimator or real booking service. Prices, distances and farmer names are illustrative.

## Run the demo

Requirements: Node.js 22+ and a local MongoDB instance (Docker is optional).

```sh
docker compose up -d mongo     # skip if MongoDB is already running locally
npm ci
npm run build
npm start
```

Open **http://127.0.0.1:3000**. For a remote MongoDB instance, copy `.env.example` to `.env` and set `MONGODB_URI`; never commit the real URI. For hot reload, run `npm run server` and `npm run dev` in separate terminals.

### A one-minute walkthrough

1. Keep **Tomato**, **100 kg**, **Hari**, **0% fee** and **Drive solo**. Dehradun pays ₹27/kg, but its ₹150 truck leaves ₹2,550. Rishikesh pays ₹30/kg and its ₹650 truck leaves only ₹2,350.
2. Under **Split the truck**, select **Try the ₹325 split**. Meera adds her 100 kg to Hari’s truck, so each pays half. Rishikesh now leaves Hari ₹2,675, ₹125 more than Dehradun.
3. Expand **See breakdown** to show your working. Try another crop, set a market fee, create a demo truck, or cancel Meera’s booking to replay the scenario.

## Architecture

- **React + Vite**: responsive controls, ranked markets, payout breakdowns, and shared-truck views.
- **Express + Node.js**: REST API, input rules, capacity checks, and server-side quotes.
- **MongoDB**: stores trucks and bookings. Each truck is a document with a revision; an atomic revision check prevents two racing bookings from overfilling it.
- **Shared domain module**: sample market prices, transport math and validation. Take-home is sale value less market fee and transport, not profit. A shared quote allocates the fare in proportion to booked kilograms. Each share is rounded to the nearest paisa independently; no money is collected.

The private ChatGPT Sites version runs the same React app and domain logic with a Cloudflare Worker and persistent D1 storage because that host does not run a Node/MongoDB server. The downloadable project defaults to the MERN version above; it does not require Sites.

### REST API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/trips` | List demo trucks and bookings |
| POST | `/api/compare` | Rank markets for crop, kg, fee, farmer and mode |
| POST | `/api/trips` | Create a truck with market, cost and capacity |
| POST | `/api/trips/:id/bookings` | Add a farmer and load |
| DELETE | `/api/trips/:id/bookings/:farmer` | Cancel a demo booking |

```sh
npm test
MONGO_TEST_URI=mongodb://127.0.0.1:27017 npm run mongo:test
```

The MongoDB integration test creates and removes an isolated test database. To deploy this beyond an owner-only or localhost demo, add verified identities and authorization, booking lifecycle, validated location and price feeds, and abuse controls.
