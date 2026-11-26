// Seed books for the Wijaya household, November 2026.
// Every figure is the household's own record; the site lets the household
// change any of it, and the seed is restored from the Reports page.

export const CATEGORIES = [
  { id: 'food', label: 'Food & groceries', color: '#c05a2e' },
  { id: 'transport', label: 'Transport', color: '#4f6b4a' },
  { id: 'housing', label: 'Housing', color: '#8a7a3d' },
  { id: 'utilities', label: 'Utilities', color: '#3f6b7a' },
  { id: 'education', label: 'Education', color: '#6b4d8a' },
  { id: 'health', label: 'Health', color: '#a83c2a' },
  { id: 'leisure', label: 'Leisure', color: '#c99a2e' },
  { id: 'savings', label: 'Savings', color: '#3f7a4e' },
];

export const MONTH = '2026-11';
export const MONTH_LABEL = 'November 2026';

export const SEED = {
  household: 'Wijaya household',
  month: MONTH,
  budgets: {
    food: 3200000,
    transport: 900000,
    housing: 2500000,
    utilities: 750000,
    education: 1200000,
    health: 600000,
    leisure: 700000,
    savings: 1500000,
  },
  goals: [
    { id: 'g-emergency', name: 'Emergency fund', target: 15000000, saved: 9200000, due: 'June 2027' },
    { id: 'g-motorbike', name: 'New motorbike', target: 18000000, saved: 6500000, due: 'December 2027' },
    { id: 'g-holiday', name: 'Family holiday to Yogyakarta', target: 8000000, saved: 3100000, due: 'June 2027' },
  ],
  transactions: [
    { id: 't01', date: '2026-11-01', kind: 'income', category: 'income', note: 'Monthly salary — Budi', amount: 9500000 },
    { id: 't02', date: '2026-11-01', kind: 'expense', category: 'housing', note: 'House rent, November', amount: 2500000 },
    { id: 't03', date: '2026-11-02', kind: 'expense', category: 'food', note: 'Weekly market — vegetables, rice, eggs', amount: 385000 },
    { id: 't04', date: '2026-11-02', kind: 'expense', category: 'transport', note: 'Petrol, motorbike', amount: 52000 },
    { id: 't05', date: '2026-11-03', kind: 'expense', category: 'utilities', note: 'Electricity token', amount: 200000 },
    { id: 't06', date: '2026-11-04', kind: 'expense', category: 'food', note: 'School lunch money — Dita & Raka', amount: 150000 },
    { id: 't07', date: '2026-11-05', kind: 'income', category: 'income', note: 'Freelance design work — Sari', amount: 2200000 },
    { id: 't08', date: '2026-11-06', kind: 'expense', category: 'education', note: 'English course fee — Dita', amount: 450000 },
    { id: 't09', date: '2026-11-07', kind: 'expense', category: 'food', note: 'Supermarket — cooking oil, milk, fruit', amount: 428000 },
    { id: 't10', date: '2026-11-08', kind: 'expense', category: 'leisure', note: 'Cinema — family Saturday', amount: 180000 },
    { id: 't11', date: '2026-11-09', kind: 'expense', category: 'transport', note: 'Bus fare & parking', amount: 64000 },
    { id: 't12', date: '2026-11-10', kind: 'expense', category: 'health', note: 'Pharmacy — vitamins & cough syrup', amount: 132000 },
    { id: 't13', date: '2026-11-11', kind: 'expense', category: 'food', note: 'Weekly market — chicken, fish, spices', amount: 412000 },
    { id: 't14', date: '2026-11-12', kind: 'expense', category: 'utilities', note: 'Water bill (PDAM)', amount: 145000 },
    { id: 't15', date: '2026-11-13', kind: 'expense', category: 'education', note: 'School books & stationery — Raka', amount: 268000 },
    { id: 't16', date: '2026-11-14', kind: 'expense', category: 'food', note: 'Eating out — warung dinner', amount: 96000 },
    { id: 't17', date: '2026-11-15', kind: 'income', category: 'income', note: 'Sold old bicycle', amount: 800000 },
    { id: 't18', date: '2026-11-15', kind: 'expense', category: 'savings', note: 'Moved to emergency fund', amount: 1000000 },
    { id: 't19', date: '2026-11-16', kind: 'expense', category: 'transport', note: 'Motorbike service & oil', amount: 185000 },
    { id: 't20', date: '2026-11-17', kind: 'expense', category: 'food', note: 'Supermarket — rice 10 kg, sugar, tea', amount: 356000 },
    { id: 't21', date: '2026-11-18', kind: 'expense', category: 'utilities', note: 'Internet & phone top-up', amount: 285000 },
    { id: 't22', date: '2026-11-19', kind: 'expense', category: 'health', note: 'Dentist check-up — Budi', amount: 250000 },
    { id: 't23', date: '2026-11-20', kind: 'expense', category: 'food', note: 'Weekly market — vegetables & tempeh', amount: 298000 },
    { id: 't24', date: '2026-11-21', kind: 'expense', category: 'leisure', note: 'Badminton court rental', amount: 75000 },
    { id: 't25', date: '2026-11-22', kind: 'expense', category: 'transport', note: 'Petrol, motorbike', amount: 52000 },
    { id: 't26', date: '2026-11-23', kind: 'expense', category: 'food', note: 'Bakery & snacks for the week', amount: 87000 },
    { id: 't27', date: '2026-11-24', kind: 'expense', category: 'education', note: 'Tutoring — maths, Raka', amount: 300000 },
    { id: 't28', date: '2026-11-25', kind: 'expense', category: 'food', note: 'Supermarket — fruit & household items', amount: 264000 },
    { id: 't29', date: '2026-11-26', kind: 'expense', category: 'utilities', note: 'Gas cylinder refill', amount: 96000 },
  ],
};
