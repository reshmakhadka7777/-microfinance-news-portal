
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../lib/auth";
import cloudinary from "../../../../lib/cloudinary";

export const runtime = "nodejs";

// POST: Upload an image to Cloudinary
export async function POST(request) {
  try {
    // 1. Verify admin authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    const admin = token
      ? await verifyAdminToken(token)
      : null;

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin login required.",
        },
        { status: 401 }
      );
    }

    // 2. Read uploaded image
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an image.",
        },
        { status: 400 }
      );
    }

    // 3. Validate image format
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG, WEBP and GIF images are allowed.",
        },
        { status: 400 }
      );
    }

    // 4. Limit image size to 5 MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "Image size must not exceed 5 MB.",
        },
        { status: 400 }
      );
    }

    // 5. Convert image into a Base64 data URI
    const buffer = Buffer.from(await file.arrayBuffer());

    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    // 6. Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "microfinance-news",
      resource_type: "image",
    });

    // 7. Return uploaded image URL
    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully!",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Image upload failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
