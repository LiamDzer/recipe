import Link from "next/link";
import RecipeCard from "./recipe-card";

export default function RecipeGrid({
  recipes,
  authorOf,
  canDelete = false,
  showAddTile = false,
}: {
  recipes: any[];
  authorOf: (r: any) => string;
  canDelete?: boolean;
  showAddTile?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-6">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          author={authorOf(recipe)}
          canDelete={canDelete}
        />
      ))}

      {showAddTile && (
        <AddRecipeTile />
      )}
    </div>
  );
}

function AddRecipeTile() {
  const Link = require("next/link").default;
  return (
    <Link
      href="/recipes/new"
      className="w-[280px] h-[340px] bg-white rounded-xl border-2 border-dashed border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition flex flex-col items-center justify-center p-6 text-gray-400 hover:text-orange-600"
    >
      <div className="text-5xl mb-2">+</div>
      <span className="text-sm font-medium">Add Recipe</span>
    </Link>
  );
}