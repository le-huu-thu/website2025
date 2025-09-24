import React, { useContext } from 'react';
import { ThemeContext } from './Theme_Context.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const DarkLightButton = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);

  return (
    <button
      onClick={toggleTheme}
      className="relative w-20 h-8 rounded-full p-1 flex items-center justify-between bg-gradient-to-r from-blue-200 to-yellow-200 dark:from-gray-800 dark:to-gray-900 transition-all duration-300 ease-in-out shadow-lg"
    >
      {/* Sun */}
      <AnimatePresence>
        {!isDark && (
          <motion.div
            key="sun"
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute left-1 w-6 h-6 rounded-full bg-yellow-400 shadow-md"
          />
        )}
      </AnimatePresence>

      {/* Moon */}
      <AnimatePresence>
        {isDark && (
          <motion.div
            key="moon"
            initial={{ x: 10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute right-1 w-8 h-8 rounded-full bg-gray-200 shadow-inner"
          >
            <div className="absolute top-1 left-1 w-6 h-6 rounded-full bg-gray-800"></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clouds */}
      {!isDark && (
        <div className="absolute w-full h-full flex justify-between px-3 items-center">
          <div className="w-3 h-3 bg-white rounded-full shadow-sm"></div>
          <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
          <div className="w-2 h-2 bg-white rounded-full shadow-sm"></div>
        </div>
      )}

      {/* Stars */}
      {isDark && (
        <div className="absolute w-full h-full flex justify-between px-3 items-center">
          <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
          <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
          <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
        </div>
      )}
    </button>
  );
};

export default DarkLightButton;
