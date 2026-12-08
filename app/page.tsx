import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";

function RecipeCard({
  recipe,
  author,
}: {
  recipe: any;
  author: string;
}) {
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="w-[280px] h-[340px] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition"
    >
      {recipe.image_url ? (
        <div className="relative w-full h-48 shrink-0">
          <Image
            src={recipe.image_url}
            alt={recipe.title}
            fill
            className="object-cover"
            sizes="280px"
          />
        </div>
      ) : (
        <div className="w-full h-48 shrink-0 bg-gradient-to-br from-amber-100 to-orange-200 flex items-center justify-center text-6xl">
          🍲
        </div>
      )}
      <div className="p-5 flex-1 min-h-0 flex flex-col">
        <h2 className="font-bold text-lg text-gray-900 line-clamp-1">
          {recipe.title}
        </h2>
        {recipe.description && (
          <p className="text-gray-600 text-sm mt-2 line-clamp-3">
            {recipe.description}
          </p>
        )}
        <p className="text-xs text-gray-400 mt-auto text-right">
          by {author}
        </p>
      </div>
    </Link>
  );
}

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: allRecipes } = await supabase
    .from("recipes")
    .select()
    .order("created_at", { ascending: false });

  let myRecipes: any[] = [];
  if (user) {
    const { data } = await supabase
      .from("recipes")
      .select()
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    myRecipes = data ?? [];
  }

  const allRecipesList = allRecipes ?? [];
  const allUserIds = Array.from(
    new Set(
      [...allRecipesList, ...myRecipes]
        .map((r) => r.user_id)
        .filter(Boolean)
    )
  );

  const profileMap: Record<string, string> = {};
  if (allUserIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, pen_name")
      .in("id", allUserIds);

    if (profiles) {
      for (const p of profiles) {
        if (p.pen_name) profileMap[p.id] = p.pen_name;
      }
    }
  }

  const authorOf = (recipe: any) =>
    profileMap[recipe.user_id] ?? "Anonymous";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-14">

        {/* ─── My Recipes (horizontal row) ─── */}
        <section>
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">My Recipes</h2>
              <p className="text-sm text-gray-500 mt-1">
                {user
                  ? myRecipes.length === 0
                    ? "You haven't added anything yet — click + to start!"
                    : `${myRecipes.length} recipe${myRecipes.length === 1 ? "" : "s"}`
                  : "Log in to start your collection."}
              </p>
            </div>
            {user && (
              <Link
                href="/my-recipes"
                className="text-sm text-orange-600 hover:underline"
              >
                See all →
              </Link>
            )}
          </div>

          {!user ? (
            <div className="flex gap-5 overflow-x-auto pb-2">
              <div className="w-[280px] h-[340px] bg-white rounded-xl border border-dashed border-gray-300 p-6 flex flex-col items-center justify-center text-center shrink-0">
                <div className="text-4xl mb-3">🔒</div>
                <p className="font-medium text-gray-700">You're not registered</p>
                <p className="text-sm text-gray-500 mt-1 mb-4">
                  Please register an account to add recipes.
                </p>
                <Link
                  href="/auth/sign-up"
                  className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  Sign up
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory">
              {myRecipes.map((recipe) => (
                <div key={recipe.id} className="snap-start shrink-0">
                  <RecipeCard recipe={recipe} author={authorOf(recipe)} />
                </div>
              ))}
              <Link
                href="/recipes/new"
                className="w-[280px] h-[340px] shrink-0 snap-start bg-white rounded-xl border-2 border-dashed border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition flex flex-col items-center justify-center p-6 text-gray-400 hover:text-orange-600"
              >
                <div className="text-5xl mb-2">+</div>
                <span className="text-sm font-medium">Add Recipe</span>
              </Link>
            </div>
          )}
        </section>

        {/* ─── All Recipes (horizontal row) ─── */}
        <section>
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">All Recipes</h2>
              <p className="text-sm text-gray-500 mt-1">
                {allRecipes?.length ?? 0} recipe
                {allRecipes?.length === 1 ? "" : "s"} from everyone
              </p>
            </div>
            <Link href="/recipes" className="text-sm text-orange-600 hover:underline">
              See all →
            </Link>
          </div>

          {!allRecipes || allRecipes.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p className="text-lg">No recipes yet.</p>
              <p className="text-sm mt-2">Be the first to add one!</p>
            </div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory">
              {allRecipes.map((recipe) => (
                <div key={recipe.id} className="snap-start shrink-0">
                  <RecipeCard recipe={recipe} author={authorOf(recipe)} />
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}