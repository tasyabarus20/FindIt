
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Item } from '../types';
import { INITIAL_ITEMS } from '../constants';

interface ItemContextType {
  items: Item[];
  addItem: (item: Item) => void;
  toggleItemResolved: (itemId: string) => void;
}

const ItemContext = createContext<ItemContextType | undefined>(undefined);

export const ItemProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);

  const addItem = (item: Item) => {
    setItems(prevItems => [{ ...item, isResolved: false }, ...prevItems]);
  };

  const toggleItemResolved = (itemId: string) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId ? { ...item, isResolved: !item.isResolved } : item
      )
    );
  };

  return (
    <ItemContext.Provider value={{ items, addItem, toggleItemResolved }}>
      {children}
    </ItemContext.Provider>
  );
};

export const useItems = (): ItemContextType => {
  const context = useContext(ItemContext);
  if (!context) {
    throw new Error('useItems must be used within an ItemProvider');
  }
  return context;
};