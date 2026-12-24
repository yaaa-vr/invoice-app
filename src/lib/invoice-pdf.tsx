import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { calculateTotals, formatMoney } from "./money";

export type InvoicePdfData = {
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  taxRate: number;
  discount: number; // cents
  notes: string | null;
  businessName: string;
  currency: string;
  client: { name: string; email: string; address: string | null };
  items: { description: string; quantity: number; rate: number }[]; // rate in cents
};

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica", color: "#1a1a1a" },
  header: { flexDirection: "row", justifyContent: "space-between" },
  title: { fontSize: 26, fontFamily: "Helvetica-Bold" },
  muted: { color: "#666666", marginTop: 2 },
  section: { marginTop: 28 },
  label: { fontSize: 9, color: "#888888", textTransform: "uppercase" },
  bold: { fontFamily: "Helvetica-Bold" },
  tableHead: {
    flexDirection: "row",
    marginTop: 28,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a1a",
  },
  row: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  colDesc: { flex: 5 },
  colQty: { flex: 1, textAlign: "right" },
  colRate: { flex: 2, textAlign: "right" },
  colAmount: { flex: 2, textAlign: "right" },
  totals: { marginTop: 20, marginLeft: "55%" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#1a1a1a",
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
  },
});

const date = (d: Date) => d.toLocaleDateString("en-US");

export default function InvoicePdf({ invoice }: { invoice: InvoicePdfData }) {
  const money = (cents: number) => formatMoney(cents, invoice.currency);
  const totals = calculateTotals(invoice.items, invoice.taxRate, invoice.discount);

  return (
    <Document title={invoice.invoiceNumber}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.muted}>{invoice.invoiceNumber}</Text>
          </View>
          <View style={{ textAlign: "right" }}>
            <Text style={styles.bold}>{invoice.businessName}</Text>
            <Text style={styles.muted}>Issued {date(invoice.issueDate)}</Text>
            <Text style={styles.muted}>Due {date(invoice.dueDate)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Bill to</Text>
          <Text style={[styles.bold, { marginTop: 4 }]}>{invoice.client.name}</Text>
          <Text style={styles.muted}>{invoice.client.email}</Text>
          {invoice.client.address && (
            <Text style={styles.muted}>{invoice.client.address}</Text>
          )}
        </View>

        <View style={styles.tableHead}>
          <Text style={[styles.colDesc, styles.bold]}>Description</Text>
          <Text style={[styles.colQty, styles.bold]}>Qty</Text>
          <Text style={[styles.colRate, styles.bold]}>Rate</Text>
          <Text style={[styles.colAmount, styles.bold]}>Amount</Text>
        </View>
        {invoice.items.map((item, i) => (
          <View key={i} style={styles.row} wrap={false}>
            <Text style={styles.colDesc}>{item.description}</Text>
            <Text style={styles.colQty}>{item.quantity}</Text>
            <Text style={styles.colRate}>{money(item.rate)}</Text>
            <Text style={styles.colAmount}>{money(item.quantity * item.rate)}</Text>
          </View>
        ))}

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{money(totals.subtotal)}</Text>
          </View>
          {totals.discount > 0 && (
            <View style={styles.totalRow}>
              <Text>Discount</Text>
              <Text>-{money(totals.discount)}</Text>
            </View>
          )}
          {invoice.taxRate > 0 && (
            <View style={styles.totalRow}>
              <Text>Tax ({invoice.taxRate}%)</Text>
              <Text>{money(totals.tax)}</Text>
            </View>
          )}
          <View style={styles.grandTotal}>
            <Text>Total</Text>
            <Text>{money(totals.total)}</Text>
          </View>
        </View>

        {invoice.notes && (
          <View style={styles.section}>
            <Text style={styles.label}>Notes</Text>
            <Text style={{ marginTop: 4 }}>{invoice.notes}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}