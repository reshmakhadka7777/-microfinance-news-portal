
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../../lib/mongodb";
import { Category } from "../../../../models/Category";
import { verifyAdminToken } from "../../../../lib/auth";

// Check admin authentication
async function checkAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  if (!token) return null;

  return await verifyAdminToken(token);
}

// PUT: Update an existing category
export async function PUT(request, { params }) {
  try {
    // Check authentication
    const admin = await checkAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in as admin.",
        },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Validate MongoDB ID
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid category ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const body = await request.json();
    const updates = {};

    // Validate and update category name
    if (Object.hasOwn(body, "name")) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          { success: false, message: "Valid category name is required" },
          { status: 400 }
        );
      }

      updates.name = body.name.trim();
    }

    // Validate and update slug
    if (Object.hasOwn(body, "slug")) {
      if (typeof body.slug !== "string" || !body.slug.trim()) {
        return NextResponse.json(
          { success: false, message: "Valid category slug is required" },
          { status: 400 }
        );
      }

      updates.slug = body.slug.trim().toLowerCase();
    }

    // Update description
    if (Object.hasOwn(body, "description")) {
      if (typeof body.description !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid description" },
          { status: 400 }
        );
      }

      updates.description = body.description.trim();
    }

    // Update active status
    if (Object.hasOwn(body, "isActive")) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "isActive must be true or false" },
          { status: 400 }
        );
      }

      updates.isActive = body.isActive;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCategory) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category updated successfully!",
      data: updatedCategory,
    });

  } catch (error) {
    console.error("Error updating category:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Category name or slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE: Deactivate a category
export async function DELETE(request, { params }) {
  try {
    // Check authentication
    const admin = await checkAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in as admin.",
        },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid category ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // Deactivate instead of permanently deleting
    const category = await Category.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category deactivated successfully!",
      data: category,
    });

  } catch (error) {
    console.error("Error deactivating category:", error);

    return NextResponse.json(
      { success: false, message: "Failed to deactivate category" },
      { status: 500 }
    );
  }
}
