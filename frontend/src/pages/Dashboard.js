"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Activity, Target, TrendingUp, Flame, Clock, Award, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import axios from "axios"
import { useAuth } from "../contexts/AuthContext"
import LoadingSpinner from "../components/LoadingSpinner"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentWorkouts, setRecentWorkouts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, workoutsRes] = await Promise.all([
        axios.get("/api/analytics/summary?period=week"),
        axios.get("/api/workouts?limit=5"),
      ])

      setStats(analyticsRes.data)
      setRecentWorkouts(workoutsRes.data.workouts)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    )
  }

  const statCards = [
    {
      title: "Total Workouts",
      value: stats?.totalStats?.totalWorkouts || 0,
      icon: Activity,
      color: "bg-blue-500",
      change: "+12%",
    },
    {
      title: "Calories Burned",
      value: stats?.totalStats?.totalCalories || 0,
      icon: Flame,
      color: "bg-red-500",
      change: "+8%",
    },
    {
      title: "Total Duration",
      value: `${Math.round((stats?.totalStats?.totalDuration || 0) / 60)}h`,
      icon: Clock,
      color: "bg-green-500",
      change: "+15%",
    },
    {
      title: "Current Streak",
      value: user?.streak?.current || 0,
      icon: Award,
      color: "bg-purple-500",
      change: "days",
    },
  ]

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-2 sm:px-4 md:px-8 lg:px-12 py-8 sm:py-10 md:py-12 flex flex-col">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 sm:mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-3 font-sans">Welcome back, {user?.name}! <span className='align-middle'>👋</span></h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Here's your fitness overview for this week</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-12">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-xl p-8 flex flex-col justify-between transition-shadow duration-200 hover:shadow-2xl"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-base font-semibold text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-green-600 dark:text-green-400 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-4 rounded-xl shadow-md flex items-center justify-center`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
        {/* Weekly Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-4 sm:p-6 overflow-x-auto"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Weekly Progress</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>

          {stats?.dailyData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => new Date(value).toLocaleDateString("en-US", { weekday: "short" })}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value, name) => [value, name === "calories" ? "Calories" : "Duration (min)"]}
                />
                <Bar dataKey="calories" fill="#3b82f6" />
                <Bar dataKey="duration" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No workout data available</p>
                <p className="text-sm">Start logging workouts to see your progress!</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Recent Workouts */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Workouts</h2>
            <Link
              to="/workouts"
              className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
            >
              View all
            </Link>
          </div>

          <div className="space-y-4">
            {recentWorkouts.length > 0 ? (
              recentWorkouts.map((workout, index) => (
                <motion.div
                  key={workout._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-lg ${
                        workout.type === "cardio" ? "bg-red-100 dark:bg-red-900" : "bg-blue-100 dark:bg-blue-900"
                      }`}
                    >
                      <Activity
                        className={`w-4 h-4 ${
                          workout.type === "cardio"
                            ? "text-red-600 dark:text-red-400"
                            : "text-blue-600 dark:text-blue-400"
                        }`}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{workout.exerciseName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(workout.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{workout.caloriesBurned} cal</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{workout.duration} min</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">No workouts logged yet</p>
                <Link to="/workouts" className="inline-flex items-center space-x-2 btn-primary">
                  <Plus className="w-4 h-4" />
                  <span>Add your first workout</span>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Goals Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-8 sm:mt-12 card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Weekly Goals</h2>
          <Link
            to="/goals"
            className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            Update goals
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Calories Goal */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Weekly Calories</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {stats?.totalStats?.totalCalories || 0} / {user?.goals?.weeklyCalories || 2000}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-red-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    ((stats?.totalStats?.totalCalories || 0) / (user?.goals?.weeklyCalories || 2000)) * 100,
                    100,
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Workouts Goal */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Weekly Workouts</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {stats?.totalStats?.totalWorkouts || 0} / {user?.goals?.weeklyWorkouts || 5}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    ((stats?.totalStats?.totalWorkouts || 0) / (user?.goals?.weeklyWorkouts || 5)) * 100,
                    100,
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8"
      >
        <Link to="/workouts" className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-lg p-4 sm:p-8 hover:shadow-2xl transition-shadow duration-200 group flex flex-col gap-2 w-full">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
              <Plus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Log Workout</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Add a new workout session</p>
            </div>
          </div>
        </Link>

        <Link to="/analytics" className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-lg p-4 sm:p-8 hover:shadow-2xl transition-shadow duration-200 group flex flex-col gap-2 w-full">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-800 transition-colors">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">View Analytics</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Track your progress</p>
            </div>
          </div>
        </Link>

        <Link to="/goals" className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-lg p-4 sm:p-8 hover:shadow-2xl transition-shadow duration-200 group flex flex-col gap-2 w-full">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg group-hover:bg-purple-200 dark:group-hover:bg-purple-800 transition-colors">
              <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Set Goals</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Update your targets</p>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  )
}

export default Dashboard
