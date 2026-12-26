
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../../lib/mongodb";
import News from "../../../../models/News";
import { verifyAdminToken } from "../../../../lib/auth";

// GET: Retrieve all news for authenticated admin
export async function GET() {
  try {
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

    const news = await News.find({})
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: news.length,
      data: news,
    });

  } catch (error) {
    console.error("Error fetching admin news:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch news articles",
      },
      { status: 500 }
    );
  }
}