import React, { useEffect } from "react";
import { createContext, useState } from "react";
// import axios from "axios"; // Commenting out the duplicate import
import axios from "axios";
// import { data } from "react-router-dom"; // Removed unused import

export const CartContext = createContext();

export default function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = window.localStorage.getItem("cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [products, setProducts] = useState([]); // Store product data from API
  const [isLoading, setIsLoading] = useState(false);
  const [modalState, setModalState] = useState({ isOpen: false, item: null });

  useEffect(() => {
    setIsLoading(true);
    axios
      .get("https://dummyjson.com/products?limit=100")
      .then((response) => {
        // Normalize DummyJSON products to the shape the app expects
        const items = (response.data?.products || []).map((p) => ({
          id: p.id,
          title: p.title,
          price: p.price,
          description: p.description,
          category: { name: p.category },
          stock: p.stock,
          rating: p.rating,
          images:
            Array.isArray(p.images) && p.images.length > 0
              ? p.images
              : [p.thumbnail],
        }));
        setProducts(items);
        setIsLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setIsLoading(false);
      });
  }, []);

  // Add to cart logic unified here
  const addToCart = (item) => {
    setCartItems((prev) => {
      const found = prev.find((cartItem) => cartItem.id === item.id);
      if (found) {
        // Increase quantity if already in cart
        return prev.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: (cartItem.quantity || 1) + 1 }
            : cartItem
        );
      } else {
        // Add new item with quantity 1
        return [...prev, { ...item, quantity: 1 }];
      }
    });
    setModalState({ isOpen: true, item });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem("cart", JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  const clearCart = () => setCartItems([]);

  const closeModal = () => setModalState({ isOpen: false, item: null });
  const totalPrice = cartItems.reduce(
    (total, item) => total + (item.price || 0) * (item.quantity || 1),
    0
  );
  const totalItems = cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );
  return (
    <CartContext.Provider
      value={{
        cartItems,
        setCartItems,
        clearCart,
        products, // Expose products to consumers
        addToCart,
        isLoading,
        setIsLoading, // Expose setIsLoading for loader control
        modalState,
        closeModal,
        totalPrice,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
