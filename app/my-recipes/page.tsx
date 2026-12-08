import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const PAGE_SIZE = 25;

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

export default async function MyRecipesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageParam } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?reason=not_registered");
  }

  let countQuery = supabase
    .from("recipes")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (q) {
    countQuery = countQuery.or(
      `title.ilike.%${q}%,description.ilike.%${q}%`
    );
  }
  const { count } = await countQuery;

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const from = (safePage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let dataQuery = supabase
    .from("recipes")
    .select()
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, to);
  if (q) {
    dataQuery = dataQuery.or(
      `title.ilike.%${q}%,description.ilike.%${q}%`
    );
  }
  const { data: recipes } = await dataQuery;
  const list = recipes ?? [];

  const { data: profile } = await supabase
    .from("profiles")
    .select("pen_name")
    .eq("id", user.id)
    .maybeSingle();
  const myPenName = profile?.pen_name ?? "Anonymous";

  const searchActive = q.length > 0;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/my-recipes?${qs}` : "/my-recipes";
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Recipes</h1>
            <p className="text-gray-500 mt-1">
              {searchActive
                ? `${total} result${total === 1 ? "" : "s"} for "${q}"`
                : `${total} recipe${total === 1 ? "" : "s"} in your collection`}
            </p>
          </div>
          <Link
            href="/recipes/new"
            className="bg-orange-600 hover:bg-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
          >
            + Add Recipe
          </Link>
        </div>

        <form method="get" className="mb-8 flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search your recipes…"
            className="flex-1 max-w-md border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
          />
          <button
            type="submit"
            className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
          >
            Search
          </button>
          {searchActive && (
            <Link
              href="/my-recipes"
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition flex items-center"
            >
              Clear
            </Link>
          )}
        </form>

        {list.length === 0 && !searchActive ? (
          <div className="flex flex-wrap gap-6 justify-center">
            <Link
              href="/recipes/new"
              className="w-[280px] h-[340px] bg-white rounded-xl border-2 border-dashed border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition flex flex-col items-center justify-center p-6 text-gray-400 hover:text-orange-600"
            >
              <div className="text-5xl mb-2">+</div>
              <span className="text-sm font-medium">Add Recipe</span>
            </Link>
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">No recipes match "{q}".</p>
            <p className="text-sm mt-2">Try a different search term.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-6 justify-center">
            {list.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                author={myPenName}
              />
            ))}
            {!searchActive && (
              <Link
                href="/recipes/new"
                className="w-[280px] h-[340px] bg-white rounded-xl border-2 border-dashed border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition flex flex-col items-center justify-center p-6 text-gray-400 hover:text-orange-600"
              >
                <div className="text-5xl mb-2">+</div>
                <span className="text-sm font-medium">Add Recipe</span>
              </Link>
            )}
          </div>
        )}

        <nav className="flex items-center justify-center gap-1 mt-10">
          <Link
            href={buildHref(Math.max(1, safePage - 1))}
            aria-disabled={safePage === 1}
            className={
              safePage === 1
                ? "px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-400 pointer-events-none"
                : "px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition"
            }
          >
            ← Previous
          </Link>

          {pages.map((p) => (
            <Link
              key={p}
              href={buildHref(p)}
              className={
                p === safePage
                  ? "px-3 py-1.5 rounded-lg bg-orange-600 text-white text-sm font-medium"
                  : "px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition"
              }
            >
              {p}
            </Link>
          ))}

          <Link
            href={buildHref(Math.min(totalPages, safePage + 1))}
            aria-disabled={safePage === totalPages}
            className={
              safePage === totalPages
                ? "px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-400 pointer-events-none"
                : "px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition"
            }
          >
            Next →
          </Link>
        </nav>
      </div>
    </div>
  );
}