// "use client";

// import { useState, useEffect } from "react";
// import { useCart } from "@/context/CartContext";
// import Link from "next/link";
// import Image from "next/image";
// import { motion } from "framer-motion";
// import {
//   MdArrowBack,
//   MdCheckCircle,
//   MdErrorOutline,
//   MdRefresh,
// } from "react-icons/md";
// import { useRouter } from "next/navigation";
// import { createOrder } from "./services/orderService";

// export default function CheckoutPage() {
//   const router = useRouter();
//   const { cartItems, getTotalPrice, clearCart } = useCart();
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [orderPlaced, setOrderPlaced] = useState(false);
//   const [orderError, setOrderError] = useState(null);
//   const [createdOrder, setCreatedOrder] = useState(null);
//   const [formData, setFormData] = useState({
//     email: "",
//     firstName: "",
//     lastName: "",
//     country: "",
//     address: "",
//     city: "",
//     state: "",
//     zipCode: "",
//     phone: "",
//   });

//   const [formErrors, setFormErrors] = useState({});

//   // Auto redirect after successful order
//   useEffect(() => {
//     if (orderPlaced) {
//       const redirectTimer = setTimeout(() => {
//         router.push("/");
//       }, 4000);
//       return () => clearTimeout(redirectTimer);
//     }
//   }, [orderPlaced, router]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//     // Clear error for this field if it exists
//     if (formErrors[name]) {
//       setFormErrors((prev) => ({
//         ...prev,
//         [name]: "",
//       }));
//     }
//   };

//   const validateForm = () => {
//     const errors = {};

//     if (!formData.email) errors.email = "Email is required";
//     if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
//       errors.email = "Invalid email format";

//     if (!formData.firstName.trim()) errors.firstName = "First name is required";
//     if (!formData.lastName.trim()) errors.lastName = "Last name is required";
//     if (!formData.country) errors.country = "Country is required";
//     if (!formData.address.trim()) errors.address = "Address is required";
//     if (!formData.city.trim()) errors.city = "City is required";
//     if (!formData.state.trim()) errors.state = "State is required";
//     if (!formData.zipCode.trim()) errors.zipCode = "Zip code is required";
//     if (!formData.phone.trim()) errors.phone = "Phone number is required";

//     setFormErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const handlePlaceOrder = async (e) => {
//     e.preventDefault();

//     if (!validateForm()) {
//       window.scrollTo({ top: 0, behavior: "smooth" });
//       return;
//     }

//     setIsSubmitting(true);
//     setOrderError(null);

//     try {
//       // Prepare order data
//       const orderData = {
//         email: formData.email.toLowerCase().trim(),
//         firstName: formData.firstName.trim(),
//         lastName: formData.lastName.trim(),
//         country: formData.country,
//         address: formData.address.trim(),
//         city: formData.city.trim(),
//         state: formData.state.trim(),
//         zipCode: formData.zipCode.trim(),
//         phone: formData.phone.trim(),
//         items: cartItems.map((item) => ({
//           _id: item._id || "",
//           title: item.title || "Product",
//           description: item.description || "",
//           price: item.price || "0",
//           quantity: item.quantity || 1,
//           image: item.image || "",
//         })),
//         totalPrice: getTotalPrice().toFixed(2),
//       };

//       // Validate order data
//       if (!orderData.items || orderData.items.length === 0) {
//         throw new Error("No items in order");
//       }

//       // Send order to backend with timeout
//       const orderPromise = createOrder(orderData);
//       const timeoutPromise = new Promise((_, reject) =>
//         setTimeout(
//           () => reject(new Error("Order request timeout")),
//           30000, // 30 second timeout
//         ),
//       );

//       const createdOrderData = await Promise.race([
//         orderPromise,
//         timeoutPromise,
//       ]);

//       // Order created successfully
//       setCreatedOrder(createdOrderData);
//       clearCart();
//       setOrderPlaced(true);

//       // Clear form
//       setFormData({
//         email: "",
//         firstName: "",
//         lastName: "",
//         country: "",
//         address: "",
//         city: "",
//         state: "",
//         zipCode: "",
//         phone: "",
//       });
//     } catch (error) {
//       console.error("Order placement error:", error);
//       let errorMessage =
//         error.message || "Failed to place order. Please try again.";

//       // Provide more specific error messages
//       if (errorMessage.includes("timeout")) {
//         errorMessage =
//           "Request took too long. Please check your internet and try again.";
//       } else if (errorMessage.includes("network")) {
//         errorMessage = "Network error. Please check your connection.";
//       } else if (errorMessage.includes("validation")) {
//         errorMessage = "Please check all fields and try again.";
//       }

//       setOrderError(errorMessage);
//       window.scrollTo({ top: 0, behavior: "smooth" });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (cartItems.length === 0 && !orderPlaced) {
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
//               You need to add items to your cart before checking out.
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

//   if (orderPlaced) {
//     return (
//       <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] min-h-screen flex items-center justify-center">
//         <div className="max-w-6xl mx-auto w-full">
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.5 }}
//             className="bg-white rounded-2xl shadow-2xl overflow-hidden"
//           >
//             {/* Success Header */}
//             <div className="bg-linear-to-r from-green-500 to-green-600 p-8 text-center">
//               <motion.div
//                 initial={{ scale: 0 }}
//                 animate={{ scale: 1 }}
//                 transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
//               >
//                 <MdCheckCircle size={80} className="text-white mx-auto mb-4" />
//               </motion.div>
//               <h1 className="text-4xl font-bold text-white">
//                 Order Confirmed! ✓
//               </h1>
//             </div>

//             {/* Success Content */}
//             <div className="p-8">
//               <motion.div
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: 0.3 }}
//               >
//                 <div className="text-center mb-8">
//                   <p className="text-xl text-neutral-900 font-semibold mb-2">
//                     Thank you for your purchase, {formData.firstName}!
//                   </p>
//                   <p className="text-neutral-600">
//                     Your order has been successfully placed and confirmed.
//                   </p>
//                 </div>

//                 {/* Email Notification */}
//                 <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded">
//                   <p className="text-sm text-neutral-700">
//                     <span className="font-semibold">
//                       📧 Confirmation Email:
//                     </span>
//                     <br />A detailed confirmation email has been sent to{" "}
//                     <span className="font-medium text-blue-600">
//                       {formData.email}
//                     </span>
//                   </p>
//                 </div>

//                 {/* Order Summary */}
//                 <div className="bg-gray-50 rounded-lg p-6 mb-6">
//                   <h3 className="font-semibold text-neutral-900 mb-4">
//                     Order Summary
//                   </h3>

//                   <div className="space-y-2 mb-4 border-b pb-4">
//                     {createdOrder?.items?.map((item, idx) => (
//                       <div
//                         key={idx}
//                         className="flex justify-between text-sm text-neutral-700"
//                       >
//                         <span>
//                           {item.title} (x{item.quantity})
//                         </span>
//                         <span className="font-medium">
//                           € {(item.price * item.quantity).toFixed(2)}
//                         </span>
//                       </div>
//                     ))}
//                   </div>

//                   <div className="flex justify-between items-center">
//                     <span className="text-lg font-bold text-neutral-900">
//                       Total Amount:
//                     </span>
//                     <span className="text-2xl font-bold text-green-600">
//                       € {createdOrder?.totalPrice || getTotalPrice().toFixed(2)}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Delivery Info */}
//                 <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6 rounded">
//                   <p className="text-sm text-neutral-700">
//                     <span className="font-semibold">📦 What's Next?</span>
//                     <br />
//                     Our team will process your order shortly. You'll receive
//                     shipping updates via email.
//                   </p>
//                 </div>

//                 {/* Action Buttons */}
//                 <div className="flex flex-col sm:flex-row gap-3 justify-center">
//                   <Link href="/shop" className="flex-1">
//                     <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
//                       Continue Shopping
//                     </button>
//                   </Link>
//                   <Link href="/" className="flex-1">
//                     <button className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-lg font-medium transition-colors">
//                       Back to Home
//                     </button>
//                   </Link>
//                 </div>
//               </motion.div>

//               {/* Redirect Notice */}
//               <motion.p
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ delay: 1 }}
//                 className="text-center text-sm text-neutral-500 mt-8"
//               >
//                 ↻ Redirecting to home in 4 seconds...
//               </motion.p>
//             </div>
//           </motion.div>
//         </div>
//       </section>
//     );
//   }

//   // Error State
//   if (orderError) {
//     return (
//       <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] min-h-screen">
//         <div className="max-w-2xl mx-auto">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white rounded-lg shadow-lg p-8 border-l-4 border-red-500"
//           >
//             <div className="flex items-start gap-4">
//               <MdErrorOutline
//                 size={40}
//                 className="text-red-600 shrink-0 mt-1"
//               />
//               <div className="flex-1">
//                 <h2 className="text-2xl font-bold text-red-600 mb-2">
//                   Order Failed
//                 </h2>
//                 <p className="text-neutral-700 mb-6">{orderError}</p>

//                 <div className="bg-red-50 border border-red-200 rounded p-4 mb-6">
//                   <p className="text-sm text-neutral-700">
//                     <strong>What you can do:</strong>
//                     <ul className="list-disc list-inside mt-2 space-y-1">
//                       <li>Check your internet connection</li>
//                       <li>Verify all form fields are filled correctly</li>
//                       <li>Try placing the order again</li>
//                       <li>Contact support if the problem persists</li>
//                     </ul>
//                   </p>
//                 </div>

//                 <div className="flex gap-3">
//                   <button
//                     onClick={() => {
//                       setOrderError(null);
//                       window.scrollTo({ top: 0, behavior: "smooth" });
//                     }}
//                     className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
//                   >
//                     <MdRefresh size={18} />
//                     Try Again
//                   </button>
//                   <Link
//                     href="/cart"
//                     className="flex items-center gap-2 bg-neutral-200 hover:bg-neutral-300 text-neutral-900 px-6 py-3 rounded-lg font-medium transition-colors"
//                   >
//                     <MdArrowBack size={18} />
//                     Back to Cart
//                   </Link>
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </div>
//       </section>
//     );
//   }

//   return (
//     <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] min-h-screen">
//       <div className="max-w-6xl mx-auto">
//         {/* Error Alert */}
//         {orderError && (
//           <motion.div
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3"
//           >
//             <MdErrorOutline
//               size={24}
//               className="text-red-600 shrink-0 mt-0.5"
//             />
//             <div className="flex-1">
//               <h3 className="font-semibold text-red-900">Error</h3>
//               <p className="text-red-700 text-sm">{orderError}</p>
//             </div>
//             <button
//               onClick={() => setOrderError(null)}
//               className="text-red-600 hover:text-red-900 font-bold"
//             >
//               ✕
//             </button>
//           </motion.div>
//         )}

//         {/* Header */}
//         <div className="mb-10">
//           <Link href="/cart" className="inline-block mb-6">
//             <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
//               <MdArrowBack size={18} />
//               Back to Cart
//             </button>
//           </Link>
//           <h1 className="text-4xl md:text-5xl font-extrabold text-neutral-900">
//             Checkout
//           </h1>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Checkout Form */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="lg:col-span-2"
//           >
//             <form onSubmit={handlePlaceOrder} className="space-y-6">
//               {/* Email Section */}
//               <div className="bg-white rounded-lg p-6 shadow-md">
//                 <h2 className="text-xl font-bold text-neutral-900 mb-4">
//                   Contact Information
//                 </h2>
//                 <div>
//                   <label className="block text-sm font-medium text-neutral-700 mb-2">
//                     Email Address *
//                   </label>
//                   <input
//                     type="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleInputChange}
//                     placeholder="your@email.com"
//                     className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                       formErrors.email
//                         ? "border-red-500 focus:border-red-500"
//                         : "border-neutral-300 focus:border-blue-500"
//                     } focus:outline-none bg-white`}
//                   />
//                   {formErrors.email && (
//                     <p className="text-red-600 text-sm mt-1">
//                       {formErrors.email}
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {/* Billing Address Section */}
//               <div className="bg-white rounded-lg p-6 shadow-md">
//                 <h2 className="text-xl font-bold text-neutral-900 mb-4">
//                   Billing Address
//                 </h2>

//                 <div className="space-y-4">
//                   {/* First Name & Last Name */}
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-neutral-700 mb-2">
//                         First Name *
//                       </label>
//                       <input
//                         type="text"
//                         name="firstName"
//                         value={formData.firstName}
//                         onChange={handleInputChange}
//                         placeholder="John"
//                         className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                           formErrors.firstName
//                             ? "border-red-500"
//                             : "border-neutral-300"
//                         } focus:border-blue-500 focus:outline-none bg-white`}
//                       />
//                       {formErrors.firstName && (
//                         <p className="text-red-600 text-sm mt-1">
//                           {formErrors.firstName}
//                         </p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-neutral-700 mb-2">
//                         Last Name *
//                       </label>
//                       <input
//                         type="text"
//                         name="lastName"
//                         value={formData.lastName}
//                         onChange={handleInputChange}
//                         placeholder="Doe"
//                         className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                           formErrors.lastName
//                             ? "border-red-500"
//                             : "border-neutral-300"
//                         } focus:border-blue-500 focus:outline-none bg-white`}
//                       />
//                       {formErrors.lastName && (
//                         <p className="text-red-600 text-sm mt-1">
//                           {formErrors.lastName}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   {/* Country */}
//                   <div>
//                     <label className="block text-sm font-medium text-neutral-700 mb-2">
//                       Country *
//                     </label>
//                     <select
//                       name="country"
//                       value={formData.country}
//                       onChange={handleInputChange}
//                       className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                         formErrors.country
//                           ? "border-red-500"
//                           : "border-neutral-300"
//                       } focus:border-blue-500 focus:outline-none bg-white`}
//                     >
//                       <option value="">Select a country</option>
//                       <option value="US">United States</option>
//                       <option value="CA">Canada</option>
//                       <option value="UK">United Kingdom</option>
//                       <option value="AU">Australia</option>
//                       <option value="DE">Germany</option>
//                       <option value="FR">France</option>
//                       <option value="ES">Spain</option>
//                       <option value="IT">Italy</option>
//                       <option value="NL">Netherlands</option>
//                       <option value="BE">Belgium</option>
//                       <option value="OTHER">Other</option>
//                     </select>
//                     {formErrors.country && (
//                       <p className="text-red-600 text-sm mt-1">
//                         {formErrors.country}
//                       </p>
//                     )}
//                   </div>

//                   {/* Address */}
//                   <div>
//                     <label className="block text-sm font-medium text-neutral-700 mb-2">
//                       Street Address *
//                     </label>
//                     <input
//                       type="text"
//                       name="address"
//                       value={formData.address}
//                       onChange={handleInputChange}
//                       placeholder="123 Main Street"
//                       className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                         formErrors.address
//                           ? "border-red-500"
//                           : "border-neutral-300"
//                       } focus:border-blue-500 focus:outline-none bg-white`}
//                     />
//                     {formErrors.address && (
//                       <p className="text-red-600 text-sm mt-1">
//                         {formErrors.address}
//                       </p>
//                     )}
//                   </div>

//                   {/* City, State, Zip Code */}
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-neutral-700 mb-2">
//                         City *
//                       </label>
//                       <input
//                         type="text"
//                         name="city"
//                         value={formData.city}
//                         onChange={handleInputChange}
//                         placeholder="New York"
//                         className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                           formErrors.city
//                             ? "border-red-500"
//                             : "border-neutral-300"
//                         } focus:border-blue-500 focus:outline-none bg-white`}
//                       />
//                       {formErrors.city && (
//                         <p className="text-red-600 text-sm mt-1">
//                           {formErrors.city}
//                         </p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-neutral-700 mb-2">
//                         State/Province *
//                       </label>
//                       <input
//                         type="text"
//                         name="state"
//                         value={formData.state}
//                         onChange={handleInputChange}
//                         placeholder="NY"
//                         className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                           formErrors.state
//                             ? "border-red-500"
//                             : "border-neutral-300"
//                         } focus:border-blue-500 focus:outline-none bg-white`}
//                       />
//                       {formErrors.state && (
//                         <p className="text-red-600 text-sm mt-1">
//                           {formErrors.state}
//                         </p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-neutral-700 mb-2">
//                         Zip Code *
//                       </label>
//                       <input
//                         type="text"
//                         name="zipCode"
//                         value={formData.zipCode}
//                         onChange={handleInputChange}
//                         placeholder="10001"
//                         className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                           formErrors.zipCode
//                             ? "border-red-500"
//                             : "border-neutral-300"
//                         } focus:border-blue-500 focus:outline-none bg-white`}
//                       />
//                       {formErrors.zipCode && (
//                         <p className="text-red-600 text-sm mt-1">
//                           {formErrors.zipCode}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   {/* Phone */}
//                   <div>
//                     <label className="block text-sm font-medium text-neutral-700 mb-2">
//                       Phone Number *
//                     </label>
//                     <input
//                       type="tel"
//                       name="phone"
//                       value={formData.phone}
//                       onChange={handleInputChange}
//                       placeholder="+1 (555) 000-0000"
//                       className={`w-full px-4 py-3 rounded-lg border transition-colors ${
//                         formErrors.phone
//                           ? "border-red-500"
//                           : "border-neutral-300"
//                       } focus:border-blue-500 focus:outline-none bg-white`}
//                     />
//                     {formErrors.phone && (
//                       <p className="text-red-600 text-sm mt-1">
//                         {formErrors.phone}
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {/* Place Order Button */}
//               <button
//                 type="submit"
//                 disabled={isSubmitting || cartItems.length === 0}
//                 className={`w-full py-4 rounded-lg font-semibold cursor-pointer text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
//                   isSubmitting
//                     ? "bg-blue-400 text-white cursor-wait"
//                     : cartItems.length === 0
//                       ? "bg-gray-300 text-gray-600 cursor-not-allowed"
//                       : "bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg"
//                 }`}
//               >
//                 {isSubmitting ? (
//                   <>
//                     <span className="animate-spin">⏳</span>
//                     Processing Order...
//                   </>
//                 ) : (
//                   "Place Order"
//                 )}
//               </button>
//             </form>
//           </motion.div>

//           {/* Order Summary Sidebar */}
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             className="lg:col-span-1"
//           >
//             <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
//               <h2 className="text-2xl font-bold text-neutral-900 mb-6">
//                 Order Summary
//               </h2>

//               {/* Items */}
//               <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
//                 {cartItems.map((item) => (
//                   <div key={item._id} className="flex gap-3 pb-4 border-b">
//                     <div className="shrink-0 bg-gray-100 rounded p-2">
//                       <Image
//                         src={item.image}
//                         alt={item.title}
//                         width={60}
//                         height={60}
//                         className="w-14 h-14 object-contain"
//                       />
//                     </div>
//                     <div className="flex-1">
//                       <h4 className="font-medium text-neutral-900 text-sm truncate">
//                         {item.title}
//                       </h4>
//                       <p className="text-xs text-neutral-600">
//                         Qty: {item.quantity}
//                       </p>
//                       <p className="text-sm font-semibold text-blue-600 mt-1">
//                         € {(item.price * item.quantity).toFixed(2)}
//                       </p>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               {/* Totals */}
//               <div className="border-t-2 border-neutral-200 pt-6 space-y-3">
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

//                 <div className="flex justify-between text-lg font-bold bg-blue-50 rounded-lg p-3 mt-4">
//                   <span>Total:</span>
//                   <span className="text-blue-600">
//                     € {getTotalPrice().toFixed(2)}
//                   </span>
//                 </div>
//               </div>

//               {/* Items count */}
//               <p className="text-center text-sm text-neutral-600 mt-6">
//                 {cartItems.length} item{cartItems.length !== 1 ? "s" : ""} in
//                 order
//               </p>
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </section>
//   );
// }

export default function CheckoutPage() {
  return null;
}
