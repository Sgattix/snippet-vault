import { auth } from "@/lib/auth";
import axios from "axios";

// GET /api/snippets/folders/list
export const GET = async () => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const response = await axios.get(
      `${process.env.BACKEND_URL}/snippets/folders/list`,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );

    return Response.json(response.data, { status: 200 });
  } catch (error) {
    console.error("Error fetching folders:", error);
    return Response.json({ error: "Failed to fetch folders" }, { status: 500 });
  }
};

// POST /api/snippets/folders/create
export const POST = async (request: Request) => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const data = await request.json();
    const response = await axios.post(
      `${process.env.BACKEND_URL}/snippets/folders/create`,
      data,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );

    return Response.json(response.data, { status: 200 });
  } catch (error) {
    console.error("Error creating folder:", error);
    return Response.json({ error: "Failed to create folder" }, { status: 500 });
  }
};
