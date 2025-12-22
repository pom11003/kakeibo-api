export type Record = {
    id: string;  // APIでは string、UIやDB側で Date に変換
    type: 'income' | 'expense';
    amount: number;
    category: string;
    date: string;        // YYYY-MM-DD
    memo?: string;
};
