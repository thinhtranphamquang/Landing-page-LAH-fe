import React from 'react';
import { CartProvider } from '../../context/CartContext';
import { CartSidebar } from './CartSidebar';
import '../../styles/commerce-fonts.css';
import '../../styles/commerce.css';

export function CommerceLayout({ children }) {
  return <CartProvider>{children}<CartSidebar /></CartProvider>;
}
