# Data model (ERD)

There is no server database. All data lives in the browser's `localStorage` as JSON. The model is still designed like a database so a cloud version can be added later without changing the shape.

```mermaid
erDiagram
  BUSINESS_PROFILE ||--o{ DOCUMENT : "pre-fills"
  CLIENT ||--o{ DOCUMENT : "billed on"
  DOCUMENT ||--|{ LINE_ITEM : contains
  DOCUMENT ||--|| PAYMENT_INFO : shows
  DOCUMENT }o--|| COUNTER : "numbered by"

  BUSINESS_PROFILE {
    Party from
    PaymentInfo payment
    string logo "PNG data URL"
    string signature "PNG data URL"
    string currency
    string template
    string accent
    string terms
  }
  CLIENT {
    string name PK "case-insensitive"
    string email
    string phone
    string address
    string ntn
    string strn
  }
  DOCUMENT {
    string id PK "UUID"
    string type "invoice | tax-invoice | quotation | receipt"
    string number "INV-0001"
    date issueDate
    date dueDate
    string currency
    Party from
    Party to
    string discountType "percent | flat"
    number discountValue
    string taxLabel
    number taxRate
    number shipping
    number amountPaid
    string notes
    string terms
    string template
    string accent
    string status "draft | unpaid | paid"
    datetime createdAt
    datetime updatedAt
  }
  LINE_ITEM {
    string id PK
    string description
    number qty
    number rate
  }
  PAYMENT_INFO {
    string bankName
    string accountTitle
    string iban
    string raast
    string wallet
    string payoneer
    string wise
    string paypal
  }
  COUNTER {
    string type PK
    number last
  }
```

## Storage keys

| Key | Type | Notes |
| --- | --- | --- |
| `bb.docs.v1` | `InvoiceDoc[]` | All documents. Autosaved 700 ms after typing stops, once a client or item exists |
| `bb.profile.v1` | `BusinessProfile` | Updated on every save |
| `bb.clients.v1` | `Party[]` | Most recent first, max 50 |
| `bb.counters.v1` | `Record<DocType, number>` | Highest number used per type |

TypeScript definitions: [`lib/types.ts`](../lib/types.ts).

## Derived values (never stored)

Computed in [`lib/calc.ts`](../lib/calc.ts):

```
subtotal = Σ qty × rate
discount = min(subtotal, percent ? subtotal × v / 100 : v)
taxable  = subtotal − discount
tax      = taxable × rate / 100
total    = taxable + tax + delivery
paid     = receipt ? total : amountPaid
balance  = total − paid
```

All money is rounded to 2 decimals at each step.

## Backup format

```json
{ "app": "Mohr", "version": 1, "exportedAt": "…", "docs": [], "profile": {}, "clients": [], "counters": {} }
```

Restore merges by document `id`, so restoring twice does not duplicate.
