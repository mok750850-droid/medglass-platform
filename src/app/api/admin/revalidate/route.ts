import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";

export async function POST() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("curriculum");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/module-103/[subject]", "page");
  revalidatePath("/watch/[lectureId]", "page");
  revalidatePath("/admin");

  return NextResponse.json({ revalidated: true, timestamp: Date.now() });
}
