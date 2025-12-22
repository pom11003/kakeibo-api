export type Record = {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    category: string;
    date: string;        // YYYY-MM-DD
    memo?: string;
};
