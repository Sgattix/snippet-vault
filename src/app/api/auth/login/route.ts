import axios from "axios";
import * as jwt from "jose";

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const { email, username, password } = body;

    // Validate credentials
    if (!email && !username) {
      return Response.json(
        { error: "Email or username is required" },
        { status: 400 }
      );
    }

    if (!password) {
      return Response.json({ error: "Password is required" }, { status: 400 });
    }

    const user = await axios.post(`${process.env.BACKEND_URL}/auth/signin`, {
      email,
      username,
      password,
    });

    return Response.json(jwt.decodeJwt(user.data.access_token), {
      status: 200,
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
};
