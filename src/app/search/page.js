"use client";

import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { supabaseClient } from "../supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { Search, Undo2 } from "lucide-react";
import { Grand_Hotel } from "next/font/google";


const grandHotel = Grand_Hotel({
  weight: "400",
  subsets: ["latin"],
});

const Page = () => {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([])
  const supabase = supabaseClient();
  const router = useRouter()

  const handleQuery = (e) => {
    setQuery(e.target.value);
  };
  const searchProfile = async () => {
    const response = await supabase
      .from("profile")
      .select("*")
      .ilike("username", `%${query}%`);
      setUsers(response.data)
  };
  useEffect(() => {
    if (query === "") return;
    searchProfile();
  }, [query]);

  const redirectProfile = (userId) => {
    router.push(`profile/${userId}`)
  }


  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        background:
          "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
      }}
    >
      {/* Top bar */}
      <div className="sticky top-0 z-10 border-b border-neutral-200 bg-white shadow-md">
        <div className="mx-auto flex w-full max-w-[470px] flex-col items-center gap-2 px-3 pb-3 pt-2">
          <span
            className={`${grandHotel.className} bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] bg-clip-text pb-1 text-4xl leading-tight text-transparent`}
          >
            Instagram
          </span>
            
          {/* Search input (full width, same size as before) */}
          <div className="relative w-full">
            {/* Undo button (does nothing) */}
            <button
              type="button"
              aria-label="Back"
              className="absolute left-1.5 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-900 transition hover:bg-neutral-200 hover:text-[#dc2743]"
            >
              <Undo2 className="h-4 w-4" onClick={() => router.push("/")} />
            </button>

            <Search className="absolute left-10 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              value={query}
              onChange={(e) => handleQuery(e)}
              placeholder="Search"
              className="h-9 w-full rounded-lg border-0 bg-neutral-100 pl-16 text-sm shadow-none placeholder:text-neutral-500 focus-visible:ring-1 focus-visible:ring-[#dc2743]"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto w-full max-w-[470px] px-3 py-6">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl">
          {users.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-neutral-500">
              {query === "" ? "Search for people" : "No results found"}
            </div>
          ) : (
            users.map((user) => {
              return (
                <div
                  key={user.id}
                  onClick={() => redirectProfile(user.id)}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 transition hover:bg-neutral-50"
                >
                  <div className="shrink-0 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] p-[2px]">
                    <div className="rounded-full border-2 border-white">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.profile_img} />
                        <AvatarFallback className="text-xs uppercase">
                          {user.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-neutral-900">
                    {user.username}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
export default Page;