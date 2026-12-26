import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createAdminToken } from "../../../../lib/auth";

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    // Check required fields
    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Username and password are required",
        },
        { status: 400 }
      );
    }

    // Read admin credentials from environment variables
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;



    if (!adminUsername || !adminPasswordHash) {
      console.error("Admin credentials are not configured");

      return NextResponse.json(
        {
          success: false,
          message: "Server authentication is not configured",
        },
        { status: 500 }
      );
    }

    // Verify username
    if (username !== adminUsername) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid username or password",
        },
        { status: 401 }
      );
    }

    // Verify password using bcrypt
    const isPasswordValid = await bcrypt.compare(
      password,
      adminPasswordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid username or password",
        },
        { status: 401 }
      );
    }

    // Create admin authentication token
    const token = await createAdminToken(username);

    // Store token in a secure HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      message: "Admin login successful!",
    });

    response.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60,
    });

    return response;

  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Login failed due to a server error",
      },
      { status: 500 }
    );
  }
}
