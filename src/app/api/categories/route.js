
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import { Category } from "../../../models/Category";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../lib/auth";

// GET: Retrieve categories
export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 });

    return NextResponse.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST: Create a category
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

    const { name, slug, description } = await request.json();

    if (!name || !slug) {
      return NextResponse.json(
        {
          success: false,
          message: "Category name and slug are required",
        },
        { status: 400 }
      );
    }

    const newCategory = await Category.create({
      name,
      slug,
      description,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully!",
        data: newCategory,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating category:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Category name or slug already exists",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create category" },
      { status: 500 }
    );
  }
}
