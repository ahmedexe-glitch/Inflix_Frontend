// "use client";

// import { useCart } from "@/context/CartContext";
// import Link from "next/link";
// import Image from "next/image";
// import { motion } from "framer-motion";
// import { MdDelete, MdArrowBack, MdAdd, MdRemove } from "react-icons/md";
// import Button from "@/ui/Button";

// export default function CartPage() {
//   const {
//     cartItems,
//     removeFromCart,
//     updateCartItemQuantity,
//     getTotalPrice,
//     getTotalItems,
//   } = useCart();

//   if (cartItems.length === 0) {
//     return (
//       <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] min-h-screen">
//         <div className="max-w-6xl mx-auto">
//           <Link href="/shop" className="inline-block mb-10">
//             <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
//               <MdArrowBack size={18} />
//               Back to Shop
//             </button>
//           </Link>

//           <div className="bg-white rounded-lg p-12 text-center">
//             <div className="text-6xl mb-4">🛒</div>
//             <h2 className="text-3xl font-bold text-neutral-900 mb-3">
//               Your Cart is Empty
//             </h2>
//             <p className="text-neutral-600 mb-8">
//               Looks like you haven't added anything yet. Start shopping!
//             </p>
//             <Link href="/shop">
//               <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors">
//                 Continue Shopping
//               </button>
//             </Link>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   return (
//     <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] min-h-screen">
//       <div className="max-w-6xl mx-auto">
//         {/* Header */}
//         <div className="mb-10">
//           <Link href="/shop" className="inline-block mb-6">
//             <button className="flex items-center gap-2 cursor-pointer text-blue-600 hover:text-blue-700 font-medium">
//               <MdArrowBack size={18} />
//               Back to Shop
//             </button>
//           </Link>
//           <h1 className="text-4xl md:text-5xl font-extrabold text-neutral-900">
//             Shopping Cart
//           </h1>
//           <p className="text-neutral-600 mt-2">
//             You have {getTotalItems()} item{getTotalItems() !== 1 ? "s" : ""} in
//             your cart
//           </p>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Cart Items */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="lg:col-span-2"
//           >
//             <div className="bg-white rounded-lg shadow-md overflow-hidden">
//               <div className="divide-y divide-neutral-200">
//                 {cartItems.map((item, index) => (
//                   <motion.div
//                     key={item._id}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: index * 0.1 }}
//                     className="p-6 flex gap-4"
//                   >
//                     {/* Image */}
//                     <div className="shrink-0 bg-gray-100 rounded-lg p-3">
//                       <Image
//                         src={item.image}
//                         alt={item.title}
//                         width={120}
//                         height={120}
//                         className="w-24 h-24 object-contain"
//                       />
//                     </div>

//                     {/* Details */}
//                     <div className="flex-1">
//                       <h3 className="text-lg font-bold text-neutral-900 mb-2">
//                         {item.title}
//                       </h3>
//                       <p className="text-neutral-600 text-sm mb-3 line-clamp-2">
//                         {item.description}
//                       </p>

//                       {/* Tags */}
//                       <div className="flex flex-wrap gap-2 mb-3">
//                         {Array.isArray(item.tags) &&
//                           item.tags.slice(0, 2).map((tag, idx) => (
//                             <span
//                               key={idx}
//                               className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-700"
//                             >
//                               {tag}
//                             </span>
//                           ))}
//                       </div>

//                       {/* Price */}
//                       <p className="text-lg font-semibold text-blue-600">
//                         € {Number(item.price).toFixed(2)}
//                       </p>
//                     </div>

//                     {/* Quantity & Actions */}
//                     <div className="flex flex-col items-end justify-between">
//                       {/* Quantity Control */}
//                       <div className="flex items-center border border-neutral-300 rounded-lg">
//                         <button
//                           onClick={() =>
//                             updateCartItemQuantity(item._id, item.quantity - 1)
//                           }
//                           className="p-2 hover:bg-neutral-100 cursor-pointer transition"
//                         >
//                           <MdRemove size={16} />
//                         </button>
//                         <span className="px-4 py-2 font-medium text-sm">
//                           {item.quantity}
//                         </span>
//                         <button
//                           onClick={() =>
//                             updateCartItemQuantity(item._id, item.quantity + 1)
//                           }
//                           className="p-2 hover:bg-neutral-100 cursor-pointer transition"
//                         >
//                           <MdAdd size={16} />
//                         </button>
//                       </div>

//                       {/* Total & Delete */}
//                       <div className="text-right">
//                         <p className="text-sm text-neutral-600 mb-2">
//                           Total: € {(item.price * item.quantity).toFixed(2)}
//                         </p>
//                         <button
//                           onClick={() => removeFromCart(item._id)}
//                           className="text-red-600 hover:text-red-700 cursor-pointer hover:bg-red-50 p-2 rounded transition flex items-center gap-1 text-sm"
//                         >
//                           <MdDelete size={16} />
//                           Remove
//                         </button>
//                       </div>
//                     </div>
//                   </motion.div>
//                 ))}
//               </div>
//             </div>
//           </motion.div>

//           {/* Order Summary */}
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             className="lg:col-span-1"
//           >
//             <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
//               <h2 className="text-2xl font-bold text-neutral-900 mb-6">
//                 Order Summary
//               </h2>

//               <div className="space-y-4 mb-6">
//                 <div className="flex justify-between text-neutral-600">
//                   <span>Subtotal:</span>
//                   <span>€ {getTotalPrice().toFixed(2)}</span>
//                 </div>

//                 <div className="flex justify-between text-neutral-600">
//                   <span>Shipping:</span>
//                   <span>FREE</span>
//                 </div>

//                 <div className="flex justify-between text-neutral-600">
//                   <span>Tax:</span>
//                   <span>€ 0.00</span>
//                 </div>

//                 <div className="border-t border-neutral-200 pt-4 flex justify-between text-lg font-bold">
//                   <span>Total:</span>
//                   <span className="text-blue-600">
//                     € {getTotalPrice().toFixed(2)}
//                   </span>
//                 </div>
//               </div>

//               <Link href="/checkout" className="w-full block">
//                 <button className="w-full bg-blue-600 hover:bg-blue-700 cursor-pointer text-white py-3 rounded-lg font-semibold transition-colors duration-200 mb-3">
//                   Proceed to Checkout
//                 </button>
//               </Link>

//               <Link href="/shop" className="w-full block">
//                 <button className="w-full border border-blue-600 cursor-pointer text-blue-600 hover:bg-blue-50 py-3 rounded-lg font-semibold transition-colors duration-200">
//                   Continue Shopping
//                 </button>
//               </Link>
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </section>
//   );
// }

export default function CartPage() {
  return null;
}
