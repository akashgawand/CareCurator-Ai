"use client"

import { useState } from "react";
import { Libre_Baskerville } from "next/font/google";

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const BudgetSelector = ({ onBudgetSelect, selectedBudget }) => {
  const budgetOptions = [
    {
      value: "up-to-2000",
      label: "Up to ₹2,000",
      description: "Budget-friendly options",
      color: "from-orange-300 to-yellow-200"
    },
    {
      value: "2000-5000", 
      label: "₹2,000 - ₹5,000",
      description: "Mid-range products",
      color: "from-orange-300 to-yellow-200"
    },
    {
      value: "up-to-10000",
      label: "Up to ₹10,000",
      description: "Premium skincare",
      color: "from-orange-300 to-yellow-200"
    }
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className={`text-3xl font-bold text-gray-800 mb-2 ${libreBaskerville.className}`}>
          What is Your Budget?
        </h2>
        <p className="text-gray-600">
          Select your preferred budget range for skincare products
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {budgetOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onBudgetSelect(option.value)}
            className={`p-6 rounded-xl border-2 transition-all ease-in-out   ${
              selectedBudget === option.value
                ? 'border-orange-400  scale-105'
                : 'border-orange-200 hover:border-orange-300 '
            }`}
          >
            <div className={`w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r ${option.color} flex items-center justify-center`}>
              <span className="text-white font-bold text-lg">₹</span>
            </div>
            <h3 className={`font-bold text-lg text-gray-800 mb-2 ${libreBaskerville.className}`}>
              {option.label}
            </h3>
            <p className="text-gray-600 text-sm">
              {option.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BudgetSelector;
