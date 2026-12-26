
import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import News from "../../../../models/News";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../lib/auth";

// Check admin authentication
async function checkAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  if (!token) return null;

  return await verifyAdminToken(token);
}

// PUT: Update an existing news article
export async function PUT(request, { params }) {
  try {
    // Check authentication first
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
        { success: false, message: "Invalid news ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const body = await request.json();

    // Only allow these fields to be updated
   const allowedFields = [
  "title",
  "slug",
  "category",
  "excerpt",
  "content",
  "imageUrl",
  "author",
  "sourceName",
  "sourceUrl",
  "isFeatured",
  "isBreaking",
  "status",
];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const updatedNews = await News.findByIdAndUpdate(
      id,
      updates,
      {
          returnDocument: "after",
          runValidators: true,
      }
    );

    if (!updatedNews) {
      return NextResponse.json(
        { success: false, message: "News article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "News article updated successfully!",
      data: updatedNews,
    });

  } catch (error) {
    console.error("Error updating news:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "This news slug already exists" },
        { status: 409 }
      );
    }

    if (error.name === "ValidationError") {
      return NextResponse.json(
        { success: false, message: "Invalid news information" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to update news" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a news article
export async function DELETE(request, { params }) {
  try {
    // Check authentication first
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
        { success: false, message: "Invalid news ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const deletedNews = await News.findByIdAndDelete(id);

    if (!deletedNews) {
      return NextResponse.json(
        { success: false, message: "News article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "News article deleted successfully!",
    });

  } catch (error) {
    console.error("Error deleting news:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete news" },
      { status: 500 }
    );
  }
}
