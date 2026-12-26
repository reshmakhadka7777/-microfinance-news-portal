
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import News from "../../../models/News";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../lib/auth";

// GET: Retrieve all published news articles
export async function GET() {
  try {
    await connectDB();

    const news = await News.find({ status: "published" })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: news.length,
      data: news,
    });
  } catch (error) {
    console.error("Error fetching news:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch news" },
      { status: 500 }
    );
  }
}

// POST: Create a new news article
export async function POST(request) {
  try {
    // Check admin authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    const admin = token
      ? await verifyAdminToken(token)
      : null;

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in as admin.",
        },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();

   const {
  title,
  slug,
  category,
  excerpt,
  content,
  imageUrl,
  author,
  sourceName,
  sourceUrl,
  isFeatured,
  isBreaking,
  status,
} = body;

    if (!title || !slug || !category || !excerpt || !content) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required fields",
        },
        { status: 400 }
      );
    }

    const newNews = await News.create({
  title,
  slug,
  category,
  excerpt,
  content,
  imageUrl,
  author,
  sourceName,
  sourceUrl,
  isFeatured,
  isBreaking,
  status,
});

    return NextResponse.json(
      {
        success: true,
        message: "News article created successfully!",
        data: newNews,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating news:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This news slug already exists",
        },
        { status: 409 }
      );
    }

    if (error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid news article data",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create news article" },
      { status: 500 }
    );
  }
}
