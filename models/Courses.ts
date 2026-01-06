import mongoose, { Schema, models, Model, Document } from "mongoose";
import {
  COURSE_LEVELS,
  INTAKE_MONTHS,
  COUNTRIES,
  CURRENCIES,
} from "../app/constants/coursesEnums";


export interface ICourses extends Document {
  universityName: string;
  courseName: string;
  country: (typeof COUNTRIES)[number];
  currency: (typeof CURRENCIES)[number];
  courseLevel: (typeof COURSE_LEVELS)[number];
  courseDuration: string;
  annualFee: number;
  intake: (typeof INTAKE_MONTHS)[number][];
  createdAt: Date;
  updatedAt: Date;
}

const CoursesSchema = new Schema<ICourses>(
  {
    universityName: {
      type: String,
      required: true,
      trim: true,
    },

    courseName: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      required: true,
      trim: true,
      enum: {
        values: COUNTRIES,
        message: "Invalid country selected",
      },
    },

    courseLevel: {
      type: String,
      required: true,
      enum: {
        values: COURSE_LEVELS,
        message: "Invalid course level",
      },
    },

    courseDuration: {
      type: String,
      required: true,
      trim: true, // e.g. "3 Years", "18 Months"
    },

    annualFee: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      required: true,
      enum: {
        values: CURRENCIES,
        message: "{VALUE} is not a supported currency",
      },
      default: "USD",
      uppercase: true,
    },

    intake: {
      type: [String],
      required: true,
      enum: {
        values: INTAKE_MONTHS,
        message: "Invalid intake month",
      },
    },
  },
  { timestamps: true }
);

const Courses: Model<ICourses> =
  models.Courses || mongoose.model<ICourses>("Courses", CoursesSchema);

export default Courses;
