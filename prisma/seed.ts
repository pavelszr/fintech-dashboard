/**
 * Deterministic synthetic seed for FinDash.
 *
 * No Faker / external data deps — a small seeded PRNG (mulberry32) drives every
 * random choice so the dataset is byte-for-byte reproducible across machines.
 *
 * Produces:
 *   - ~400 customers (onboarded across ~18 months)
 *   - 1-3 accounts each (multiple currencies incl. HNL)
 *   - thousands of transactions spread over ~18 months
 *   - a portfolio of loans
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Seeded PRNG (mulberry32) — deterministic across runs/machines.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20240624);

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function pickWeighted<T>(entries: readonly (readonly [T, number])[]): T {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [value, weight] of entries) {
    r -= weight;
    if (r <= 0) return value;
  }
  return entries[entries.length - 1][0];
}

function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number, decimals = 2): number {
  const v = rand() * (max - min) + min;
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------
const FIRST_NAMES = [
  "James", "Maria", "Carlos", "Sofia", "Liam", "Emma", "Noah", "Olivia",
  "Diego", "Valentina", "Lucas", "Mia", "Mateo", "Camila", "Ethan", "Isabella",
  "Daniel", "Lucia", "Henry", "Ava", "Sebastian", "Elena", "Gabriel", "Renata",
  "Andres", "Paula", "Nicolas", "Daniela", "Samuel", "Victoria", "Pavel", "Ana",
  "Tomas", "Carolina", "Felipe", "Natalia", "Ryan", "Chloe", "Adrian", "Sara",
];

const LAST_NAMES = [
  "Garcia", "Smith", "Rodriguez", "Martinez", "Johnson", "Lopez", "Gonzalez",
  "Williams", "Hernandez", "Brown", "Perez", "Davis", "Sanchez", "Miller",
  "Ramirez", "Wilson", "Torres", "Moore", "Flores", "Taylor", "Salazar",
  "Anderson", "Reyes", "Thomas", "Cruz", "Jackson", "Morales", "White",
  "Ortiz", "Harris", "Gutierrez", "Martin", "Castro", "Mendoza", "Vargas",
];

const COUNTRIES: readonly (readonly [string, string[], string])[] = [
  // [country, cities, default currency]
  ["United States", ["New York", "Austin", "Miami", "Seattle", "Chicago", "Denver"], "USD"],
  ["Honduras", ["Tegucigalpa", "San Pedro Sula", "La Ceiba", "Roatan"], "HNL"],
  ["Mexico", ["Mexico City", "Guadalajara", "Monterrey", "Cancun"], "MXN"],
  ["Spain", ["Madrid", "Barcelona", "Valencia", "Seville"], "EUR"],
  ["United Kingdom", ["London", "Manchester", "Bristol", "Leeds"], "GBP"],
];

const SEGMENTS = ["RETAIL", "PREMIUM", "BUSINESS"] as const;
const ACCOUNT_TYPES = ["CHECKING", "SAVINGS", "CREDIT", "INVESTMENT"] as const;

const CATEGORIES: readonly (readonly [string, number])[] = [
  ["GROCERIES", 18],
  ["DINING", 14],
  ["TRAVEL", 6],
  ["UTILITIES", 9],
  ["SALARY", 7],
  ["TRANSFER", 12],
  ["ENTERTAINMENT", 9],
  ["HEALTHCARE", 6],
  ["SHOPPING", 15],
  ["FEES", 4],
];

const CHANNELS: readonly (readonly [string, number])[] = [
  ["CARD", 45],
  ["MOBILE", 22],
  ["ACH", 16],
  ["ATM", 10],
  ["WIRE", 7],
];

const MERCHANTS: Record<string, string[]> = {
  GROCERIES: ["Whole Foods", "La Colonia", "Trader Joe's", "Walmart", "Soriana"],
  DINING: ["Starbucks", "Chipotle", "Power Chicken", "Espresso Americano", "Local Bistro"],
  TRAVEL: ["United Airlines", "Avianca", "Airbnb", "Uber", "Hertz"],
  UTILITIES: ["ENEE", "Tigo", "Claro", "Comcast", "City Water"],
  SALARY: ["Acme Corp Payroll", "Globex Payroll", "Initech Payroll", "Freelance Deposit"],
  TRANSFER: ["P2P Transfer", "Zelle", "Wire In", "Internal Transfer"],
  ENTERTAINMENT: ["Netflix", "Spotify", "Cinepolis", "Steam", "HBO Max"],
  HEALTHCARE: ["CVS Pharmacy", "Hospital Viera", "Farmacia Kielsa", "Dental Care"],
  SHOPPING: ["Amazon", "Apple Store", "Zara", "Best Buy", "Nike"],
  FEES: ["Monthly Maintenance Fee", "ATM Fee", "Overdraft Fee", "Wire Fee"],
};

// FX rates to USD (approximate, fixed for determinism)
const FX_TO_USD: Record<string, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  MXN: 0.058,
  HNL: 0.04,
};

const LOAN_TYPES = ["MORTGAGE", "AUTO", "PERSONAL", "STUDENT", "BUSINESS"] as const;

// ---------------------------------------------------------------------------
// Time window: last ~18 months ending "today" (fixed anchor for determinism).
// ---------------------------------------------------------------------------
const ANCHOR = new Date("2025-06-30T00:00:00.000Z");
const WINDOW_MONTHS = 18;
const WINDOW_START = new Date(ANCHOR);
WINDOW_START.setMonth(WINDOW_START.getMonth() - WINDOW_MONTHS);

function randomDateBetween(start: Date, end: Date): Date {
  const t = start.getTime() + rand() * (end.getTime() - start.getTime());
  return new Date(t);
}

// ---------------------------------------------------------------------------
// Seeding
// ---------------------------------------------------------------------------
const NUM_CUSTOMERS = 400;

async function main() {
  console.log("Clearing existing data...");
  // order matters for FK integrity
  await prisma.transaction.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.account.deleteMany();
  await prisma.customer.deleteMany();

  console.log(`Generating ${NUM_CUSTOMERS} customers...`);

  type AccountSeed = {
    id: string;
    type: string;
    currency: string;
    balance: number;
    openedAt: Date;
    status: string;
  };

  const customersData: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    country: string;
    city: string;
    segment: string;
    status: string;
    riskScore: number;
    createdAt: Date;
  }[] = [];

  const accountsData: (AccountSeed & { customerId: string })[] = [];
  const loansData: {
    id: string;
    customerId: string;
    type: string;
    principal: number;
    balance: number;
    interestRate: number;
    termMonths: number;
    status: string;
    originatedAt: Date;
    monthlyPayment: number;
  }[] = [];

  // We build transaction rows in memory, then chunk-insert.
  const transactionsData: {
    id: string;
    accountId: string;
    customerId: string;
    amount: number;
    amountUsd: number;
    currency: string;
    category: string;
    channel: string;
    status: string;
    merchant: string;
    description: string;
    createdAt: Date;
  }[] = [];

  const usedEmails = new Set<string>();
  let txCounter = 0;

  for (let i = 0; i < NUM_CUSTOMERS; i++) {
    const [country, cities, baseCurrency] = pick(COUNTRIES);
    const city = pick(cities);
    const firstName = pick(FIRST_NAMES);
    const lastName = pick(LAST_NAMES);

    let email = `${firstName}.${lastName}${i}@example.com`.toLowerCase();
    while (usedEmails.has(email)) email = `${firstName}.${lastName}${i}-${randInt(1, 999)}@example.com`.toLowerCase();
    usedEmails.add(email);

    const segment = pickWeighted([
      ["RETAIL", 60],
      ["PREMIUM", 28],
      ["BUSINESS", 12],
    ] as const);

    const createdAt = randomDateBetween(WINDOW_START, ANCHOR);

    // status: most active, some churned/dormant
    const status = pickWeighted([
      ["ACTIVE", 78],
      ["DORMANT", 14],
      ["CHURNED", 8],
    ] as const);

    const riskScore = randInt(320, 840);

    const customerId = `cust_${String(i + 1).padStart(4, "0")}`;
    customersData.push({
      id: customerId,
      firstName,
      lastName,
      email,
      country,
      city,
      segment,
      status,
      riskScore,
      createdAt,
    });

    // --- Accounts (1-3) ---
    const numAccounts = segment === "BUSINESS" ? randInt(2, 3) : randInt(1, 3);
    const customerAccounts: AccountSeed[] = [];
    for (let a = 0; a < numAccounts; a++) {
      const type = a === 0 ? "CHECKING" : pick(ACCOUNT_TYPES);
      // Most accounts in the customer's local currency; occasionally USD
      const currency = rand() < 0.78 ? baseCurrency : "USD";
      const balanceRange =
        type === "INVESTMENT" ? [2000, 120000] :
        type === "SAVINGS" ? [500, 60000] :
        type === "CREDIT" ? [-8000, 0] :
        [50, 25000];
      const balance = randFloat(balanceRange[0], balanceRange[1]);
      const openedAt = randomDateBetween(createdAt, ANCHOR);
      const acctStatus = pickWeighted([
        ["OPEN", 90],
        ["FROZEN", 4],
        ["CLOSED", 6],
      ] as const);
      const acct: AccountSeed = {
        id: `acct_${customerId}_${a}`,
        type,
        currency,
        balance,
        openedAt,
        status: acctStatus,
      };
      customerAccounts.push(acct);
      accountsData.push({ ...acct, customerId });
    }

    // --- Transactions ---
    // Active customers transact more; volume scales with tenure.
    const tenureMonths = Math.max(
      1,
      (ANCHOR.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 30)
    );
    const perMonth =
      status === "CHURNED" ? randInt(0, 2) :
      status === "DORMANT" ? randInt(1, 3) :
      segment === "BUSINESS" ? randInt(8, 16) :
      segment === "PREMIUM" ? randInt(5, 11) :
      randInt(3, 8);

    const txCount = Math.round(perMonth * tenureMonths);

    for (let t = 0; t < txCount; t++) {
      const acct = pick(customerAccounts);
      const category = pickWeighted(CATEGORIES);
      const channel = pickWeighted(CHANNELS);
      const merchant = pick(MERCHANTS[category]);

      // amount sign + magnitude by category
      const isInflow = category === "SALARY" || (category === "TRANSFER" && rand() < 0.5);
      let magnitude: number;
      switch (category) {
        case "SALARY": magnitude = randFloat(1200, 6500); break;
        case "TRAVEL": magnitude = randFloat(120, 2200); break;
        case "SHOPPING": magnitude = randFloat(15, 900); break;
        case "TRANSFER": magnitude = randFloat(50, 3000); break;
        case "HEALTHCARE": magnitude = randFloat(20, 800); break;
        case "UTILITIES": magnitude = randFloat(25, 380); break;
        case "ENTERTAINMENT": magnitude = randFloat(8, 120); break;
        case "DINING": magnitude = randFloat(6, 140); break;
        case "GROCERIES": magnitude = randFloat(12, 320); break;
        case "FEES": magnitude = randFloat(2, 45); break;
        default: magnitude = randFloat(10, 500);
      }

      // express in account currency, then normalize to USD
      const fx = FX_TO_USD[acct.currency] ?? 1;
      // magnitude generated as USD-ish; convert into account currency
      const amountLocal = round2((isInflow ? 1 : -1) * (magnitude / fx));
      const amountUsd = round2((isInflow ? 1 : -1) * magnitude);

      const createdAtTx = randomDateBetween(
        acct.openedAt > WINDOW_START ? acct.openedAt : WINDOW_START,
        ANCHOR
      );

      const txStatus = pickWeighted([
        ["COMPLETED", 93],
        ["PENDING", 5],
        ["FAILED", 2],
      ] as const);

      transactionsData.push({
        id: `txn_${String(txCounter++).padStart(7, "0")}`,
        accountId: acct.id,
        customerId,
        amount: amountLocal,
        amountUsd,
        currency: acct.currency,
        category,
        channel,
        status: txStatus,
        merchant,
        description: `${category[0]}${category.slice(1).toLowerCase()} at ${merchant}`,
        createdAt: createdAtTx,
      });
    }

    // --- Loans (~40% of customers have at least one) ---
    if (rand() < 0.4) {
      const numLoans = rand() < 0.2 ? 2 : 1;
      for (let l = 0; l < numLoans; l++) {
        const type = pick(LOAN_TYPES);
        const principal =
          type === "MORTGAGE" ? randFloat(80000, 450000) :
          type === "AUTO" ? randFloat(8000, 60000) :
          type === "BUSINESS" ? randFloat(20000, 250000) :
          type === "STUDENT" ? randFloat(5000, 90000) :
          randFloat(2000, 40000);
        const interestRate = randFloat(3.2, 16.5, 2);
        const termMonths = type === "MORTGAGE" ? pick([180, 240, 360]) : pick([12, 24, 36, 48, 60, 72]);
        const originatedAt = randomDateBetween(WINDOW_START, ANCHOR);
        const loanStatus = pickWeighted([
          ["ACTIVE", 74],
          ["PAID_OFF", 14],
          ["DELINQUENT", 9],
          ["DEFAULTED", 3],
        ] as const);
        // remaining balance: paid-off = 0, else a fraction of principal
        const balance =
          loanStatus === "PAID_OFF" ? 0 : round2(principal * randFloat(0.25, 0.98, 4));
        const monthlyRate = interestRate / 100 / 12;
        const monthlyPayment = round2(
          monthlyRate === 0
            ? principal / termMonths
            : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths))
        );

        loansData.push({
          id: `loan_${customerId}_${l}`,
          customerId,
          type,
          principal,
          balance,
          interestRate,
          termMonths,
          status: loanStatus,
          originatedAt,
          monthlyPayment,
        });
      }
    }
  }

  console.log(`Inserting ${customersData.length} customers...`);
  await prisma.customer.createMany({ data: customersData });

  console.log(`Inserting ${accountsData.length} accounts...`);
  await prisma.account.createMany({ data: accountsData });

  console.log(`Inserting ${loansData.length} loans...`);
  await prisma.loan.createMany({ data: loansData });

  console.log(`Inserting ${transactionsData.length} transactions (chunked)...`);
  const CHUNK = 1000;
  for (let i = 0; i < transactionsData.length; i += CHUNK) {
    await prisma.transaction.createMany({ data: transactionsData.slice(i, i + CHUNK) });
  }

  console.log("\nSeed complete:");
  console.log(`  customers:    ${customersData.length}`);
  console.log(`  accounts:     ${accountsData.length}`);
  console.log(`  loans:        ${loansData.length}`);
  console.log(`  transactions: ${transactionsData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
