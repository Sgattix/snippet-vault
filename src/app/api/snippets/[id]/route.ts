import { auth } from "@/lib/auth";
import axios from "axios";
import { NextRequest } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    const data = await request.json();
    await axios.put(`${process.env.BACKEND_URL}/snippets/${id}`, data, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
    return Response.json(
      { message: "Snippet updated successfully" },
      { status: 200 },
    );
  } catch (error) {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    await axios.delete(`${process.env.BACKEND_URL}/snippets/${id}`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
    return Response.json(
      { message: "Snippet deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
