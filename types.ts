
export enum ItemStatus {
  Lost = 'Lost',
  Found = 'Found',
}

export enum ItemCategory {
  Key = 'Key',
  Wallet = 'Wallet',
  Electronics = 'Electronics',
  Clothing = 'Clothing',
  Document = 'Document',
  Other = 'Other',
}

export interface Item {
  id: string;
  name: string;
  status: ItemStatus;
  category: ItemCategory;
  description: string;
  location: string;
  date: string;
  photo?: string;
  reporterPhone: string;
  reporterName: string;
  isResolved?: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  profilePic?: string;
  department?: string;
  faculty?: string;
  university: string;
  phone?: string;
  entryYear?: number;
}