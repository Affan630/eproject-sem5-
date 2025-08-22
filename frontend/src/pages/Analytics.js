"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { TrendingUp, Calendar, Activity, Flame, Clock, Target } from "lucide-react"
import axios from "axios"
import LoadingSpinner from "../components/LoadingSpinner"

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null)
  const [monthlyData, setMonthlyData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("week")

  useEffect(() => {
    fetchAnalytics()
  }, [selectedPeriod])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const [summaryRes, monthlyRes] = await Promise.all([
        axios.get(`/api/analytics/summary?period=${selectedPeriod}`),
        axios.get("/api/analytics/monthly"),
      ])

      setAnalytics(summaryRes.data)
      setMonthlyData(monthlyRes.data)
    } catch (error) {
      console.error("Error fetching analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading analytics..." />
      </div>
    )
  }

  const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"]

  const pieData = [
    { name: "Cardio", value: analytics?.typeStats?.cardio || 0 },
    { name: "Strength", value: analytics?.typeStats?.strength || 0 },
  ]

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-2 sm:px-4 md:px-8 lg:px-12 py-8 sm:py-10 md:py-12 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics & Progress</h1>
          <p className="text-gray-600 dark:text-gray-400">Track your fitness journey with detailed insights</p>
        </div>

        <div className="mt-4 sm:mt-0">
          <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="input-field">
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last Year</option>
          </select>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-12"
      >
        {[
          {
            title: "Total Workouts",
            value: analytics?.totalStats?.totalWorkouts || 0,
            icon: Activity,
            color: "bg-blue-500",
            textColor: "text-blue-600 dark:text-blue-400",
          },
          {
            title: "Total Calories",
            value: analytics?.totalStats?.totalCalories || 0,
            icon: Flame,
            color: "bg-red-500",
            textColor: "text-red-600 dark:text-red-400",
          },
          {
            title: "Total Duration",
            value: `${Math.round((analytics?.totalStats?.totalDuration || 0) / 60)}h`,
            icon: Clock,
            color: "bg-green-500",
            textColor: "text-green-600 dark:text-green-400",
          },
          {
            title: "Avg. Calories/Workout",
            value: analytics?.totalStats?.averageCalories || 0,
            icon: Target,
            color: "bg-purple-500",
            textColor: "text-purple-600 dark:text-purple-400",
          },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-xl p-8 flex flex-col justify-between transition-shadow duration-200 hover:shadow-2xl"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-base font-semibold text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-4 rounded-xl shadow-md flex items-center justify-center`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 mb-8">
        {/* Daily Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Daily Progress</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>

          {analytics?.dailyData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value, name) => [
                    value,
                    name === "calories" ? "Calories" : name === "duration" ? "Duration (min)" : "Workouts",
                  ]}
                />
                <Legend />
                <Bar dataKey="calories" fill="#3b82f6" name="Calories" />
                <Bar dataKey="duration" fill="#10b981" name="Duration" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No data available for the selected period</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Workout Type Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Workout Types</h2>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>

          {pieData.some((item) => item.value > 0) ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No workout data available</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Monthly Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Monthly Overview</h2>
          <Calendar className="w-5 h-5 text-gray-400" />
        </div>

        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="totalWorkouts" stroke="#3b82f6" strokeWidth={2} name="Workouts" />
              <Line type="monotone" dataKey="totalCalories" stroke="#ef4444" strokeWidth={2} name="Calories" />
              <Line type="monotone" dataKey="totalDuration" stroke="#10b981" strokeWidth={2} name="Duration (min)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No monthly data available</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6"
      >
        <div className="card p-4 sm:p-6 overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Most Active Day</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {analytics?.dailyData?.length > 0
              ? analytics.dailyData.reduce((max, day) => (day.workouts > max.workouts ? day : max)).date
                ? new Date(
                    analytics.dailyData.reduce((max, day) => (day.workouts > max.workouts ? day : max)).date,
                  ).toLocaleDateString("en-US", { weekday: "long" })
                : "No data"
              : "No data available"}
          </p>
        </div>

        <div className="card p-4 sm:p-6 overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Average Session</h3>
          <p className="text-gray-600 dark:text-gray-400">{analytics?.totalStats?.averageDuration || 0} minutes</p>
        </div>

        <div className="card p-4 sm:p-6 overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Preferred Workout</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {analytics?.typeStats?.cardio > analytics?.typeStats?.strength
              ? "Cardio"
              : analytics?.typeStats?.strength > analytics?.typeStats?.cardio
                ? "Strength"
                : "Balanced"}
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default Analytics
