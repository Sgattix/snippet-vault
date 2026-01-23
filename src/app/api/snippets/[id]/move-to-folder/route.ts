import { auth } from "@/lib/auth";
import axios from "axios";

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const { id } = await params;
    const data = await request.json();
    const response = await axios.patch(
      `${process.env.BACKEND_URL}/snippets/${id}/move-to-folder`,
      data,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );

    return Response.json(response.data, { status: 200 });
  } catch (error) {
    console.error("Error moving snippet:", error);
    return Response.json({ error: "Failed to move snippet" }, { status: 500 });
  }
};
