"use client";

import { useState } from "react";
import { deleteRecipe } from "@/app/my-recipes/actions";
import { useRouter } from "next/navigation";

export default function DeleteRecipeButton({ recipeId }: { recipeId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setDeleting(true);
    const formData = new FormData();
    formData.append("recipe_id", recipeId);
    try {
      await deleteRecipe(formData);
      router.push("/my-recipes");
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setConfirming(true)}
        className="text-sm text-red-600 hover:bg-red-50 border border-red-200 px-4 py-2 rounded-lg transition"
      >
        🗑 Delete recipe
      </button>

      {confirming && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center px-4"
          onClick={() => !deleting && setConfirming(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold text-gray-900 mb-1">
              Delete this recipe?
            </p>
            <p className="text-sm text-gray-500 mb-5">
              This can't be undone.
            </p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}