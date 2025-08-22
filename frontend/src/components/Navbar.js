"use client"

import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { Home, Activity, BarChart3, Target, Menu, X, Sun, Moon, LogOut, User } from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import { useTheme } from "../contexts/ThemeContext"
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { AnimatePresence } from "framer-motion";
import { useRef } from "react"
import { useCallback } from "react"

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout, updateUser } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()
  const [showProfile, setShowProfile] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const [loading, setLoading] = useState(false);
  // Removed unused profile image upload state and refs

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      // setDragActive(true); // This line is removed
    } else if (e.type === "dragleave") {
      // setDragActive(false); // This line is removed
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    // setDragActive(false); // This line is removed
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed!");
        return;
      }
      const reader = new FileReader();
      // reader.onload = ev => setProfilePicPreview(ev.target.result); // This line is removed
      reader.readAsDataURL(file);
      // if (fileInputRef.current) fileInputRef.current.files = e.dataTransfer.files; // This line is removed
    }
  }, []);

  const onProfileSubmit = async (data) => {
    setLoading(true);
    try {
      if (data.newPassword && data.newPassword !== data.confirmPassword) {
        toast.error("New passwords do not match");
        setLoading(false);
        return;
      }
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      if (data.newPassword) {
        formData.append("password", data.newPassword);
        formData.append("currentPassword", data.currentPassword);
      }
      // if (fileInputRef.current && fileInputRef.current.files[0]) { // This line is removed
      //   formData.append("profilePicture", fileInputRef.current.files[0]);
      // }
      const response = await axios.put("/api/auth/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(response.data.user);
      toast.success("Profile updated successfully!");
      setEditMode(false);
      setShowProfile(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Workouts", href: "/workouts", icon: Activity },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Goals", href: "/goals", icon: Target },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-xl border-b border-transparent px-2 sm:px-4 md:px-8 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-0 sm:px-2">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/dashboard" className="flex items-center gap-2 sm:gap-3 group">
            <motion.div
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">
                {/* Beautiful colored dumbbell SVG */}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-10 h-10">
                  <defs>
                    <linearGradient id="dumbbellBar" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="#b0b0b0"/>
                      <stop offset="100%" stopColor="#444"/>
                    </linearGradient>
                    <linearGradient id="dumbbellWeight" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="#6dd5ed"/>
                      <stop offset="100%" stopColor="#2193b0"/>
                    </linearGradient>
                  </defs>
                  <rect x="8" y="18" width="6" height="12" rx="3" fill="url(#dumbbellWeight)" />
                  <rect x="34" y="18" width="6" height="12" rx="3" fill="url(#dumbbellWeight)" />
                  <rect x="16" y="22" width="16" height="4" rx="2" fill="url(#dumbbellBar)" />
                </svg>
              </div>
              <span className="text-lg sm:text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white font-sans group-hover:text-blue-600 transition-colors duration-200">FitTracker</span>
            </motion.div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-4 lg:gap-8">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg text-base font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 shadow-sm hover:shadow-md ${
                  isActive(item.href)
                    ? "text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-900/40"
                    : "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Theme toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400/60"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>

          {/* User menu */}
          <div className="hidden md:flex items-center gap-2 sm:gap-4">
            <div className="flex items-center space-x-2">
              <div
                className="w-9 h-9 rounded-full border-4 border-black bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300 dark:from-gray-800 dark:via-gray-900 dark:to-blue-900 flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
                style={{ boxShadow: '0 2px 8px 0 rgba(30, 64, 175, 0.10)' }}
              >
                <User className="w-6 h-6 text-blue-600 dark:text-blue-300" />
              </div>
              <Link
                to="/profile"
                className="text-base font-medium text-gray-700 dark:text-gray-200 hover:underline"
              >
                {user?.name}
              </Link>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              className="flex items-center gap-1 px-3 py-2 text-base text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400/60 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </motion.button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden ml-1 sm:ml-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400/60"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        className="md:hidden overflow-hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-2 py-2"
      >
        <div className="px-0 pt-2 pb-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 px-2 py-2 rounded-md text-base font-medium transition-colors duration-200 w-full ${
                  isActive(item.href)
                    ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                    : "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}

          <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3 px-1">
            <div className="flex items-center gap-2 px-2 py-2">
              <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300">{user?.name}</span>
            </div>
            <button
              onClick={() => {
                logout()
                setIsOpen(false)
              }}
              className="flex items-center gap-2 w-full px-2 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </motion.div>
    </nav>
  )
}

export default Navbar
