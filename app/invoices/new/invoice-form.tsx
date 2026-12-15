"use client";

import { useState, useTransition } from "react";
import { createInvoice } from "../actions";
import { calculateTotals, formatMoney, toCents } from "../../../src/lib/money";

type Client = { id: string; name: string };
type Item = { description: string; quantity: string; rate: string };

const emptyItem: Item = { description: "", quantity: "1", rate: "" };

export default function InvoiceForm({ clients }: { clients: Client[] }) {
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

  function updateItem(index: number, field: keyof Item, value: string) {
    setItems(items.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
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

  const input = "rounded border bg-transparent p-2";

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Client
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className={input}
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id} className="text-black">
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Due date
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={input}
          />
        </label>
      </div>

      <div className="grid gap-3">
        <h2 className="font-medium">Items</h2>
        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-12 gap-2">
            <input
              placeholder="Description"
              value={item.description}
              onChange={(e) => updateItem(index, "description", e.target.value)}
              className={`${input} col-span-6`}
            />
            <input
              type="number"
              min="1"
              placeholder="Qty"
              value={item.quantity}
              onChange={(e) => updateItem(index, "quantity", e.target.value)}
              className={`${input} col-span-2`}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Rate"
              value={item.rate}
              onChange={(e) => updateItem(index, "rate", e.target.value)}
              className={`${input} col-span-3`}
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={items.length === 1}
              className="col-span-1 text-red-400 disabled:opacity-30"
              aria-label="Remove item"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems([...items, { ...emptyItem }])}
          className="w-fit text-sm underline"
        >
          + Add item
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Tax rate (%)
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Discount ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className={input}
          />
        </label>
      </div>

      <label className="grid gap-1 text-sm">
        Notes
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className={input}
        />
      </label>

      <div className="grid gap-1 rounded border p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatMoney(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Discount</span>
          <span>-{formatMoney(totals.discount)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{formatMoney(totals.tax)}</span>
        </div>
        <div className="flex justify-between text-base font-bold">
          <span>Total</span>
          <span>{formatMoney(totals.total)}</span>
        </div>
      </div>

      {error && <p className="text-red-400">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="rounded bg-white p-2 font-medium text-black disabled:opacity-50"
      >
        {pending ? "Saving..." : "Create invoice"}
      </button>
    </div>
  );
}