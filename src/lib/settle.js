export function computeBalances(people, expenses) {
  const balances = Object.fromEntries(people.map((p) => [p, 0]));
  for (const e of expenses) {
    if (!e.participants.length) continue;
    const share = e.amount / e.participants.length;
    balances[e.payer] = (balances[e.payer] ?? 0) + e.amount;
    for (const p of e.participants) {
      balances[p] = (balances[p] ?? 0) - share;
    }
  }
  return Object.entries(balances).map(([name, amount]) => ({
    name,
    amount: Math.round(amount * 100) / 100,
  }));
}

export function simplifyDebts(balances) {
  const creditors = balances
    .filter((b) => b.amount > 0.005)
    .map((b) => ({ ...b }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = balances
    .filter((b) => b.amount < -0.005)
    .map((b) => ({ name: b.name, amount: -b.amount }))
    .sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0;
  let j = 0;
  while (i < creditors.length && j < debtors.length) {
    const c = creditors[i];
    const d = debtors[j];
    const amt = Math.min(c.amount, d.amount);
    if (amt > 0.005) {
      transactions.push({
        from: d.name,
        to: c.name,
        amount: Math.round(amt * 100) / 100,
      });
    }
    c.amount -= amt;
    d.amount -= amt;
    if (c.amount < 0.005) i++;
    if (d.amount < 0.005) j++;
  }
  return transactions;
}
