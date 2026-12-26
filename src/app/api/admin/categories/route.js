
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../../lib/mongodb";
import { Category } from "../../../../models/Category";
import { verifyAdminToken } from "../../../../lib/auth";

// GET: Retrieve all categories for authenticated admin
export async function GET() {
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

    // Connect to MongoDB
    await connectDB();

    // Retrieve all categories, including inactive ones
    const categories = await Category.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: categories.length,
      data: categories,
    });

  } catch (error) {
    console.error("Error fetching admin categories:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch categories",
      },
      { status: 500 }
    );
  }
}
