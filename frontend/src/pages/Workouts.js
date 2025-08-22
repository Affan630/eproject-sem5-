"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Edit, Trash2, Search, Calendar, Activity, Clock, Flame, X } from "lucide-react"
import { useForm } from "react-hook-form"
import axios from "axios"
import toast from "react-hot-toast"
import LoadingSpinner from "../components/LoadingSpinner"

// Workout categories and exercises with type
const WORKOUT_CATEGORIES = [
  {
    name: "Full Body",
    exercises: [
      { name: "Burpees", type: "cardio" },
      { name: "Mountain Climbers", type: "cardio" },
      { name: "Jumping Jacks", type: "cardio" },
      { name: "Clean and Press", type: "strength" },
      { name: "Thruster", type: "strength" },
      { name: "Bear Crawl", type: "cardio" },
    ]
  },
  {
    name: "Legs",
    exercises: [
      { name: "Squat", type: "strength" },
      { name: "Lunge", type: "strength" },
      { name: "Leg Press", type: "strength" },
      { name: "Calf Raise", type: "strength" },
      { name: "Deadlift", type: "strength" },
      { name: "Step Up", type: "strength" },
      { name: "Leg Extension", type: "strength" },
      { name: "Leg Curl", type: "strength" },
    ]
  },
  {
    name: "Back",
    exercises: [
      { name: "Pull-up", type: "strength" },
      { name: "Bent-over Row", type: "strength" },
      { name: "Lat Pulldown", type: "strength" },
      { name: "Deadlift", type: "strength" },
      { name: "Superman", type: "strength" },
      { name: "Seated Row", type: "strength" },
      { name: "Good Morning", type: "strength" },
    ]
  },
  {
    name: "Chest",
    exercises: [
      { name: "Bench Press", type: "strength" },
      { name: "Push-up", type: "strength" },
      { name: "Chest Fly", type: "strength" },
      { name: "Incline Press", type: "strength" },
      { name: "Dips", type: "strength" },
      { name: "Decline Press", type: "strength" },
    ]
  },
  {
    name: "Arms",
    exercises: [
      { name: "Bicep Curl", type: "strength" },
      { name: "Tricep Extension", type: "strength" },
      { name: "Hammer Curl", type: "strength" },
      { name: "Tricep Dip", type: "strength" },
      { name: "Skullcrusher", type: "strength" },
      { name: "Preacher Curl", type: "strength" },
    ]
  },
  {
    name: "Shoulders",
    exercises: [
      { name: "Shoulder Press", type: "strength" },
      { name: "Lateral Raise", type: "strength" },
      { name: "Front Raise", type: "strength" },
      { name: "Arnold Press", type: "strength" },
      { name: "Upright Row", type: "strength" },
      { name: "Reverse Fly", type: "strength" },
    ]
  },
  {
    name: "Core",
    exercises: [
      { name: "Plank", type: "cardio" },
      { name: "Crunch", type: "strength" },
      { name: "Russian Twist", type: "strength" },
      { name: "Leg Raise", type: "strength" },
      { name: "Bicycle Crunch", type: "cardio" },
      { name: "Hanging Knee Raise", type: "strength" },
    ]
  },
  {
    name: "Cardio",
    exercises: [
      { name: "Running", type: "cardio" },
      { name: "Cycling", type: "cardio" },
      { name: "Rowing", type: "cardio" },
      { name: "Jump Rope", type: "cardio" },
      { name: "Swimming", type: "cardio" },
      { name: "Elliptical", type: "cardio" },
      { name: "Stair Climber", type: "cardio" },
      { name: "HIIT", type: "cardio" },
    ]
  },
];

const ALL_EXERCISES = WORKOUT_CATEGORIES.flatMap(cat => cat.exercises);

const Workouts = () => {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingWorkout, setEditingWorkout] = useState(null)
  const [filters, setFilters] = useState({
    type: "all",
    search: "",
    startDate: "",
    endDate: "",
  })
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  })
  const [category, setCategory] = useState("");
  const [exerciseInput, setExerciseInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customType, setCustomType] = useState("strength");
  const [showSetsReps, setShowSetsReps] = useState(false);
  const [detailWorkout, setDetailWorkout] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
  } = useForm()

  useEffect(() => {
    fetchWorkouts()
  }, [filters, pagination.currentPage])

  const fetchWorkouts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 10,
        ...(filters.type !== "all" && { type: filters.type }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      })

      const response = await axios.get(`/api/workouts?${params}`)
      setWorkouts(response.data.workouts)
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total,
      })
    } catch (error) {
      toast.error("Failed to fetch workouts")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitWorkout = async (data) => {
    try {
      // Strictly require sets/reps for strength
      if (data.type === "strength") {
        if (!data.sets || isNaN(Number(data.sets)) || Number(data.sets) < 1) {
          toast.error("Sets are required and must be at least 1 for strength exercises.");
          return;
        }
        if (!data.reps || isNaN(Number(data.reps)) || Number(data.reps) < 1) {
          toast.error("Reps are required and must be at least 1 for strength exercises.");
          return;
        }
      }
      // Ensure sets/reps are numbers for strength, and not sent for cardio
      const payload = { ...data };
      if (data.type === "strength") {
        payload.sets = Number(data.sets);
        payload.reps = Number(data.reps);
      } else {
        delete payload.sets;
        delete payload.reps;
      }
      console.log("Submitting workout payload:", payload);
      let response;
      if (editingWorkout) {
        response = await axios.put(`/api/workouts/${editingWorkout._id}`, payload)
        toast.success("Workout updated successfully!")
      } else {
        response = await axios.post("/api/workouts", payload)
        toast.success("Workout added successfully!")
      }
      console.log("Workout API response:", response.data);

      setShowModal(false)
      setEditingWorkout(null)
      reset()
      fetchWorkouts()
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save workout")
    }
  }

  const handleDeleteWorkout = async (id) => {
    setDeleting(true);
    try {
      await axios.delete(`/api/workouts/${id}`)
      toast.success("Workout deleted successfully!")
      fetchWorkouts()
    } catch (error) {
      toast.error("Failed to delete workout")
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const handleEditWorkout = (workout) => {
    setEditingWorkout(workout)
    reset({
      exerciseName: workout.exerciseName,
      type: workout.type,
      duration: workout.duration,
      caloriesBurned: workout.caloriesBurned,
      date: new Date(workout.date).toISOString().split("T")[0],
      notes: workout.notes || "",
    })
    setShowModal(true)
  }

  const filteredWorkouts = workouts.filter((workout) =>
    workout.exerciseName.toLowerCase().includes(filters.search.toLowerCase()),
  )

  const filteredCategory = WORKOUT_CATEGORIES.find(cat => cat.name === category);
  const filteredSuggestions = (filteredCategory ? filteredCategory.exercises : ALL_EXERCISES)
    .filter((ex) => ex.name.toLowerCase().includes(exerciseInput.toLowerCase()) && exerciseInput.length > 0);

  // Determine if selected exercise is strength or cardio
  const selectedExercise = (filteredCategory ? filteredCategory.exercises : ALL_EXERCISES)
    .find(ex => ex.name.toLowerCase() === exerciseInput.toLowerCase());
  const isStrength = selectedExercise ? selectedExercise.type === "strength" : customType === "strength";

  // Show/hide sets/reps fields when exercise changes
  useEffect(() => {
    setShowSetsReps(isStrength && exerciseInput.length > 0);
  }, [exerciseInput, isStrength]);

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-2 sm:px-4 md:px-8 lg:px-12 py-8 sm:py-10 md:py-12 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8"
      >
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-3 font-sans">My Workouts</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Track and manage your fitness activities</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingWorkout(null)
            reset()
            setShowModal(true)
          }}
          className="mt-4 sm:mt-0 btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Workout</span>
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-xl p-4 sm:p-8 mb-8 sm:mb-12 w-full"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search exercises..."
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="cardio">Cardio</option>
              <option value="strength">Strength</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
      </motion.div>

      {/* Workouts List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="Loading workouts..." />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-6 sm:space-y-8">
          {filteredWorkouts.length > 0 ? (
            filteredWorkouts.map((workout, index) => (
              <motion.div
                key={workout._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white/90 dark:bg-gray-900/90 rounded-lg sm:rounded-2xl shadow-lg p-4 sm:p-8 hover:shadow-2xl transition-shadow duration-200 w-full cursor-pointer"
                onClick={() => setDetailWorkout(workout)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <div
                      className={`p-3 rounded-lg ${
                        workout.type === "cardio" ? "bg-red-100 dark:bg-red-900" : "bg-blue-100 dark:bg-blue-900"
                      }`}
                    >
                      <Activity
                        className={`w-6 h-6 ${
                          workout.type === "cardio"
                            ? "text-red-600 dark:text-red-400"
                            : "text-blue-600 dark:text-blue-400"
                        }`}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{workout.exerciseName}</h3>
                      {/* Sets & Reps for strength exercises */}
                      {workout.type === "strength" && workout.sets && workout.reps && (
                        <div className="text-sm text-blue-700 dark:text-blue-300 font-medium mt-1">
                          {workout.sets} sets × {workout.reps} reps
                        </div>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(workout.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{workout.duration} min</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Flame className="w-4 h-4" />
                          <span>{workout.caloriesBurned} cal</span>
                        </div>
                      </div>
                      {workout.notes && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{workout.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={e => { e.stopPropagation(); handleEditWorkout(workout); }}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={e => { e.stopPropagation(); setDeleteTarget(workout._id); }}
                      className="p-2 text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400/60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 sm:py-16">
              <Activity className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No workouts found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {filters.search || filters.type !== "all" || filters.startDate || filters.endDate
                  ? "Try adjusting your filters"
                  : "Start by adding your first workout"}
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setEditingWorkout(null)
                  reset()
                  setShowModal(true)
                }}
                className="btn-primary flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-5 h-5" />
                <span>Add Workout</span>
              </motion.button>
            </div>
          )}
        </motion.div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center mt-8"
        >
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPagination((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }))}
              disabled={pagination.currentPage === 1}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              Previous
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setPagination((prev) => ({ ...prev, currentPage: page }))}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  page === pagination.currentPage
                    ? "text-white bg-blue-600 border border-blue-600"
                    : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setPagination((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }))}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              Next
            </button>
          </div>
        </motion.div>
      )}

      {/* Add/Edit Workout Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 dark:bg-gray-900/95 rounded-lg sm:rounded-2xl shadow-2xl w-full max-w-md mx-auto"
            >
              <div className="flex items-center justify-between p-8 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white font-sans">
                  {editingWorkout ? "Edit Workout" : "Add New Workout"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 focus:outline-none"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit(handleSubmitWorkout)} className="p-4 sm:p-8 space-y-6">
                {/* Category selector */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Workout Category</label>
                  <select
                    value={category}
                    onChange={e => {
                      setCategory(e.target.value);
                      setExerciseInput("");
                      setValue("exerciseName", "", { shouldValidate: true });
                    }}
                    className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                  >
                    <option value="">Select category</option>
                    {WORKOUT_CATEGORIES.map(cat => (
                      <option key={cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                {/* Exercise selector */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Exercise Name
                  </label>
                  <input
                    type="text"
                    className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                    placeholder="e.g., Running, Push-ups"
                    value={exerciseInput}
                    onChange={e => {
                      setExerciseInput(e.target.value);
                      setValue("exerciseName", e.target.value, { shouldValidate: true });
                      setShowSuggestions(true);
                      // If custom, show type selector
                      const found = (filteredCategory ? filteredCategory.exercises : ALL_EXERCISES)
                        .find(ex => ex.name.toLowerCase() === e.target.value.toLowerCase());
                      if (!found) setCustomType("strength");
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 100)}
                  />
                  {/* Suggestions dropdown */}
                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <ul className="absolute z-10 w-full bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 rounded-xl mt-1 max-h-40 overflow-y-auto shadow-xl">
                      {filteredSuggestions.map((suggestion) => (
                        <li
                          key={suggestion.name}
                          className="px-4 py-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors duration-150"
                          onMouseDown={() => {
                            setExerciseInput(suggestion.name);
                            setValue("exerciseName", suggestion.name, { shouldValidate: true });
                            setShowSuggestions(false);
                          }}
                        >
                          {suggestion.name}
                        </li>
                      ))}
                    </ul>
                  )}
                  {/* If custom exercise, let user pick type */}
                  {!selectedExercise && exerciseInput.length > 0 && (
                    <div className="mt-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exercise Type</label>
                      <select
                        value={customType}
                        onChange={e => setCustomType(e.target.value)}
                        className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                      >
                        <option value="strength">Strength (sets & reps)</option>
                        <option value="cardio">Cardio/Time</option>
                      </select>
                    </div>
                  )}
                  {errors.exerciseName && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.exerciseName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                  <select {...register("type", { required: "Type is required" })} className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full">
                    <option value="">Select type</option>
                    <option value="cardio">Cardio</option>
                    <option value="strength">Strength</option>
                  </select>
                  {errors.type && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.type.message}</p>}
                </div>

                {/* Sets & Reps fields for strength exercises */}
                {showSetsReps && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sets</label>
                      <input
                        {...register("sets", { required: "Sets are required for strength exercises", min: 1 })}
                        type="number"
                        className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                        placeholder="e.g., 3"
                        min={1}
                      />
                      {errors.sets && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.sets.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reps</label>
                      <input
                        {...register("reps", { required: "Reps are required for strength exercises", min: 1 })}
                        type="number"
                        className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                        placeholder="e.g., 10"
                        min={1}
                      />
                      {errors.reps && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.reps.message}</p>}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Duration (minutes)
                    </label>
                    <input
                      {...register("duration", {
                        required: "Duration is required",
                        min: { value: 1, message: "Duration must be at least 1 minute" },
                      })}
                      type="number"
                      className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                      placeholder="30"
                    />
                    {errors.duration && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.duration.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Calories Burned
                    </label>
                    <input
                      {...register("caloriesBurned", {
                        required: "Calories burned is required",
                        min: { value: 0, message: "Calories must be 0 or more" },
                      })}
                      type="number"
                      className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full"
                      placeholder="200"
                    />
                    {errors.caloriesBurned && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.caloriesBurned.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <input {...register("date", { required: "Date is required" })} type="date" className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm w-full" />
                  {errors.date && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.date.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes (optional)
                  </label>
                  <textarea
                    {...register("notes")}
                    rows={3}
                    className="input-field text-base px-4 py-3 rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-400/60 focus:outline-none transition-all duration-200 shadow-sm resize-none w-full"
                    placeholder="Any additional notes about your workout..."
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-4 sm:px-6 py-2 rounded-lg sm:rounded-xl text-base font-semibold">
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="btn-primary px-4 sm:px-6 py-2 rounded-lg sm:rounded-xl text-base font-bold bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/60"
                  >
                    {editingWorkout ? "Update Workout" : "Add Workout"}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workout Detail Modal */}
      <AnimatePresence>
        {detailWorkout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto"
            onClick={() => setDetailWorkout(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white/95 dark:bg-gray-900/95 rounded-lg sm:rounded-2xl shadow-2xl w-full max-w-md mx-auto p-6 sm:p-10"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white font-sans">
                  {detailWorkout.exerciseName}
                </h2>
                <button
                  onClick={() => setDetailWorkout(null)}
                  className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 focus:outline-none"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-200">
                  <span className="font-semibold">Type:</span> {detailWorkout.type.charAt(0).toUpperCase() + detailWorkout.type.slice(1)}
                </div>
                {detailWorkout.type === "strength" && (
                  (() => {
                    console.log('Detail modal workout:', detailWorkout);
                    let sets = detailWorkout.sets;
                    let reps = detailWorkout.reps;
                    // Accept both string and number, fallback to 0 if falsy
                    sets = sets !== undefined && sets !== null && sets !== "" ? sets : 0;
                    reps = reps !== undefined && reps !== null && reps !== "" ? reps : 0;
                    return (
                      <div className="flex items-center gap-2 text-base text-blue-700 dark:text-blue-300">
                        <span className="font-semibold">Sets × Reps:</span> {sets} × {reps}
                      </div>
                    );
                  })()
                )}
                <div className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-200">
                  <Calendar className="w-5 h-5" />
                  <span>{new Date(detailWorkout.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-200">
                  <Clock className="w-5 h-5" />
                  <span>{detailWorkout.duration} min</span>
                </div>
                <div className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-200">
                  <Flame className="w-5 h-5" />
                  <span>{detailWorkout.caloriesBurned} cal</span>
                </div>
                {detailWorkout.notes && (
                  <div className="text-base text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">Notes:</span> {detailWorkout.notes}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-2 sm:p-4 z-50"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white/95 dark:bg-gray-900/95 rounded-lg sm:rounded-2xl shadow-2xl w-full max-w-sm mx-auto p-6 sm:p-8 text-center"
            >
              <Trash2 className="w-12 h-12 mx-auto text-red-500 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Workout?</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">Are you sure you want to delete this workout? This action cannot be undone.</p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="px-6 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteWorkout(deleteTarget)}
                  className="px-6 py-2 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Workouts
