'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addRecipe(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const ingredients = formData.get('ingredients') as string;
  const instructions = formData.get('instructions') as string;
  const image = formData.get('image') as File | null;

  let image_url: string | null = null;

  // Only upload if the user actually picked a file
  if (image && image.size > 0) {
    const fileExt = image.name.split('.').pop();
    const fileName = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('recipe-images')
      .upload(fileName, image);

    if (uploadError) throw new Error(uploadError.message);

    const { data: { publicUrl } } = supabase.storage
      .from('recipe-images')
      .getPublicUrl(fileName);

    image_url = publicUrl;
  }

  const { error } = await supabase.from('recipes').insert({
    title,
    description,
    ingredients,
    instructions,
    image_url,
    user_id: user.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath('/recipes');
  redirect('/recipes');
}