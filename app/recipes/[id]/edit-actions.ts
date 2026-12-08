"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateRecipe(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not logged in");

  const recipeId = formData.get("recipe_id") as string;
  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) ?? "";
  const ingredients = (formData.get("ingredients") as string) ?? "";
  const instructions = (formData.get("instructions") as string) ?? "";
  const image = formData.get("image") as File | null;

  let image_url: string | undefined;

  if (image && image.size > 0) {
    const fileExt = image.name.split(".").pop();
    const fileName = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("recipe-images")
      .upload(fileName, image);

    if (uploadError) throw new Error(uploadError.message);

    const {
      data: { publicUrl },
    } = supabase.storage.from("recipe-images").getPublicUrl(fileName);

    image_url = publicUrl;
  }

  const updates: Record<string, any> = {
    title,
    description,
    ingredients,
    instructions,
  };
  if (image_url) updates.image_url = image_url;

  const { error } = await supabase
    .from("recipes")
    .update(updates)
    .eq("id", recipeId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/recipes/${recipeId}`);
  revalidatePath("/recipes");
  revalidatePath("/my-recipes");
  revalidatePath("/");
}