"use client";

import { useState, useTransition } from "react";
import { createInvoice } from "../actions";
import { calculateTotals, formatMoney, toCents } from "../../../src/lib/money";

type Client = { id: string; name: string };
type Item = { description: string; quantity: string; rate: string };

const emptyItem: Item = { description: "", quantity: "1", rate: "" };

const field =
  "w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent";

export default function InvoiceForm({
  clients,
  currency,
}: {
  clients: Client[];
  currency: string;
}) {
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [dueDate, setDueDate] = useState("");
  const [taxRate, setTaxRate] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([{ ...emptyItem }]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const parsedItems = items.map((i) => ({
    description: i.description,
    quantity: Math.floor(Number(i.quantity)) || 0,
    rate: toCents(i.rate || 0),
  }));

  const totals = calculateTotals(
    parsedItems,
    Number(taxRate) || 0,
    toCents(discount || 0)
  );
  const money = (cents: number) => formatMoney(cents, currency);

  function updateItem(index: number, f: keyof Item, value: string) {
    setItems(items.map((it, i) => (i === index ? { ...it, [f]: value } : it)));
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function submit() {
    setError("");
    startTransition(async () => {
      const result = await createInvoice({
        clientId,
        dueDate,
        taxRate: Number(taxRate) || 0,
        discount: toCents(discount || 0),
        notes,
        items: parsedItems,
      });
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="grid gap-4">
      <div className="card grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-muted">Client</span>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className={field}
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id} className="bg-card text-foreground">
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-muted">Due date</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={field}
            style={{ colorScheme: "light dark" }}
          />
        </label>
      </div>

      <div className="card grid gap-3">
        <p className="font-semibold">Items</p>
        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-12 gap-2">
            <input
              placeholder="Description"
              value={item.description}
              onChange={(e) => updateItem(index, "description", e.target.value)}
              className={`${field} col-span-12 sm:col-span-6`}
            />
            <input
              type="number"
              min="1"
              placeholder="Qty"
              value={item.quantity}
              onChange={(e) => updateItem(index, "quantity", e.target.value)}
              className={`${field} col-span-4 sm:col-span-2`}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Rate"
              value={item.rate}
              onChange={(e) => updateItem(index, "rate", e.target.value)}
              className={`${field} col-span-6 sm:col-span-3`}
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={items.length === 1}
              className="col-span-2 text-danger disabled:opacity-30 sm:col-span-1"
              aria-label="Remove item"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems([...items, { ...emptyItem }])}
          className="w-fit rounded-full border px-4 py-2 text-sm font-medium hover:bg-accent-soft"
        >
          + Add item
        </button>
      </div>

      <div className="card grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-muted">Tax rate (%)</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className={field}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-muted">Discount ({currency})</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className={field}
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="text-muted">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={field}
          />
        </label>
      </div>

      <div
        className="card grid gap-2 text-sm text-white"
        style={{ background: "var(--sidebar)" }}
      >
        <div className="flex justify-between">
          <span className="text-sidebar-text">Subtotal</span>
          <span>{money(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sidebar-text">Discount</span>
          <span>-{money(totals.discount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sidebar-text">Tax</span>
          <span>{money(totals.tax)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-white/20 pt-3 text-xl font-semibold">
          <span>Total</span>
          <span>{money(totals.total)}</span>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="rounded-full bg-sidebar px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Saving..." : "Create invoice"}
      </button>
    </div>
  );
}