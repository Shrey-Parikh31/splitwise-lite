import { useEffect, useMemo, useState } from "react";
import { computeBalances, simplifyDebts } from "./lib/settle";

const STORAGE_KEY = "splitwise-lite-state";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadState();
  const [people, setPeople] = useState(saved?.people ?? []);
  const [expenses, setExpenses] = useState(saved?.expenses ?? []);

  const [personName, setPersonName] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [payer, setPayer] = useState("");
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ people, expenses }));
  }, [people, expenses]);

  const balances = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const settlements = useMemo(() => simplifyDebts(balances), [balances]);

  const addPerson = (e) => {
    e.preventDefault();
    const name = personName.trim();
    if (!name || people.includes(name)) return;
    setPeople([...people, name]);
    setPersonName("");
  };

  const removePerson = (name) => {
    setPeople(people.filter((p) => p !== name));
    setExpenses(
      expenses
        .filter((ex) => ex.payer !== name)
        .map((ex) => ({ ...ex, participants: ex.participants.filter((p) => p !== name) }))
    );
  };

  const toggleParticipant = (name) => {
    setParticipants((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const addExpense = (e) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!desc.trim() || !payer || !amt || amt <= 0 || participants.length === 0) return;
    setExpenses([
      ...expenses,
      { id: crypto.randomUUID(), description: desc.trim(), amount: amt, payer, participants },
    ]);
    setDesc("");
    setAmount("");
    setPayer("");
    setParticipants([]);
  };

  const removeExpense = (id) => setExpenses(expenses.filter((ex) => ex.id !== id));

  return (
    <div className="page">
      <header className="page-header">
        <h1>splitwise-lite</h1>
        <p>Add people, log shared expenses, get the minimum number of payments to settle up.</p>
      </header>

      <div className="grid">
        <section className="card">
          <h2>People</h2>
          <form onSubmit={addPerson} className="row-form">
            <input
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Add a person"
            />
            <button type="submit">Add</button>
          </form>
          <ul className="chip-list">
            {people.map((p) => (
              <li key={p} className="chip">
                {p}
                <button className="chip-remove" onClick={() => removePerson(p)} aria-label={`Remove ${p}`}>
                  ×
                </button>
              </li>
            ))}
            {people.length === 0 && <p className="empty">No one added yet.</p>}
          </ul>
        </section>

        <section className="card">
          <h2>Add expense</h2>
          <form onSubmit={addExpense} className="expense-form">
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What was it for?"
            />
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              type="number"
              min="0"
              step="0.01"
            />
            <select value={payer} onChange={(e) => setPayer(e.target.value)}>
              <option value="">Who paid?</option>
              {people.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <div className="participants">
              <span>Split between:</span>
              <div className="chip-list">
                {people.map((p) => (
                  <label key={p} className={`chip toggle ${participants.includes(p) ? "active" : ""}`}>
                    <input
                      type="checkbox"
                      checked={participants.includes(p)}
                      onChange={() => toggleParticipant(p)}
                    />
                    {p}
                  </label>
                ))}
              </div>
            </div>
            <button type="submit" disabled={people.length === 0}>
              Add expense
            </button>
          </form>
        </section>
      </div>

      <section className="card">
        <h2>Expenses</h2>
        {expenses.length === 0 && <p className="empty">No expenses logged yet.</p>}
        <ul className="expense-list">
          {expenses.map((ex) => (
            <li key={ex.id}>
              <div>
                <strong>{ex.description}</strong>
                <span className="muted">
                  {" "}
                  — {ex.payer} paid ${ex.amount.toFixed(2)}, split between {ex.participants.join(", ")}
                </span>
              </div>
              <button className="link-btn" onClick={() => removeExpense(ex.id)}>
                remove
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid">
        <section className="card">
          <h2>Balances</h2>
          {balances.length === 0 && <p className="empty">Nothing to show yet.</p>}
          <ul className="balance-list">
            {balances.map((b) => (
              <li key={b.name}>
                <span>{b.name}</span>
                <span className={b.amount >= 0 ? "positive" : "negative"}>
                  {b.amount >= 0 ? "+" : ""}
                  ${b.amount.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Settle up ({settlements.length} payment{settlements.length === 1 ? "" : "s"})</h2>
          {settlements.length === 0 && <p className="empty">Everyone's square.</p>}
          <ul className="settlement-list">
            {settlements.map((s, i) => (
              <li key={i}>
                <strong>{s.from}</strong> pays <strong>{s.to}</strong>
                <span className="amount">${s.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="page-footer">
        Built by{" "}
        <a href="https://shrey-portfolio-psi.vercel.app" target="_blank" rel="noopener noreferrer">
          Shrey Parikh
        </a>
        {" "}— a from-scratch implementation of the min-cash-flow debt simplification algorithm.
      </footer>
    </div>
  );
}
