import { auth } from "@/lib/auth";
import axios from "axios";

export const GET = async () => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    const snippets = await axios.get(`${process.env.BACKEND_URL}/snippets`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
    return Response.json(snippets.data, { status: 200 });
  } catch (error) {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
};

export const POST = async (request: Request) => {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    const data = await request.json();
    await axios.post(`${process.env.BACKEND_URL}/snippets`, data, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
    return Response.json(
      { message: "Snippets saved successfully" },
      { status: 200 },
    );
  } catch (error) {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
};
