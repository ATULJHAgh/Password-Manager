import React from "react";

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between px-6 py-4 shadow-md bg-black">
      {/* Logo */}
      <h1 className="text-2xl font-bold text-green-500">Pass-X</h1>

      {/* Buttons */}
      <div className="space-x-4">
        <button className="px-4 py-2 rounded-xl bg-green-500 text-black font-semibold hover:bg-green-600 transition">
          Login
        </button>
        <button className="px-4 py-2 rounded-xl bg-black border border-green-500 text-green-500 font-semibold hover:bg-green-600 hover:text-black transition">
          Signup
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
