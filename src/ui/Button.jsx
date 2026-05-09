"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export default function Button({
  children,
  onClick,
  icon: Icon,
  variant = "primary",
  size = "md",
  className = "",
  style,
  ...props
}) {
  const [isHovered, setIsHovered] = useState(false);

  const baseClasses =
    "font-semibold cursor-pointer rounded-md relative overflow-hidden transition-all duration-300 inline-flex items-center justify-center group";

  const sizeClasses = {
    sm: "px-5 py-2.5 text-xs sm:text-sm",
    md: "px-7 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-base md:text-lg",
    lg: "px-9 py-3.5 sm:px-10 sm:py-4.5 text-base md:text-lg",
  };

  if (variant === "primary") {
    return (
      <button
        className={`${baseClasses} ${sizeClasses[size]} inflix-btn-primary active:scale-[0.97] ${className}`}
        onMouseEnter={(e) => {
          setIsHovered(true);
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
        }}
        onClick={onClick}
        style={style}
        {...props}
      >
        {children}
        {Icon && (
          <motion.div
            className="inline-flex items-center overflow-hidden  cursor-pointer ml-2"
            animate={{
              width: isHovered ? "auto" : 0,
            }}
            transition={{ duration: 0.3 }}
          >
            <motion.span
              className="inline-block"
              animate={
                isHovered
                  ? { x: 0, opacity: 1, scale: 1.2 }
                  : { x: -10, opacity: 0, scale: 0.8 }
              }
              transition={{ duration: 0.3 }}
            >
              <Icon size={20} />
            </motion.span>
          </motion.div>
        )}
      </button>
    );
  }

  if (variant === "outline") {
    return (
      <button
        className={`border border-inflix-brand bg-inflix-white text-inflix-brand shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.2)] hover:bg-blue-50 active:scale-[0.97] ${baseClasses} ${sizeClasses[size]} ${className}`}
        onMouseEnter={(e) => {
          setIsHovered(true);
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
        }}
        onClick={onClick}
        style={style}
        {...props}
      >
        {children}
        {Icon && (
          <motion.div
            className="inline-flex items-center overflow-hidden ml-2"
            animate={{
              width: isHovered ? "auto" : 0,
            }}
            transition={{ duration: 0.3 }}
          >
            <motion.span
              className="inline-block"
              animate={
                isHovered
                  ? { y: 0, opacity: 1, scale: 1.2 }
                  : { y: -10, opacity: 0, scale: 0.8 }
              }
              transition={{ duration: 0.3 }}
            >
              <Icon size={20} />
            </motion.span>
          </motion.div>
        )}
      </button>
    );
  }
}
