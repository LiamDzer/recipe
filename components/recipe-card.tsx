"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { deleteRecipe } from "@/app/my-recipes/actions";

export default function RecipeCard({
  recipe,
  author,
  canDelete = false,
}: {
  recipe: any;
  author: string;
  canDelete?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const formData = new FormData();
    formData.append("recipe_id", recipe.id);
    try {
      await deleteRecipe(formData);
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <div className="relative w-[280px] h-[340px] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
      {canDelete && (
        <button
          onClick={(e) => {
            e.preventDefault();
            setConfirming(true);
          }}
          className="absolute top-2 right-2 z-10 bg-white/90 hover:bg-red-50 text-red-600 rounded-full w-8 h-8 flex items-center justify-center shadow-sm border border-gray-200 transition"
          aria-label="Delete recipe"
          title="Delete recipe"
        >
          🗑
        </button>
      )}

      <Link href={`/recipes/${recipe.id}`} className="flex flex-col h-full">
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

      {confirming && (
        <div
          className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center p-4"
          onClick={() => !deleting && setConfirming(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl p-5 max-w-[220px] w-full text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-medium text-gray-900 mb-1">Delete this recipe?</p>
            <p className="text-xs text-gray-500 mb-4">This can't be undone.</p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-3 py-1.5 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}