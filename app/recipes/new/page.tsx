import { createClient } from "@/lib/supabase/server";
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

export default async function Recipes({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageParam } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const supabase = await createClient();

  let countQuery = supabase
    .from("recipes")
    .select("*", { count: "exact", head: true });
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
    .order("created_at", { ascending: false })
    .range(from, to);
  if (q) {
    dataQuery = dataQuery.or(
      `title.ilike.%${q}%,description.ilike.%${q}%`
    );
  }
  const { data: recipes } = await dataQuery;
  const list = recipes ?? [];

  const userIds = Array.from(
    new Set(list.map((r) => r.user_id).filter(Boolean))
  );
  const profileMap: Record<string, string> = {};
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, pen_name")
      .in("id", userIds);
    for (const p of profiles ?? []) {
      if (p.pen_name) profileMap[p.id] = p.pen_name;
    }
  }
  const authorOf = (r: any) => profileMap[r.user_id] ?? "Anonymous";

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/recipes?${qs}` : "/recipes";
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {q ? `Search results for "${q}"` : "All Recipes"}
            </h1>
            <p className="text-gray-500 mt-1">
              {q
                ? `${total} result${total === 1 ? "" : "s"}`
                : `${total} recipe${total === 1 ? "" : "s"} from everyone`}
            </p>
          </div>
          <Link
            href="/recipes/new"
            className="bg-orange-600 hover:bg-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
          >
            + Add Recipe
          </Link>
        </div>

        <form method="get" className="mb-8 flex gap-2 justify-center">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search recipes by title or description…"
            className="flex-1 max-w-md border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
          />
          <button
            type="submit"
            className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
          >
            Search
          </button>
          {q && (
            <Link
              href="/recipes"
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition flex items-center"
            >
              Clear
            </Link>
          )}
        </form>

        {list.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">
              {q ? `No recipes match "${q}".` : "No recipes yet."}
            </p>
            <p className="text-sm mt-2">
              {q ? "Try a different search term." : "Be the first to add one!"}
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-6 justify-center">
            {list.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                author={authorOf(recipe)}
              />
            ))}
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