import { Record } from '../types/record';

// あとで filter / map 使えるようにlet
export let records: Record[] = [
    {
        id: '1',
        type: 'expense',
        amount: 1200,
        category: '食費',
        memo: 'ランチ',
        date: '2025-12-01',
    },
    {
        id: '2',
        type: 'income',
        amount: 300000,
        category: '給料',
        memo: '',
        date: '2025-12-01',
    },
    {
        id: '3',
        type: 'expense',
        amount: 800,
        category: '交通費',
        memo: '電車',
        date: '2025-12-02',
    },
];
