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
        { status: 400 },
      );
    }

    if (!password) {
      return Response.json({ error: "Password is required" }, { status: 400 });
    }

    // Get client's real IP and User-Agent
    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const clientIp = forwardedFor?.split(",")[0].trim() || realIp || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    const user = await axios.post(
      `${process.env.BACKEND_URL}/auth/signin`,
      {
        email,
        username,
        password,
      },
      {
        headers: {
          "User-Agent": userAgent,
          "X-Forwarded-For": clientIp,
          "X-Real-IP": clientIp,
        },
      },
    );

    return Response.json(jwt.decodeJwt(user.data.access_token), {
      status: 200,
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
};
