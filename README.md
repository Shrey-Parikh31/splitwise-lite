# splitwise-lite

A small client-side debt-simplification app. Add people, log shared expenses, and it computes the **minimum number of payments** needed to settle everyone up — the same "simplify debts" idea behind Splitwise.

## How it works

- Each expense is split equally among selected participants; the payer's balance goes up, each participant's balance goes down by their share.
- Net balances are then run through a greedy min-cash-flow algorithm: repeatedly match the largest creditor with the largest debtor until everyone's settled. This minimizes the number of transactions rather than settling every pairwise debt individually.
- All state is kept in `localStorage` — no backend, nothing leaves your browser.

See [`src/lib/settle.js`](src/lib/settle.js) for the algorithm.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
