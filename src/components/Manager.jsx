import React, { useState, useEffect } from "react";
import { Copy, Trash, Lock, Eye, EyeOff, Edit } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Manager() {
  const [passwords, setPasswords] = useState([]);
  const [site, setSite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState({});
  const [editIndex, setEditIndex] = useState(null);

  // Fetch all passwords
  const getPasswords = async () => {
    try {
      const res = await fetch("http://localhost:3001/");
      const data = await res.json();
      setPasswords(data);
    } catch (err) {
      toast.error("Failed to load passwords.");
      console.error(err);
    }
  };

  useEffect(() => {
    getPasswords();
  }, []);

  // Validate inputs
  const validateForm = () => {
    if (!site.trim()) {
      toast.error("❌ Site is required!");
      return false;
    }
    if (!site.includes(".")) {
      toast.error("❌ Enter a valid website (e.g., facebook.com)");
      return false;
    }
    if (username.length < 3 || username.length > 8) {
      toast.error("❌ Username must be 3–8 characters long!");
      return false;
    }
    if (password.length < 6) {
      toast.error("❌ Password must be at least 6 characters!");
      return false;
    }
    return true;
  };

  // Add or edit password
  const addPassword = async () => {
    if (!validateForm()) return;

    try {
      if (editIndex !== null) {
        const toUpdate = passwords[editIndex];
        const updatedPassword = { ...toUpdate, site, username, password };

        // Delete existing and reinsert
        await fetch(`http://localhost:3001/${toUpdate._id}`, {
          method: "DELETE",
        });

        await fetch("http://localhost:3001/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedPassword),
        });

        toast.success("Password edited ✏️✅");
      } else {
        const newPassword = { site, username, password };

        await fetch("http://localhost:3001/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPassword),
        });

        toast.success("Password saved ✅");
      }

      // Reset form
      setSite("");
      setUsername("");
      setPassword("");
      setEditIndex(null);
      await getPasswords();
    } catch (err) {
      toast.error("Error saving password!");
      console.error(err);
    }
  };

  // Delete password by index
// ...rest of your imports and code remain unchanged...

const deletePassword = async (index) => {
  try {
    const toDelete = passwords[index];

    if (!toDelete || !toDelete._id) {
      toast.error("❌ Cannot delete password without a valid _id");
      return;
    }

    // DELETE at base URL '/' with JSON body {_id: ...}
    const response = await fetch("http://localhost:3001/", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _id: toDelete._id }),
    });

    if (!response.ok) {
      const errorRes = await response.json();
      throw new Error(errorRes.error || "Delete request failed");
    }

    toast.success("Password deleted ❌");
    await getPasswords();
  } catch (error) {
    console.error("❌ Delete error:", error);
    toast.error("❌ Error deleting password!");
  }
};


// ...rest of your Manager component remains unchanged...

  // Other helper functions
  const copyPassword = (text) => {
    navigator.clipboard.writeText(text);
    toast.info("Password copied 📋");
  };

  const editPassword = (index) => {
    const p = passwords[index];
    setSite(p.site);
    setUsername(p.username);
    setPassword(p.password);
    setEditIndex(index);
  };

  const toggleVisibility = (index) => {
    setShowPasswords((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black to-gray-900 flex flex-col items-center p-4 sm:p-8 text-white">
      <ToastContainer theme="dark" autoClose={2000} />
      <h1 className="text-3xl sm:text-5xl font-extrabold text-green-500 drop-shadow-lg mb-8 sm:mb-12 text-center">
        My Password Manager 🔐
      </h1>

      <div className="bg-gray-800 rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-10 w-full max-w-3xl border-2 border-green-500">
        <h2 className="text-2xl sm:text-3xl font-bold text-green-400 mb-6 sm:mb-8 text-center">
          {editIndex !== null ? "Edit Password" : "Add a New Password"}
        </h2>

        <div className="flex flex-col gap-4 sm:gap-6">
          <input
            type="text"
            placeholder="Enter Site (e.g., facebook.com)"
            value={site}
            onChange={(e) => setSite(e.target.value)}
            className="p-3 sm:p-4 rounded-xl bg-gray-900 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
          />
          <input
            type="text"
            placeholder="Enter Username (3–8 chars)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 sm:p-4 rounded-xl bg-gray-900 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
          />
          <input
            type="password"
            placeholder="Enter Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 sm:p-4 rounded-xl bg-gray-900 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
          />

          <button
            onClick={addPassword}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl sm:rounded-2xl shadow-lg transition transform hover:scale-105 text-sm sm:text-base"
          >
            {editIndex !== null ? "Update Password" : "Save Password"}
          </button>
        </div>
      </div>

      <div className="mt-12 sm:mt-16 w-full max-w-6xl">
        <h2 className="text-2xl sm:text-3xl font-bold text-green-500 mb-4 sm:mb-6 text-center">
          Your Passwords
        </h2>

        {passwords.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-gray-900 rounded-2xl sm:rounded-3xl p-8 sm:p-12 border-2 border-dashed border-gray-600 shadow-lg">
            <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-500 mb-4" />
            <p className="text-gray-400 text-lg sm:text-xl font-medium text-center">
              No passwords saved yet.
            </p>
            <p className="text-gray-500 mt-2 text-sm sm:text-lg text-center">
              Start by adding your first password above 🔐
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl sm:rounded-3xl shadow-2xl border-2 border-green-500">
            <table className="w-full text-left text-gray-300 text-sm sm:text-lg">
              <thead className="bg-gray-900 text-green-500 uppercase tracking-wider text-xs sm:text-sm">
                <tr>
                  <th className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700">
                    Username
                  </th>
                  <th className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700">
                    Site
                  </th>
                  <th className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700">
                    Password + Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {passwords.map((p, index) => (
                  <tr
                    key={p._id || index}
                    className="hover:bg-gray-700 transition duration-300"
                  >
                    <td className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700 break-all">
                      {p.username}
                    </td>
                    <td className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700 break-all">
                      {p.site}
                    </td>
                    <td className="py-3 sm:py-5 px-4 sm:px-8 border-b border-gray-700">
                      <div className="flex flex-wrap gap-3 items-center">
                        <span className="truncate max-w-[150px] sm:max-w-[250px]">
                          {showPasswords[index] ? p.password : "••••••••"}
                        </span>
                        <button
                          onClick={() => toggleVisibility(index)}
                          className="text-green-400 hover:text-green-300"
                          aria-label="Toggle Password Visibility"
                        >
                          {showPasswords[index] ? (
                            <EyeOff className="w-5 h-5 sm:w-6 sm:h-6" />
                          ) : (
                            <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
                          )}
                        </button>
                        <button
                          onClick={() => copyPassword(p.password)}
                          className="text-blue-400 hover:text-blue-300"
                          aria-label="Copy Password"
                        >
                          <Copy className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                        <button
                          onClick={() => editPassword(index)}
                          className="text-yellow-400 hover:text-yellow-300"
                          aria-label="Edit Password"
                        >
                          <Edit className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                        <button
                          onClick={() => deletePassword(index)}
                          className="text-red-400 hover:text-red-300"
                          aria-label="Delete Password"
                        >
                          <Trash className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
