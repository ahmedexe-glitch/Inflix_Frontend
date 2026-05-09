"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MdClose, MdShoppingBag } from "react-icons/md";
import { useCart } from "@/context/CartContext";
import Image from "next/image";

export default function CartNotification() {
  const { showNotification, setShowNotification, lastAddedItem, cartItems } =
    useCart();

  return (
    <AnimatePresence>
      {showNotification && lastAddedItem && (
        <motion.div
          initial={{ opacity: 0, y: 20, x: 20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 20, x: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-6 right-6 z-50 max-w-sm"
        >
          <div className="bg-white rounded-lg shadow-2xl border border-neutral-200 overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-blue-600 to-blue-700 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MdShoppingBag className="text-xl" />
                <span className="font-semibold">Added to Cart!</span>
              </div>
              <button
                onClick={() => setShowNotification(false)}
                className="hover:bg-blue-600 p-1 rounded cursor-pointer transition"
              >
                <MdClose size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="flex gap-3 mb-4">
                {/* Product Image */}
                <div className="shrink-0 bg-gray-100 rounded-lg p-2">
                  <Image
                    src={lastAddedItem.image}
                    alt={lastAddedItem.title}
                    width={60}
                    height={60}
                    className="w-16 h-16 object-contain"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-neutral-900 truncate">
                    {lastAddedItem.title}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    € {Number(lastAddedItem.price).toFixed(2)}
                  </p>
                  <p className="text-xs text-blue-600 font-medium mt-1">
                    {cartItems.length} item{cartItems.length !== 1 ? "s" : ""}{" "}
                    in cart
                  </p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-2">
                {/* <Link href="/cart" className="flex-1">
                  <button className="w-full bg-blue-600 cursor-pointer hover:bg-blue-700 text-white py-2.5 rounded-md font-medium text-sm transition-colors duration-200 flex items-center justify-center gap-2">
                    <MdShoppingBag size={16} />
                    View Cart
                  </button>
                </Link> */}
                {/* <Link href="/checkout" className="flex-1">
                  <button className="w-full border border-blue-600 cursor-pointer text-blue-600 hover:bg-blue-50 py-2.5 rounded-md font-medium text-sm transition-colors duration-200 flex items-center justify-center gap-2">
                    <MdArrowForward size={16} />
                    Checkout
                  </button>
                </Link> */}
                <button
                  onClick={() => setShowNotification(false)}
                  className="w-full border border-blue-600 cursor-pointer text-blue-600 hover:bg-blue-50 py-2.5 rounded-md font-medium text-sm transition-colors duration-200"
                >
                  Continue shopping
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <motion.div
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
              className="h-1 bg-blue-600"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
