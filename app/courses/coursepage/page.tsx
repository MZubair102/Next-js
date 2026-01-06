"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  MapPin,
  GraduationCap,
  Search,
  Filter,
  X,
  ChevronDown,
  Clock,
  Heart,
  Share2,
  Menu,
} from "lucide-react";
import {
  COURSE_LEVELS,
  INTAKE_MONTHS,
  COUNTRIES,
  CURRENCIES,
} from "../../constants/coursesEnums";

interface Course {
  _id: string;
  universityName: string;
  courseName: string;
  country: string;
  courseLevel: string;
  courseDuration: string;
  annualFee: number;
  intake: string;
  currency: string;
}

const COURSES_PER_PAGE = 8; // Adjust as needed

export default function CoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedIntake, setSelectedIntake] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("");

  // Budget range
  const [minBudget, setMinBudget] = useState<number>(0);
  const [maxBudget, setMaxBudget] = useState<number>(50000);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);

  // UI states
  const [showFilterSidebar, setShowFilterSidebar] = useState(false);
  const [countrySearchTerm, setCountrySearchTerm] = useState("");
  const [showIntakeDropdown, setShowIntakeDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  const FIXED_MIN = 0;
  const FIXED_MAX = 50000;
  const STEP = 1000;

  // Fetch courses
  const loadCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const query = searchParams.toString();
      const url = `/api/courses${query ? `?${query}` : ""}`;

      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch courses");

      const data = await res.json();
      const courseList: Course[] = data.courses || [];

      setCourses(courseList);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load courses. Please try again later.");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [searchParams]);

  // Initialize from URL
  useEffect(() => {
    const pageParam = searchParams.get("page");
    const minParam = searchParams.get("minBudget");
    const maxParam = searchParams.get("maxBudget");

    // Page
    if (pageParam) {
      const pageNum = Number(pageParam);
      if (pageNum > 0) setCurrentPage(pageNum);
    } else {
      setCurrentPage(1);
    }

    // Budget
    let newMin = FIXED_MIN;
    let newMax = FIXED_MAX;

    if (minParam) {
      const val = Number(minParam);
      if (val >= FIXED_MIN && val <= FIXED_MAX) newMin = val;
    }

    if (maxParam) {
      const val = Number(maxParam);
      if (val >= FIXED_MIN && val <= FIXED_MAX) newMax = val;
    }

    if (newMin > newMax) {
      newMin = FIXED_MIN;
      newMax = FIXED_MAX;
    }

    setMinBudget(newMin);
    setMaxBudget(newMax);
  }, [searchParams]);

  // Sync filters & page to URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();

      if (searchTerm.trim()) params.set("search", searchTerm.trim());
      if (selectedCountries.length > 0)
        params.set("country", selectedCountries.join(","));
      if (selectedLevel) params.set("level", selectedLevel);
      if (selectedIntake) params.set("intake", selectedIntake);
      if (selectedCurrency) params.set("currency", selectedCurrency);

      if (minBudget > FIXED_MIN) params.set("minBudget", minBudget.toString());
      params.set("maxBudget", maxBudget.toString());

      if (currentPage > 0) params.set("page", currentPage.toString());

      const query = params.toString();
      router.push(`?${query || ""}`, { scroll: false });
    }, 500);

    return () => clearTimeout(timer);
  }, [
    searchTerm,
    selectedCountries,
    selectedLevel,
    selectedIntake,
    selectedCurrency,
    minBudget,
    maxBudget,
    currentPage,
    router,
  ]);

  // Pagination logic
  const totalPages = Math.ceil(courses.length / COURSES_PER_PAGE);
  const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
  const endIndex = startIndex + COURSES_PER_PAGE;
  const currentCourses = courses.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handlers
  const handleMinChange = (value: number) => {
    if (value <= maxBudget) setMinBudget(value);
  };

  const handleMaxChange = (value: number) => {
    if (value >= minBudget) setMaxBudget(value);
  };

  const toggleCountry = (country: string) => {
    setSelectedCountries((prev) =>
      prev.includes(country)
        ? prev.filter((c) => c !== country)
        : [...prev, country]
    );
  };

  const toggleAllCountries = () => {
    setSelectedCountries(
      selectedCountries.length === COUNTRIES.length ? [] : [...COUNTRIES]
    );
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCountries([]);
    setSelectedLevel("");
    setSelectedIntake("");
    setSelectedCurrency("");
    setMinBudget(FIXED_MIN);
    setMaxBudget(FIXED_MAX);
    setCurrentPage(1);
    setCountrySearchTerm("");
    router.push("/", { scroll: false });
  };

  const filteredCountries = COUNTRIES.filter((country) =>
    country.toLowerCase().includes(countrySearchTerm.toLowerCase())
  );

  const isAllCountriesSelected = selectedCountries.length === COUNTRIES.length;

  return (
    <div className="min-h-screen bg-white/90 py-12 px-12 relative">
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-6">
          <div>
            <h1 className="text-4xl md:text-2xl font-bold text-black/80 tracking-tight">
              University Courses
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Total: <span className="font-bold text-gray-600">{courses.length}</span> courses
            </p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 w-50">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 w-5 h-5" />
              <input
                type="text"
                placeholder="Search course or university..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-200 border border-white/20 rounded-xl text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
            </div>

            <button
              onClick={() => setShowFilterSidebar(true)}
              className="flex items-center gap-2 px-5 py-3 bg-gray-200 border border-white/20 rounded-xl text-gray-600 hover:bg-gray-300 transition focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              <Menu className="w-5 h-5" />
              Filters
            </button>
          </div>
        </div>

        {/* Course Grid */}
        {!loading && !error && currentCourses.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ">
              {currentCourses.map((course) => (
                <div
                  key={course._id}
                  className="bg-gray-100 rounded-2xl   shadow-lg shadow-black/40 border border-gray-200 overflow-hidden hover:scale-105 transition-transform duration-300 flex flex-col h-full"
                >
                  {/* Image */}
                  <div className="relative w-full h-38 p-2">
                    <div className="w-full h-full rounded-xl overflow-hidden shadow-lg shadow-black/20">
                      <img
                        src="https://images.pexels.com/photos/2305098/pexels-photo-2305098.jpeg"
                        alt={course.courseName}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </div>

                    {/* Logo and University Name */}
                    <div className="absolute top-4 left-2 w-[60%] bg-white/70 p-1 rounded-tr-xl flex items-center gap-2">
                      <div className="w-8 h-8 relative flex-shrink-0 rounded-full overflow-hidden">
                        <img
                          src="https://images.unsplash.com/photo-1728206379417-29fac7328c2f?q=80&w=388&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                          alt={course.universityName}
                          className="w-full h-full object-cover object-center rounded-full"
                        />
                      </div>
                      <div className="py-1">
                        <p className="leading-none text-xs font-medium cursor-pointer line-clamp-2">
                          {course.universityName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="px-3 py-1 flex flex-col flex-1 justify-between">
                    <h3 className="text-sm font-semibold text-gray-800 mb-3 truncate hover:underline cursor-pointer">
                      {course.courseName}
                    </h3>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-gray-500 text-sm flex-1">
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 mr-2 text-red-400 shrink-0" />
                        <span className="truncate text-xs">{course.country}</span>
                      </div>
                      <div className="flex items-center">
                        <GraduationCap className="w-3 h-3 mr-2 text-red-400 shrink-0" />
                        <span className="truncate text-xs">{course.courseLevel}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-2 text-red-400 shrink-0" />
                        <span className="truncate text-xs">{course.intake}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-2 text-red-400 shrink-0" />
                        <span className="truncate text-xs">{course.courseDuration}</span>
                      </div>
                    </div>

                    <div className="mt-5 py-2 border-t border-gray-500">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 text-xs">Annual Fee</span>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-gray-500">
                            {course.annualFee.toLocaleString()}
                          </span>
                          <span className="px-2 text-xs font-medium text-red-400">
                            {course.currency}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-red-400 px-6 py-3 text-center text-white mt-auto">
                    <p className="text-xs">
                      Next intake: <span className="font-semibold">{course.intake}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Your Custom Pagination */}
            {courses.length > 0 && totalPages > 1 && (
              <div className="flex items-center gap-3 justify-center mt-12 flex-wrap">
                {/* First Page */}
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg p-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M15.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 010 1.414z"
                      clipRule="evenodd"
                    />
                    <path
                      fillRule="evenodd"
                      d="M9.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L5.414 10l4.293 4.293a1 1 0 010 1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {/* Previous */}
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg p-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {/* Page Numbers - Desktop */}
                <div className="hidden sm:flex space-x-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`rounded-lg px-4 py-2 font-medium transition-colors duration-200 ${
                        currentPage === page
                          ? "bg-red-400 text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-red-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                {/* Mobile Page Indicator */}
                <div className="flex sm:hidden items-center">
                  <span className="text-gray-700 font-bold px-3">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>

                {/* Next */}
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg p-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {/* Last Page */}
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg p-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 15.707a1 1 0 001.414 0l5-5a1 1 0 000-1.414l-5-5a1 1 0 00-1.414 1.414L8.586 10l-4.293 4.293a1 1 0 000 1.414z"
                      clipRule="evenodd"
                    />
                    <path
                      fillRule="evenodd"
                      d="M10.293 15.707a1 1 0 001.414 0l5-5a1 1 0 000-1.414l-5-5a1 1 0 00-1.414 1.414L14.586 10l-4.293 4.293a1 1 0 000 1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}

        {/* Loading / Error / Empty */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-400"></div>
            <p className="mt-6 text-gray-600 text-lg">Loading courses...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-20 bg-red-100 rounded-3xl border border-red-300">
            <p className="text-xl text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div className="text-center py-20 bg-gray-100 rounded-3xl border border-gray-300">
            <p className="text-2xl text-gray-600">No courses match your filters.</p>
            <button
              onClick={clearFilters}
              className="mt-4 text-red-500 hover:text-red-700 underline font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Filter Sidebar */}
      {showFilterSidebar && (
        <div className="fixed inset-0 z-50 flex justify-start">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowFilterSidebar(false)}
          />

          <div className="relative w-full max-w-md h-full bg-gray-200 backdrop-blur-xl border-l border-white/20 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-black-100 flex items-center gap-3">
                <Filter className="w-6 h-6 text-gray-800" />
                Filters
              </h2>
              <button onClick={() => setShowFilterSidebar(false)}>
                <X className="w-7 h-7 text-black-100 hover:text-red-400" />
              </button>
            </div>

            {/* Country Filter */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-black-100 mb-3">
                Country
              </h3>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search countries..."
                  value={countrySearchTerm}
                  onChange={(e) => setCountrySearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/80 border border-white/20 rounded-lg text- placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 text-sm"
                />
              </div>

              <label className="flex items-center gap-3 py-2 text-black-100 font-medium cursor-pointer mb-3 border-b border-gray-600 pb-3">
                <input
                  type="checkbox"
                  checked={isAllCountriesSelected}
                  onChange={toggleAllCountries}
                  className="w-5 h-5 accent-red-600 rounded"
                />
                <span>All Countries</span>
              </label>

              <div className="space-y-1 max-h-60 overflow-y-auto bg-white/50 px-4  py-2 rounded-lg">
                {filteredCountries.map((country) => (
                  <label
                    key={country}
                    className="flex items-center  gap-3 py-2 text-black-100 hover:text-gray-600 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCountries.includes(country)}
                      onChange={() => toggleCountry(country)}
                      className="w-5 h-5 accent-red-400 rounded"
                    />
                    <span className="text-sm">{country}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Study Level */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-black-100 mb-3">
                Study Level
              </h3>
              <div className="space-y-2">
                <label className="flex items-center gap-3 py-2 text-black-100 hover:text-gray-600 cursor-pointer">
                  <input
                    type="radio"
                    name="level"
                    checked={selectedLevel === ""}
                    onChange={() => setSelectedLevel("")}
                    className="w-5 h-5 accent-red-400"
                  />
                  <span className="text-sm">None</span>
                </label>
                {COURSE_LEVELS.map((level) => (
                  <label
                    key={level}
                    className="flex items-center gap-3 py-2 text-black-100 hover:text-gray-600 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="level"
                      checked={selectedLevel === level}
                      onChange={() => setSelectedLevel(level)}
                      className="w-5 h-5 accent-red-400"
                    />
                    <span className="text-sm">{level}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Intake Month */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-black-100 mb-3">
                Intake Month
              </h3>
              <div className="relative">
                <button
                  onClick={() => setShowIntakeDropdown(!showIntakeDropdown)}
                  className="w-full px-4 py-3 bg-white/80 border border-white/20 rounded-lg flex items-center justify-between text- hover:bg-gray-100 transition placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 text-sm"
                >
                  <span>{selectedIntake || "Select Intake"}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-red-400 transition-transform ${
                      showIntakeDropdown ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showIntakeDropdown && (
                  <div className="absolute z-10 mt-2 w-full bg-white/80 backdrop-blur-xl border border-white/20 rounded-lg shadow-2xl overflow-hidden">
                    <button
                      onClick={() => {
                        setSelectedIntake("");
                        setShowIntakeDropdown(false);
                      }}
                      className="w-full px-4 py-3 text-left text-black-100 hover:bg-red-300 hover:text- transition"
                    >
                      Select Intake
                    </button>
                    {INTAKE_MONTHS.map((intake) => (
                      <button
                        key={intake}
                        onClick={() => {
                          setSelectedIntake(intake);
                          setShowIntakeDropdown(false);
                        }}
                        className="w-full px-4 py-3 text-left text-black-100 hover:bg-red-300 hover:text- transition"
                      >
                        {intake}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Filter by Budget - Separate Min & Max Sliders */}
            <div className="mb-10">
              <h3 className="text-lg font-semibold text-black-100 mb-4">
                Filter by Budget
              </h3>
              <div className="bg-white/80 border border-white/15 rounded-xl p-6 space-y-8">
                {/* Currency Dropdown */}
                <div>
                  <label className="block text-sm text-black-100 mb-2">
                    Select Currency
                  </label>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setShowCurrencyDropdown(!showCurrencyDropdown)
                      }
                      className={`w-full px-4 py-3 bg-white/80 border-1 ${
                        selectedCurrency ? "border-white/80" : "border-gray-400"
                      } rounded-lg flex items-center justify-between text-black hover:bg-gray-200 transition`}
                    >
                      <span>{selectedCurrency || "All Currencies"}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-red-400 transition-transform ${
                          showCurrencyDropdown ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showCurrencyDropdown && (
                      <div className="absolute z-20 mt-2 w-full bg-gray-200 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl overflow-hidden">
                        <button
                          onClick={() => {
                            setSelectedCurrency("");
                            setShowCurrencyDropdown(false);
                          }}
                          className="w-full px-5 py-3.5 text-left text-black-200 hover:bg-red-300 hover:text-black transition"
                        >
                          All Currencies
                        </button>
                        {CURRENCIES.map((currency) => (
                          <button
                            key={currency}
                            onClick={() => {
                              setSelectedCurrency(currency);
                              setShowCurrencyDropdown(false);
                            }}
                            className="w-full px-5 py-3.5 text-left text-black-100 hover:bg-red-300 hover:text-black transition"
                          >
                            {currency}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Min & Max Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-200 rounded-xl p-4 text-center border border-white/20">
                    <p className="text-sm text-black-100">Minimum Fee</p>
                    <p className="text-2xl font-semibold text-black mt-1">
                      {minBudget.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-200 rounded-xl p-4 text-center border border-white/20">
                    <p className="text-sm text-black-100">Maximum Fee</p>
                    <p className="text-2xl font-semibold text-black mt-1">
                      {maxBudget.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Separate Min Slider */}
                <div>
                  <label className="block text-sm text-black-100 mb-2">
                    Minimum Annual Fee
                  </label>
                  <input
                    type="range"
                    min={FIXED_MIN}
                    max={FIXED_MAX}
                    step={STEP}
                    value={minBudget}
                    onChange={(e) => handleMinChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-400"
                    style={{
                      background: `linear-gradient(to right,
                    #f87171 0%,
                    #f87171 ${(minBudget / FIXED_MAX) * 100}%,
                    #9ca3af ${(minBudget / FIXED_MAX) * 100}%,
                    #9ca3af 100%)`,
                    }}
                  />
                  <div className="flex justify-between mt-1 text-xs text-black-100">
                    <span>0</span>
                    <span>50,000</span>
                  </div>
                </div>

                {/* Separate Max Slider */}
                <div>
                  <label className="block text-sm text-black-100 mb-2">
                    Maximum Annual Fee
                  </label>
                  <input
                    type="range"
                    min={FIXED_MIN}
                    max={FIXED_MAX}
                    step={STEP}
                    value={maxBudget}
                    onChange={(e) => handleMaxChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    style={{
                      background: `linear-gradient(to right,
                      #f87171 0%,
                      #f87171 ${(maxBudget / FIXED_MAX) * 100}%,
                      #9ca3af ${(maxBudget / FIXED_MAX) * 100}%,
                      #9ca3af 100%)`,
                    }}
                  />
                  <div className="flex justify-between mt-1 text-xs text-black-100">
                    <span>0</span>
                    <span>50,000</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clear Filters */}
            <button
              onClick={clearFilters}
              className="w-full py-4 bg-red-400 font-bold hover:bg-red-800 border border-white/20 text-white rounded-xl transition mt-6"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}