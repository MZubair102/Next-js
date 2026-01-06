import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Courses, { ICourses } from "@/models/Courses";

// export async function GET() {
//   try {
//     await connectDB();

//     const courses: ICourses[] = await Courses.find().sort({ createdAt: -1 });
//     return NextResponse.json({success: true, message: "Courses fetched Successfully", courses, status: 200 });
//   } catch (err: any) {
//     console.error(err);
//     return NextResponse.json({ error: "Failed to fetch couress" }, { status: 500 });
//   }
// }

// Example (Next.js API route)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    // Extract query parameters
    const search = searchParams.get("search")?.trim();
    const country = searchParams.get("country");
    const level = searchParams.get("level");
    const intake = searchParams.get("intake");
    const currency = searchParams.get("currency");
    const minBudgetParam = searchParams.get("minBudget");
    const maxBudgetParam = searchParams.get("maxBudget");

    // Build filter object
    const filter: any = {};

    // Text search (course name or university name)
    if (search) {
      filter.$or = [
        { courseName: { $regex: search, $options: "i" } },
        { universityName: { $regex: search, $options: "i" } },
      ];
    }

    // Country filter (multiple countries comma-separated)
    if (country) {
      const countries = country.split(",").map((c) => c.trim());
      filter.country = { $in: countries };
    }

    // Study level
    if (level) {
      filter.courseLevel = level;
    }

    // Intake month
    if (intake) {
      filter.intake = intake;
    }

    // Currency
    if (currency) {
      filter.currency = currency;
    }

    // Budget filters
    if (minBudgetParam || maxBudgetParam) {
      filter.annualFee = {};

      if (minBudgetParam) {
        const min = Number(minBudgetParam);
        if (!isNaN(min)) {
          filter.annualFee.$gte = min;
        }
      }

      if (maxBudgetParam) {
        const max = Number(maxBudgetParam);
        if (!isNaN(max)) {
          filter.annualFee.$lte = max;
        }
      }
    }

    // Fetch courses with filter
    const courses = await Courses.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      {
        success: true,
        courses,
        count: courses.length,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch courses",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const { universityName, courseName, country, courseLevel, courseDuration, annualFee, intake, currency } = body;

    // Validate required fields
    if (!universityName || !courseName || !country || !courseLevel || !courseDuration || !annualFee || !intake?.length || !currency) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const newCourses = await Courses.create({
      universityName,
      courseName,
      country,
      courseLevel,
      courseDuration,
      annualFee,
      intake,
      currency,
    });

    return NextResponse.json({ success: true, message: "University Course added Successfully",status: 201, newCourses });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || "Failed to create university" }, { status: 500 });
  }
}
