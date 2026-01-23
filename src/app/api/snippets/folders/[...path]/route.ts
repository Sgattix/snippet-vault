import { auth } from "@/lib/auth";
import axios from "axios";

export const DELETE = async (
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const resolvedParams = await params;
    const folderPath = resolvedParams.path.join("/");

    const response = await axios.delete(
      `${process.env.BACKEND_URL}/snippets/folders/${encodeURIComponent(folderPath)}`,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );
    return Response.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error(
      "Delete folder error:",
      error.response?.data || error.message,
    );
    return Response.json(
      { error: error.response?.data?.message || "Internal server error" },
      { status: error.response?.status || 500 },
    );
  }
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const resolvedParams = await params;
    const folderPath = resolvedParams.path.join("/");
    const data = await request.json();

    const response = await axios.patch(
      `${process.env.BACKEND_URL}/snippets/folders/${encodeURIComponent(folderPath)}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );
    return Response.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error(
      "Rename folder error:",
      error.response?.data || error.message,
    );
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      "Internal server error";
    return Response.json(
      { error: errorMessage },
      { status: error.response?.status || 500 },
    );
  }
};
