// Profile Settings Page
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  // Auth context se user aur updateUser function le rahe hain
  const { user, updateUser } = useAuth();
  // Loading state jab form submit ho raha ho
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // React Hook Form ka setup
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      bio: user?.bio || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Profile update ka function
  const onProfileSubmit = async (data) => {
    setLoading(true);
    try {
      // Passwords match kar rahe hain ya nahi check karo
      if (data.newPassword && data.newPassword !== data.confirmPassword) {
        toast.error("New passwords do not match");
        setLoading(false);
        return;
      }
      // FormData bana rahe hain backend ke liye
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      formData.append("bio", data.bio);
      if (data.newPassword) {
        formData.append("password", data.newPassword);
        formData.append("currentPassword", data.currentPassword);
      }
      // API call profile update ke liye
      const response = await axios.put("/api/auth/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(response.data.user); // User context update karo
      toast.success("Profile updated successfully!");
      reset({ ...data, currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // UI start ho rahi hai
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center py-12 px-2 sm:px-6"
      style={{
        backgroundImage: "url('/images/profile-bg.jpg')", // 👈 image path (public/images/profile-bg.jpg)
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      
    >

      <div className="w-full max-w-lg mx-auto">
        <div className="bg-white/95 dark:bg-gray-900/95 rounded-3xl shadow-2xl p-8 sm:p-12 flex flex-col items-center border border-blue-100 dark:border-gray-800">
          {/* Section Header - Icon aur Title */}
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-200 via-blue-400 to-blue-600 text-white shadow-lg">
              <Camera className="w-7 h-7" />
            </span>
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white font-sans mb-1">Profile Settings</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Update your profile information and preferences</p>
            </div>
          </div>
          {/* Profile Form */}
          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-7 w-full" encType="multipart/form-data">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Display Name</label>
              <input
                {...register("name", { required: "Name is required" })}
                type="text"
                className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full bg-white dark:bg-gray-800"
                placeholder="Enter your name"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>}
            </div>
            {/* Email Field (readonly) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                {...register("email")}
                type="email"
                className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed w-full"
                placeholder="Enter your email"
                readOnly
              />
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">Email cannot be changed</p>
            </div>
            {/* Bio Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Bio</label>
              <textarea
                {...register("bio")}
                className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full min-h-[80px] bg-white dark:bg-gray-800"
                placeholder="Tell us about yourself..."
              />
            </div>
            {/* Password Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                <input
                  {...register("currentPassword")}
                  type="password"
                  className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full bg-white dark:bg-gray-800"
                  placeholder="Enter current password to change password"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                <input
                  {...register("newPassword")}
                  type="password"
                  className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full bg-white dark:bg-gray-800"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                <input
                  {...register("confirmPassword")}
                  type="password"
                  className="input-field text-base px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full bg-white dark:bg-gray-800"
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            {/* Save Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 text-white font-bold shadow-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/60 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <button
        onClick={() => navigate(-1)}
        className="group relative mt-8 flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white 
             bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 
             shadow-lg shadow-red-500/30 hover:shadow-red-600/50 
             transition-all duration-300 ease-out hover:scale-105"
      >
        <span className="transition-transform duration-300 group-hover:-translate-x-1">⬅</span>
        <span className="tracking-wide">Back to Home</span>
      </button>
    </div>
  );
};

export default Profile;
