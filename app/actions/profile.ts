"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updatePenName(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const penName = (formData.get("pen_name") as string)?.trim() ?? "";

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, pen_name: penName || null });

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath("/recipes/[id]", "page");
}