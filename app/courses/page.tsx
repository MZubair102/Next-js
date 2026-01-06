"use client";

import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Listbox, Transition } from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";
import {COURSE_LEVELS, INTAKE_MONTHS, COUNTRIES, CURRENCIES } from "../../app/constants/coursesEnums";

// Define your enums (replace with your actual constants file if needed)
// const COURSE_LEVELS = ["Undergraduate", "Postgraduate", "PhD", "Diploma", "Certificate"] as const;

// const INTAKE_MONTHS = [
//   "January",
//   "February",
//   "March",
//   "April",
//   "May",
//   "June",
//   "July",
//   "August",
//   "September",
//   "October",
//   "November",
//   "December",
// ] as const;

// const COUNTRIES = [
//   "United States",
//   "United Kingdom",
//   "Canada",
//   "Australia",
//   "Germany",
//   "France",
//   "India",
//   "New Zealand",
//   "Ireland",
//   "Netherlands",
// ] as const;

// const CURRENCIES = ["USD", "EUR", "GBP", "AUD", "CAD", "INR"] as const;

interface UniversityFormValues {
  universityName: string;
  courseName: string;
  country: string;
  courseLevel: string;
  courseDuration: string;
  annualFee: number;
  intake: string;
  currency: typeof CURRENCIES[number];
}

export default function UniversityForm() {
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialValues: UniversityFormValues = {
    universityName: "",
    courseName: "",
    country: "",
    courseLevel: "",
    courseDuration: "",
    annualFee: 0,
    intake: "",
    currency: "USD", // Default currency
  };

  const validationSchema = Yup.object({
    universityName: Yup.string().required("University name is required"),
    courseName: Yup.string().required("Course name is required"),
    country: Yup.string()
      .oneOf(COUNTRIES, "Invalid country selected")
      .required("Country is required"),
    courseLevel: Yup.string()
      .oneOf(COURSE_LEVELS, "Invalid course level")
      .required("Course level is required"),
    courseDuration: Yup.string().required("Course duration is required"),
    annualFee: Yup.number()
      .min(0, "Fee must be at least 0")
      .required("Annual fee is required"),
    intake: Yup.string()
      .oneOf(INTAKE_MONTHS, "Invalid intake")
      .required("Intake is required"),
    currency: Yup.string()
      .oneOf(CURRENCIES, "Invalid currency")
      .required("Currency is required"),
  });

  const handleSubmit = async (
    values: UniversityFormValues,
    { resetForm }: any
  ) => {
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setSuccess(null);
      } else {
        setSuccess("Course added successfully!");
        setError(null);
        resetForm();
      }
    } catch (err) {
      setError("Failed to connect. Please try again.");
      setSuccess(null);
    }
  };

  // Fixed Custom Dropdown Component
  const CustomDropdown = ({ field, form, options, placeholder }: any) => {
    const selectedOption = options.find((opt: string) => opt === field.value);

    return (
      <Listbox
        value={field.value}
        onChange={(value) => form.setFieldValue(field.name, value)}
      >
        {({ open }) => (
          <div className="relative">
            <Listbox.Button className="w-full px-5 py-4 bg-white/80 border border-white/30 rounded-xl text-left flex items-center justify-between text-white focus:outline-none focus:ring-4 focus:ring-red-500/50 focus:border-red-400 transition">
              <span
                className={
                  selectedOption || field.value ? "text-black" : "text-gray-400"
                }
              >
                {selectedOption || placeholder}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-red-400 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
              />
            </Listbox.Button>

            <Transition
              show={open}
              enter="transition ease-out duration-100"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Listbox.Options className="absolute z-50 mt-2 w-full max-h-60 overflow-auto bg-gray-200 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl py-2">
                {options.map((option: string) => (
                  <Listbox.Option
                    key={option}
                    value={option}
                    className={({ active }) =>
                      `cursor-pointer select-none px-5 py-3 mx-2 rounded-lg transition ${
                        active ? "bg-red-300 text-b" : "text-black-100"
                      }`
                    }
                  >
                    {({ selected }) => (
                      <div className="flex items-center justify-between">
                        <span
                          className={selected ? "font-semibold" : "font-medium"}
                        >
                          {option}
                        </span>
                        {selected && <Check className="w-5 h-5 text-green-400" />}
                      </div>
                    )}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </Transition>
          </div>
        )}
      </Listbox>
    );
  };

  return (
    <div className="min-h-screen bg-white/50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" /> */}

      <div className="relative z-10 w-full max-w-6xl">
        <div className="bg-gray-200 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="bg-white/100 px-8 py-10 text-center">
            <h2 className="text-3xl font-bold text-black tracking-tight">
              Add New Course
            </h2>
            <p className="mt-3 text-gray-600 text-lg">
              Fill in the details to add a university course
            </p>
          </div>

          <div className="p-6 md:p-10 lg:p-12">
            {success && (
              <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 text-green-100 rounded-xl text-center font-medium">
                {success}
              </div>
            )}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 text-red-100 rounded-xl text-center font-medium">
                {error}
              </div>
            )}

            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              <Form className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* University Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    University Name
                  </label>
                  <Field
                    type="text"
                    name="universityName"
                    placeholder="e.g. Harvard University"
                    className="w-full px-5 py-4 bg-white/80 border border-white/30 rounded-xl text-black placeholder-black-400 focus:outline-none focus:ring-4 focus:ring-red-500/50 focus:border-red-400 transition"
                  />
                  <ErrorMessage
                    name="universityName"
                    component="div"
                    className="text-red-400 text-sm mt-2"
                  />
                </div>

                {/* Course Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    Course Name
                  </label>
                  <Field
                    type="text"
                    name="courseName"
                    placeholder="e.g. Master of Computer Science"
                    className="w-full px-5 py-4 bg-white/80 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-red-500/50 focus:border-red-400 transition"
                  />
                  <ErrorMessage
                    name="courseName"
                    component="div"
                    className="text-red-400 text-sm mt-2"
                  />
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    Country
                  </label>
                  <Field
                    name="country"
                    component={CustomDropdown}
                    options={COUNTRIES}
                    placeholder="Select country"
                  />
                  <ErrorMessage
                    name="country"
                    component="div"
                    className="text-red-400 text-sm mt-2"
                  />
                </div>

                {/* Course Level */}
                <div>
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    Course Level
                  </label>
                  <Field
                    name="courseLevel"
                    component={CustomDropdown}
                    options={COURSE_LEVELS}
                    placeholder="Select level"
                  />
                  <ErrorMessage
                    name="courseLevel"
                    component="div"
                    className="text-red-400 text-sm mt-2"
                  />
                </div>

                {/* Course Duration & Intake */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    Course Duration & Intake Month
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Field
                        type="text"
                        name="courseDuration"
                        placeholder="e.g. 2 Years"
                        className="w-full px-5 py-4 bg-white/80 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-red-500/50 focus:border-red-400 transition"
                      />
                      <ErrorMessage
                        name="courseDuration"
                        component="div"
                        className="text-red-400 text-sm mt-2"
                      />
                    </div>

                    <div>
                      <Field
                        name="intake"
                        component={CustomDropdown}
                        options={INTAKE_MONTHS}
                        placeholder="Select intake month"
                      />
                      <ErrorMessage
                        name="intake"
                        component="div"
                        className="text-red-400 text-sm mt-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Annual Fee & Currency */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black-100 mb-2">
                    Annual Fee & Currency
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <Field
                        type="number"
                        name="annualFee"
                        placeholder="25000"
                        className="w-full px-5 py-4 bg-white/80 border border-white/30 rounded-xl text-black placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-red-500/50 focus:border-red-400 transition"
                      />
                      <ErrorMessage
                        name="annualFee"
                        component="div"
                        className="text-red-400 text-sm mt-2"
                      />
                    </div>

                    <div>
                      <Field
                        name="currency"
                        component={CustomDropdown}
                        options={CURRENCIES}
                        placeholder="Currency"
                      />
                      <ErrorMessage
                        name="currency"
                        component="div"
                        className="text-red-400 text-sm mt-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="md:col-span-2 mt-8">
                  <button
                    type="submit"
                    className="w-full py-5 bg-red-500 hover:bg-red-700 text-white text-lg font-bold rounded-xl shadow-lg transform transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-500/50"
                  >
                    Add Course
                  </button>
                </div>
              </Form>
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
}




