import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function requireAuthenticatedEmail() {
  const { userId } = auth();
  if (!userId) {
    return {
      email: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? null;

  if (!email) {
    return {
      email: null,
      response: NextResponse.json(
        { error: "Authenticated account is missing a primary email." },
        { status: 401 }
      ),
    };
  }

  return { email, response: null };
}
