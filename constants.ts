
import { Item, ItemCategory, ItemStatus } from './types';

export const ITEM_CATEGORIES: ItemCategory[] = [
  ItemCategory.Key,
  ItemCategory.Wallet,
  ItemCategory.Electronics,
  ItemCategory.Clothing,
  ItemCategory.Document,
  ItemCategory.Other,
];

export const INITIAL_ITEMS: Item[] = [
  {
    id: '1',
    name: 'Dompet Kulit Coklat',
    status: ItemStatus.Lost,
    category: ItemCategory.Wallet,
    description: 'Dompet kulit merk Eiger, berisi KTP, SIM, dan beberapa kartu ATM. Terakhir terlihat di dekat gedung rektorat.',
    location: 'Gedung Rektorat UNSRI',
    date: '2024-07-20',
    photo: 'https://picsum.photos/seed/wallet/400/300',
    reporterPhone: '081234567890',
    reporterName: 'Budi Santoso',
    isResolved: false,
  },
  {
    id: '2',
    name: 'Kunci Motor Honda',
    status: ItemStatus.Found,
    category: ItemCategory.Key,
    description: 'Satu buah kunci motor Honda dengan gantungan kunci menara Eiffel. Ditemukan di parkiran Fakultas Teknik.',
    location: 'Parkiran FT UNSRI',
    date: '2024-07-21',
    photo: 'https://picsum.photos/seed/key/400/300',
    reporterPhone: '082198765432',
    reporterName: 'Citra Lestari',
    isResolved: false,
  },
  {
    id: '3',
    name: 'Laptop HP Pavilion',
    status: ItemStatus.Lost,
    category: ItemCategory.Electronics,
    description: 'Laptop HP Pavilion 14 inch warna silver, ada stiker UNSRI di bagian depan. Tertinggal di perpustakaan pusat.',
    location: 'Perpustakaan Pusat',
    date: '2024-07-19',
    photo: 'https://picsum.photos/seed/laptop/400/300',
    reporterPhone: '085211223344',
    reporterName: 'Andi Wijaya',
    isResolved: true,
  },
];