import React, { createContext, useState, useEffect } from "react";

// Create Context
export const FilterContext = createContext();

// Provider Component
export const FilterProvider = ({ children }) => {
  const [filters, setFilters] = useState(() => {
    // Load filters from localStorage when available
    const saved = localStorage.getItem("filters");
    return saved ? JSON.parse(saved) : {};
  });

  // Persist filters to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("filters", JSON.stringify(filters));
  }, [filters]);

  return (
    <FilterContext.Provider value={{ filters, setFilters }}>
      {children}
    </FilterContext.Provider>
  );
};
