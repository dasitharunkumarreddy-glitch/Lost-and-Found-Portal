import { createElement } from 'react';
import { Backpack, BookOpen, BriefcaseBusiness, Camera, CircleHelp, KeyRound, Smartphone, Wallet } from 'lucide-react';

const categoryIcons = {
  electronics: Smartphone,
  phone: Smartphone,
  laptop: BriefcaseBusiness,
  bag: Backpack,
  backpack: Backpack,
  books: BookOpen,
  book: BookOpen,
  keys: KeyRound,
  wallet: Wallet,
  camera: Camera,
};

export default function getCategoryIcon(category = '', size = 21, strokeWidth = 1.8) {
  const normalized = category.toLowerCase();
  const match = Object.keys(categoryIcons).find((key) => normalized.includes(key));
  return createElement(match ? categoryIcons[match] : CircleHelp, { size, strokeWidth });
}
