import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Menu from "@/app/models/Menu";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

// Helper function to verify token and get user info
const verifyAuth = async (request: Request) => {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || "your-secret-key"
  ) as {
    id: string;
    role: string;
    restaurantId: string;
  };

  if (!["owner", "manager"].includes(decoded.role)) {
    throw new Error("Unauthorized - Insufficient permissions");
  }

  return decoded;
};

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const menuItem = await Menu.findById(params.id);
    if (!menuItem) {
      return NextResponse.json(
        { success: false, error: "Menu item not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { success: true, data: menuItem },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch menu item" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const decoded = await verifyAuth(request);

    const body = await request.json();
    const menuItem = await Menu.findOneAndUpdate(
      { _id: params.id, restaurantId: decoded.restaurantId },
      body,
      { new: true, runValidators: true }
    );

    if (!menuItem) {
      return NextResponse.json(
        { success: false, error: "Menu item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: menuItem });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const decoded = await verifyAuth(request);

    const menuItem = await Menu.findOneAndDelete({
      _id: params.id,
      restaurantId: decoded.restaurantId,
    });

    if (!menuItem) {
      return NextResponse.json(
        { success: false, error: "Menu item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: {} });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    );
  }
}
