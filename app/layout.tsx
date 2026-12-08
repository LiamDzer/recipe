import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Recipe Box",
  description: "Your personal recipe collection",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let penName: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("pen_name")
      .eq("id", user.id)
      .single();
    penName = profile?.pen_name ?? null;
  }

  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <Navbar email={user?.email ?? null} penName={penName} />
        {children}
      </body>
    </html>
  );
}