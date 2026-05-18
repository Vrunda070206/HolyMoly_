"use client";

import { motion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import { useEffect, useState } from "react";

export default function Decorations() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
      {/* Animated blobs */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          x: [0, 50, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--color-pink-light)] rounded-full mix-blend-multiply filter blur-3xl opacity-50"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          x: [0, -50, 0],
          y: [0, -40, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[20%] right-[-10%] w-[30rem] h-[30rem] bg-[var(--color-blue-light)] rounded-full mix-blend-multiply filter blur-3xl opacity-40"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          x: [0, 30, 0],
          y: [0, -50, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] left-[20%] w-[25rem] h-[25rem] bg-[var(--color-lavender)] rounded-full mix-blend-multiply filter blur-3xl opacity-50"
      />

      {/* Floating Hearts & Stars */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-[var(--color-pink)]"
          initial={{ y: "110vh", x: `${Math.random() * 100}vw`, opacity: 0, rotate: 0 }}
          animate={{ 
            y: "-10vh", 
            x: `${Math.random() * 100}vw`, 
            opacity: [0, 0.7, 0],
            rotate: 360
          }}
          transition={{ 
            duration: Math.random() * 10 + 10, 
            repeat: Infinity, 
            delay: Math.random() * 5,
            ease: "linear"
          }}
        >
          {i % 2 === 0 ? <Heart size={24} fill="#FFB6C1" /> : <Star size={20} fill="#FFC0CB" />}
        </motion.div>
      ))}
    </div>
  );
}
