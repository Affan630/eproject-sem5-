"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { Target, Save, TrendingUp, Award, Flame, Activity } from "lucide-react"
import axios from "axios"
import toast from "react-hot-toast"
import { useAuth } from "../contexts/AuthContext"
import LoadingSpinner from "../components/LoadingSpinner"

const Goals = () => {
  const { user, updateUser } = useAuth()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      weeklyCalories: user?.goals?.weeklyCalories || 2000,
      weeklyWorkouts: user?.goals?.weeklyWorkouts || 5,
    },
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const response = await axios.put("/api/auth/goals", data)
      updateUser(response.data.user)
      toast.success("Goals updated successfully!")
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update goals")
    } finally {
      setLoading(false)
    }
  }

  const goalCards = [
    {
      title: "Current Streak",
      value: user?.streak?.current || 0,
      unit: "days",
      icon: Award,
      color: "bg-purple-500",
      description: "Consecutive workout days",
    },
    {
      title: "Longest Streak",
      value: user?.streak?.longest || 0,
      unit: "days",
      icon: TrendingUp,
      color: "bg-green-500",
      description: "Your personal best",
    },
    {
      title: "Weekly Target",
      value: user?.goals?.weeklyCalories || 2000,
      unit: "cal",
      icon: Flame,
      color: "bg-red-500",
      description: "Calories per week",
    },
    {
      title: "Workout Target",
      value: user?.goals?.weeklyWorkouts || 5,
      unit: "sessions",
      icon: Activity,
      color: "bg-blue-500",
      description: "Workouts per week",
    },
  ]

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-2 sm:px-4 md:px-8 lg:px-12 py-8 sm:py-10 md:py-12 flex flex-col">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
          <Target className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-3 font-sans">Your Fitness Goals</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Set and track your fitness targets to stay motivated</p>
      </motion.div>

      {/* Current Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-12"
      >
        {goalCards.map((goal, index) => {
          const Icon = goal.icon
          return (
            <motion.div
              key={goal.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-xl p-8 text-center flex flex-col items-center justify-center transition-shadow duration-200 hover:shadow-2xl"
            >
              <div className={`${goal.color} w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{goal.title}</h3>
              <div className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">
                {goal.value}
                <span className="text-lg font-normal text-gray-600 dark:text-gray-400 ml-1">{goal.unit}</span>
              </div>
              <p className="text-base text-gray-600 dark:text-gray-400">{goal.description}</p>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Goal Setting Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-xl p-4 sm:p-10 w-full"
      >
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Update Your Goals</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Adjust your weekly targets to match your fitness aspirations
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Weekly Calories Target
              </label>
              <div className="relative">
                <Flame className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 w-5 h-5" />
                <input
                  {...register("weeklyCalories", {
                    required: "Weekly calories target is required",
                    min: { value: 100, message: "Minimum 100 calories per week" },
                    max: { value: 10000, message: "Maximum 10,000 calories per week" },
                  })}
                  type="number"
                  className="input-field text-base px-5 py-3 pl-12 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm"
                  placeholder="2000"
                />
              </div>
              {errors.weeklyCalories && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.weeklyCalories.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Total calories you want to burn per week</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Weekly Workouts Target
              </label>
              <div className="relative">
                <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 w-5 h-5" />
                <input
                  {...register("weeklyWorkouts", {
                    required: "Weekly workouts target is required",
                    min: { value: 1, message: "Minimum 1 workout per week" },
                    max: { value: 14, message: "Maximum 14 workouts per week" },
                  })}
                  type="number"
                  className="input-field text-base px-5 py-3 pl-12 rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm"
                  placeholder="5"
                />
              </div>
              {errors.weeklyWorkouts && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.weeklyWorkouts.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Number of workout sessions per week</p>
            </div>
          </div>

          <div className="flex justify-center pt-8">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2 px-10 py-3 rounded-xl text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/60 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <LoadingSpinner size="sm" text="" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Update Goals</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>

      {/* Tips Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8 card p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">💡 Goal Setting Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Start with achievable goals and gradually increase them
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Consistency is more important than intensity</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Track your progress regularly to stay motivated
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Celebrate small wins along your fitness journey
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Goals
