import { Document, Font, G, Image, Page, Polygon, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { computeTotals, lineAmount } from "@/lib/calc";
import { docMeta } from "@/lib/defaults";
import { amountInWords, formatDate, formatMoney, formatNumber } from "@/lib/format";
import type { InvoiceDoc, Party } from "@/lib/types";
import { paymentLines } from "@/lib/payment";

let fontsReady = false;
export function registerFonts(base: string) {
  if (fontsReady) return;
  Font.register({
    family: "Instrument",
    fonts: [
      { src: `${base}/fonts/InstrumentSans-Regular.ttf`, fontWeight: 400 },
      { src: `${base}/fonts/InstrumentSans-SemiBold.ttf`, fontWeight: 600 },
    ],
  });
  Font.register({ family: "Bricolage", src: `${base}/fonts/Bricolage-Bold.ttf`, fontWeight: 700 });
  Font.registerHyphenationCallback((w) => [w]);
  fontsReady = true;
}

const INK = "#10251f";
const MUTED = "#66736d";
const BODY = "#26332e";
const LINE = "#e2e9e5";

const s = StyleSheet.create({
  page: { fontFamily: "Instrument", fontSize: 9.5, color: BODY, flexDirection: "row" },
  stub: {
    width: 50,
    backgroundColor: "#f4f7f5",
    alignItems: "center",
    paddingTop: 30,
    borderRight: "1pt dashed #c3cfc9",
  },
  main: { flex: 1, paddingHorizontal: 36, paddingVertical: 34, flexDirection: "column" },
  label: { fontSize: 7.5, fontWeight: 600, color: MUTED, marginBottom: 3 },
  row: { flexDirection: "row" },
  th: { fontWeight: 600, fontSize: 8.5, paddingVertical: 6 },
  td: { paddingVertical: 5.5 },
});

function PartyPdf({ title, p, showTax }: { title: string; p: Party; showTax: boolean }) {
  return (
    <View style={{ flex: 1, paddingRight: 14 }}>
      <Text style={s.label}>{title}</Text>
      {p.name ? <Text style={{ fontSize: 11, fontWeight: 600, color: INK, marginBottom: 2 }}>{p.name}</Text> : null}
      {p.address ? <Text>{p.address}</Text> : null}
      {p.phone || p.email ? (
        <Text style={{ marginTop: 1 }}>{[p.phone, p.email].filter(Boolean).join("   ")}</Text>
      ) : null}
      {showTax && (p.ntn || p.strn) ? (
        <Text style={{ marginTop: 3, fontSize: 8.5, color: "#4a5852" }}>
          {[p.ntn && `NTN ${p.ntn}`, p.strn && `STRN ${p.strn}`].filter(Boolean).join("   ")}
        </Text>
      ) : null}
    </View>
  );
}

export function InvoicePDF({ doc }: { doc: InvoiceDoc }) {
  const t = computeTotals(doc);
  const meta = docMeta(doc.type);
  const tpl = doc.template;
  const accent = doc.accent;
  const isTax = doc.type === "tax-invoice";
  const isReceipt = doc.type === "receipt";
  const isQuote = doc.type === "quotation";
  const lineColor = tpl === "minimal" ? INK : accent;
  const pay = paymentLines(doc.payment);
  const items = doc.items.filter((i) => i.description || i.rate);
  const showPaid = isReceipt || doc.status === "paid";

  const title = (
    <View style={{ alignItems: tpl === "classic" ? "flex-end" : "flex-start" }}>
      <Text
        style={{
          fontFamily: "Bricolage",
          fontSize: tpl === "minimal" ? 22 : 28,
          color: tpl === "minimal" ? INK : accent,
        }}
      >
        {meta.title}
      </Text>
      <Text style={{ marginTop: 4, color: "#4a5852" }}>
        No. <Text style={{ fontWeight: 600, color: INK }}>{doc.number}</Text>
      </Text>
    </View>
  );
  const brand = doc.logo ? (
    <Image src={doc.logo} style={{ maxHeight: 48, maxWidth: 120, objectFit: "contain" }} />
  ) : doc.from.name ? (
    <Text style={{ fontFamily: "Bricolage", fontSize: 15, color: INK }}>{doc.from.name}</Text>
  ) : (
    <View />
  );

  return (
    <Document title={`${meta.title} ${doc.number}`} author={doc.from.name || "Mohr"} creator="Mohr" producer="Mohr">
      <Page size="A4" style={s.page}>
        {tpl === "classic" && (
          <View fixed style={{ position: "absolute", top: 0, left: 0, right: 0, height: 7, backgroundColor: accent }} />
        )}
        {tpl === "billbook" && (
          <View style={s.stub}>
            <Text style={{ fontSize: 7, color: "#87938d", fontWeight: 600 }}>No.</Text>
            <Text
              style={{
                fontFamily: "Bricolage",
                color: "#c8203a",
                fontSize: 16,
                marginTop: 60,
                width: 160,
                textAlign: "center",
                transform: "rotate(-90deg)",
              }}
            >
              {doc.number}
            </Text>
          </View>
        )}

        <View style={[s.main, tpl === "minimal" ? { paddingHorizontal: 50, paddingVertical: 48 } : {}]}>
          <View style={[s.row, { justifyContent: "space-between", alignItems: "flex-start" }]}>
            {tpl === "classic" ? (
              <>
                {brand}
                {title}
              </>
            ) : (
              <>
                {title}
                {brand}
              </>
            )}
          </View>

          <View style={[s.row, { marginTop: 26 }]}>
            <PartyPdf title="From" p={doc.from} showTax={isTax || !!doc.from.ntn} />
            <PartyPdf
              title={isReceipt ? "Received from" : isQuote ? "Prepared for" : "Bill to"}
              p={doc.to}
              showTax={isTax || !!doc.to.ntn}
            />
            <View style={{ width: 105, alignItems: "flex-end" }}>
              <Text style={s.label}>{isReceipt ? "Date received" : "Issue date"}</Text>
              <Text style={{ marginBottom: 6 }}>{formatDate(doc.issueDate)}</Text>
              {!isReceipt && doc.dueDate ? (
                <>
                  <Text style={s.label}>{isQuote ? "Valid until" : "Due date"}</Text>
                  <Text style={{ marginBottom: 6 }}>{formatDate(doc.dueDate)}</Text>
                </>
              ) : null}
              <Text style={s.label}>Currency</Text>
              <Text>{doc.currency}</Text>
            </View>
          </View>

          {/* Items */}
          <View style={{ marginTop: 22 }}>
            <View
              style={[
                s.row,
                tpl === "classic"
                  ? { backgroundColor: accent }
                  : { borderBottomWidth: 1.5, borderBottomColor: lineColor },
              ]}
            >
              {[
                ["#", 22, "left"],
                ["Description", 0, "left"],
                ["Qty", 40, "right"],
                ["Rate", 70, "right"],
                [isTax ? "Value excl. tax" : "Amount", 84, "right"],
              ].map(([h, w, a], i) => (
                <Text
                  key={i}
                  style={[
                    s.th,
                    w ? { width: w as number } : { flex: 1 },
                    { textAlign: a as "left" | "right", color: tpl === "classic" ? "#fff" : INK },
                    i === 0 ? { paddingLeft: 5 } : {},
                    i === 4 ? { paddingRight: 5 } : {},
                  ]}
                >
                  {h}
                </Text>
              ))}
            </View>
            {items.map((it, i) => (
              <View key={it.id} wrap={false} style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: LINE }]}>
                <Text style={[s.td, { width: 22, paddingLeft: 5, color: "#87938d" }]}>{i + 1}</Text>
                <Text style={[s.td, { flex: 1, paddingRight: 8 }]}>{it.description}</Text>
                <Text style={[s.td, { width: 40, textAlign: "right" }]}>{formatNumber(it.qty)}</Text>
                <Text style={[s.td, { width: 70, textAlign: "right" }]}>{formatNumber(it.rate)}</Text>
                <Text style={[s.td, { width: 84, textAlign: "right", paddingRight: 5, fontWeight: 600 }]}>
                  {formatNumber(lineAmount(it))}
                </Text>
              </View>
            ))}
          </View>

          {/* Totals */}
          <View wrap={false} style={[s.row, { marginTop: 14, justifyContent: "space-between", position: "relative" }]}>
            <View style={{ width: 230, paddingTop: 4 }}>
              <Text style={s.label}>Amount in words</Text>
              <Text style={{}}>{amountInWords(t.total, doc.currency)}</Text>
            </View>
            <View style={{ width: 210 }}>
              <TotRow
                label={isTax ? "Value excluding tax" : "Subtotal"}
                value={formatMoney(t.subtotal, doc.currency)}
              />
              {t.discount > 0 ? (
                <TotRow
                  label={`Discount${doc.discountType === "percent" ? ` (${doc.discountValue}%)` : ""}`}
                  value={`- ${formatMoney(t.discount, doc.currency)}`}
                />
              ) : null}
              {t.tax > 0 || isTax ? (
                <TotRow label={`${doc.taxLabel || "Tax"} (${doc.taxRate}%)`} value={formatMoney(t.tax, doc.currency)} />
              ) : null}
              {t.shipping > 0 ? <TotRow label="Delivery" value={formatMoney(t.shipping, doc.currency)} /> : null}
              <View
                style={[
                  s.row,
                  {
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderTopWidth: 1.5,
                    borderTopColor: lineColor,
                    marginTop: 4,
                    paddingTop: 7,
                  },
                ]}
              >
                <Text style={{ fontWeight: 600, color: INK }}>
                  {isTax ? "Value including tax" : isReceipt ? "Amount received" : "Total"}
                </Text>
                <Text style={{ fontFamily: "Bricolage", fontSize: 15, color: accent }}>
                  {formatMoney(t.total, doc.currency)}
                </Text>
              </View>
              {!isReceipt && !isQuote && t.paid > 0 ? (
                <>
                  <TotRow label="Paid" value={`- ${formatMoney(t.paid, doc.currency)}`} />
                  <TotRow label="Balance due" value={formatMoney(t.balance, doc.currency)} bold />
                </>
              ) : null}
            </View>
            {showPaid ? (
              <Svg width={160} height={90} style={{ position: "absolute", top: 22, left: 2 }}>
                <G transform="rotate(-14 80 45)" opacity={0.85}>
                  <Polygon
                    points="28,20 132,20 142,30 142,62 132,72 28,72 18,62 18,30"
                    stroke="#0b6b4d"
                    strokeWidth={3}
                    fill="none"
                  />
                  <Polygon
                    points="32,25 128,25 137,34 137,58 128,67 32,67 23,58 23,34"
                    stroke="#0b6b4d"
                    strokeWidth={0.9}
                    fill="none"
                  />
                  <Text
                    x={80}
                    y={56}
                    textAnchor="middle"
                    fill="#0b6b4d"
                    style={{ fontFamily: "Bricolage", fontSize: 26, letterSpacing: 3 }}
                  >
                    PAID
                  </Text>
                </G>
              </Svg>
            ) : null}
          </View>

          <View style={{ flexGrow: 1 }} />

          {/* Footer */}
          <View
            wrap={false}
            style={[s.row, { marginTop: 26, justifyContent: "space-between", alignItems: "flex-end" }]}
          >
            <View style={{ width: 280 }}>
              {pay.length > 0 && !isReceipt ? (
                <View style={{ marginBottom: 10 }}>
                  <Text style={s.label}>How to pay</Text>
                  {pay.map(([k, v]) => (
                    <View key={k} style={[s.row, { marginBottom: 1.5 }]}>
                      <Text style={{ width: 95, color: MUTED }}>{k}</Text>
                      <Text style={{ flex: 1, fontWeight: 600 }}>{v}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
              {doc.notes ? (
                <View style={{ marginBottom: 8 }}>
                  <Text style={s.label}>Notes</Text>
                  <Text style={{}}>{doc.notes}</Text>
                </View>
              ) : null}
              {doc.terms ? (
                <View>
                  <Text style={s.label}>Terms</Text>
                  <Text style={{}}>{doc.terms}</Text>
                </View>
              ) : null}
            </View>
            <View style={{ alignItems: "center", width: 150 }}>
              {doc.signature ? (
                <Image
                  src={doc.signature}
                  style={{ maxHeight: 44, maxWidth: 130, objectFit: "contain", marginBottom: 3 }}
                />
              ) : null}
              <View style={{ borderTopWidth: 0.75, borderTopColor: "#98a49e", width: 150, paddingTop: 4 }}>
                <Text style={{ textAlign: "center", fontSize: 7.5, color: MUTED }}>
                  {isTax ? "Authorised signature" : "Signature"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function TotRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={[s.row, { justifyContent: "space-between", paddingVertical: 3 }]}>
      <Text style={bold ? { fontWeight: 600, color: INK } : {}}>{label}</Text>
      <Text style={bold ? { fontWeight: 600, color: INK } : {}}>{value}</Text>
    </View>
  );
}
