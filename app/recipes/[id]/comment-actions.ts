"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addComment(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const recipeId = formData.get("recipe_id") as string;
  const body = (formData.get("body") as string)?.trim();

  if (!body) return;

  const { error } = await supabase.from("comments").insert({
    recipe_id: recipeId,
    user_id: user.id,
    body,
  });

  if (error) {
    console.error("ADD COMMENT ERROR:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/recipes/${recipeId}`);
  redirect(`/recipes/${recipeId}`);
}

export async function deleteComment(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const commentId = formData.get("comment_id") as string;
  const recipeId = formData.get("recipe_id") as string;

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) {
    console.error("DELETE COMMENT ERROR:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/recipes/${recipeId}`);
  redirect(`/recipes/${recipeId}`);
}