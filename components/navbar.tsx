"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { logout } from "@/app/actions/auth";
import { updatePenName } from "@/app/actions/profile";

export default function Navbar({
  email,
  penName,
}: {
  email: string | null;
  penName: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Close modal on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModalOpen(false);
    }
    if (modalOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-lg font-bold text-orange-600 hover:text-orange-700"
            >
              🍳 Recipe Box
            </Link>

            <nav className="flex items-center gap-1">
              <Link
                href="/"
                className="px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
              >
                Home
              </Link>

              <form
                action="/recipes"
                method="get"
                className="relative hidden sm:block"
              >
                <input
                  type="search"
                  name="q"
                  placeholder="Search recipes…"
                  className="w-64 border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                  🔍
                </span>
              </form>
            </nav>
          </div>

          <div className="relative" ref={ref}>
            {email ? (
              <>
                <button
                  onClick={() => setOpen((v) => !v)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                >
                  <span className="w-7 h-7 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-xs font-bold uppercase">
                    {(penName?.[0] ?? email[0]).toUpperCase()}
                  </span>
                  <span className="hidden sm:block max-w-[160px] truncate">
                    {penName ?? email}
                  </span>
                  <span className="text-gray-400 text-xs">▼</span>
                </button>

                {open && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-200 rounded-lg shadow-lg py-1">
                    <div className="px-3 py-2 text-xs text-gray-500 truncate border-b border-gray-100">
                      Signed in as
                      <br />
                      <span className="text-gray-800 font-medium">{email}</span>
                    </div>

                    <button
                      onClick={() => {
                        setOpen(false);
                        setModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                    >
                      ✏️ Change pen name
                    </button>

                    <form action={logout}>
                      <button
                        type="submit"
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                      >
                        Log out
                      </button>
                    </form>
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/auth/login"
                className="text-sm font-medium px-4 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Pen name modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center px-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Change pen name</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 text-xl leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-4">
              This name is shown on your recipes and comments. Leave blank to
              show your email instead.
            </p>

            <form
              action={async (formData) => {
                await updatePenName(formData);
                setModalOpen(false);
              }}
              className="space-y-4"
            >
              <input
                type="text"
                name="pen_name"
                defaultValue={penName ?? ""}
                maxLength={40}
                placeholder="e.g. Chef Alex"
                autoFocus
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}