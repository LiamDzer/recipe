import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { addComment, deleteComment } from "./comment-actions";
import DeleteRecipeButton from "@/components/delete-recipe-button";
import EditRecipeButton from "@/components/edit-recipe-button";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // Load the recipe
  const { data: recipe, error } = await supabase
    .from("recipes")
    .select()
    .eq("id", id)
    .single();

  if (error || !recipe) {
    notFound();
  }

  // Get the author's pen name
  let author = "Anonymous";
  if (recipe.user_id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("pen_name")
      .eq("id", recipe.user_id)
      .single();
    if (profile?.pen_name) author = profile.pen_name;
  }

  // Load comments
  const { data: rawComments } = await supabase
    .from("comments")
    .select()
    .eq("recipe_id", id)
    .order("created_at", { ascending: true });

  // Get pen names for all commenters
  const commentAuthorIds = Array.from(
    new Set((rawComments ?? []).map((c) => c.user_id).filter(Boolean))
  );

  const profileMap: Record<string, string> = {};
  if (commentAuthorIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, pen_name")
      .in("id", commentAuthorIds);

    if (profiles) {
      for (const p of profiles) {
        if (p.pen_name) profileMap[p.id] = p.pen_name;
      }
    }
  }

  const comments = (rawComments ?? []).map((c) => ({
    ...c,
    authorName: profileMap[c.user_id] ?? "Anonymous",
  }));

  // Current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/recipes" className="text-sm text-orange-600 hover:underline">
          ← Back to recipes
        </Link>

        <article className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-4">
          {recipe.image_url ? (
            <div className="relative w-full h-72">
              <Image
                src={recipe.image_url}
                alt={recipe.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
          ) : (
            <div className="w-full h-48 bg-gradient-to-br from-amber-100 to-orange-200 flex items-center justify-center text-7xl">
              🍲
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{recipe.title}</h1>
              <p className="text-sm text-gray-500 mt-1">by {author}</p>
              {recipe.description && (
                <p className="text-gray-600 mt-2">{recipe.description}</p>
              )}
            </div>

            {recipe.ingredients && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Ingredients
                </h2>
                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-mono text-sm bg-gray-50 rounded-lg p-4 border border-gray-100">
                  {recipe.ingredients}
                </div>
              </section>
            )}

            {recipe.instructions && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Instructions
                </h2>
                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                  {recipe.instructions}
                </div>
              </section>
            )}

            {/* ─── Comments ─── */}
            <section className="pt-6 border-t border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Comments ({comments.length})
              </h2>

              {comments.length > 0 ? (
                <ul className="space-y-4 mb-6">
                  {comments.map((c) => {
                    const isOwner = user?.id === c.user_id;
                    return (
                      <li
                        key={c.id}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-100"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-800">
                            {c.authorName}
                          </p>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400">
                              {new Date(c.created_at).toLocaleDateString()}
                            </span>
                            {isOwner && (
                              <form action={deleteComment}>
                                <input
                                  type="hidden"
                                  name="comment_id"
                                  value={c.id}
                                />
                                <input
                                  type="hidden"
                                  name="recipe_id"
                                  value={id}
                                />
                                <button
                                  type="submit"
                                  className="text-xs text-red-500 hover:underline"
                                >
                                  Delete
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-700 mt-2 whitespace-pre-wrap text-sm">
                          {c.body}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 mb-6">
                  No comments yet. Be the first!
                </p>
              )}

              {user ? (
                <form action={addComment} className="space-y-2">
                  <input type="hidden" name="recipe_id" value={id} />
                  <textarea
                    name="body"
                    required
                    rows={3}
                    placeholder="Share your thoughts or a tip…"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition"
                  >
                    Post comment
                  </button>
                </form>
              ) : (
                <p className="text-sm text-gray-500">
                  <Link
                    href="/auth/login"
                    className="text-orange-600 hover:underline"
                  >
                    Log in
                  </Link>{" "}
                  to leave a comment.
                </p>
              )}
            </section>

            {/* ─── Delete (owner only) ─── */}
            {user?.id === recipe.user_id && (
  <div className="pt-4 border-t border-gray-100 flex gap-3">
    <EditRecipeButton
      recipe={{
        id: recipe.id,
        title: recipe.title,
        description: recipe.description ?? null,
        ingredients: recipe.ingredients ?? null,
        instructions: recipe.instructions ?? null,
        image_url: recipe.image_url ?? null,
      }}
    />
    <DeleteRecipeButton recipeId={recipe.id} />
  </div>
)}

            <p className="text-xs text-gray-400 pt-4 border-t border-gray-100">
              Added {new Date(recipe.created_at).toLocaleDateString()}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}