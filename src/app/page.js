"use client";

import { useEffect, useState } from "react";
import { supabaseClient } from "./supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNowStrict } from "date-fns";
import { Heart, MessageCircle, Search, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Grand_Hotel } from "next/font/google";


const grandHotel = Grand_Hotel({
  weight: "400",
  subsets: ["latin"],
});

const Page = () => {
  const [posts, setPosts] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const supabase = supabaseClient();
  const router = useRouter();

  const getPosts = async () => {
    const response = await supabase
      .from("posts")
      .select(
        "*, profile(username, profile_img),  comments(count), likes(userId)",
      );
    setPosts(response.data);
  };

  const getUser = async () => {
    const response = await supabase.auth.getUser();
    console.log(response, "yee");
    setCurrentUserId(response.data.user.id);
  };




  useEffect(() => {
    getPosts();
    getUser();
  }, []);

  const redirectCommentPage = (postId) => {
    router.push(`/comment/${postId}`);
  };
    const redirectSearch = () => {
    router.push(`search`);
  };
  const redirectCreatePost = () => {
    router.push(`create-post`)
  }
  

  const toggleLike = async (postId, likedUsers) => {
    const userIds = likedUsers.map((user) => {return user.userId;});
    const isLiked = userIds.includes(currentUserId)

    

    if (isLiked) {
     const response = await supabase.from("likes").delete().eq("userId", currentUserId);
    } else {
      const response = await supabase.from("likes").insert({
        postId,
      });
    }
    await getPosts()

  };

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
        <div className="relative mx-auto flex w-full max-w-[470px] flex-col items-center gap-2 px-3 pb-3 pt-2">
          {/* {createPost} */}
          <button
          onClick={redirectCreatePost}
            type="button"
            aria-label="New"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-neutral-900 transition hover:bg-neutral-100 hover:text-[#dc2743]"
          >
            <Plus className="h-6 w-6" />
          </button>

          <span
            className={`${grandHotel.className} bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] bg-clip-text pb-1 text-4xl leading-tight text-transparent`}
          >
            Instagram
          </span>

          {/* Search button */}
          <button
            onClick={redirectSearch}
            type="button"
            className="flex h-9 w-full items-center gap-2 rounded-lg bg-neutral-100 px-3 text-left text-sm text-neutral-500 transition hover:bg-neutral-200"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="truncate">Search</span>
          </button>
        </div>
      </div>

      {/* Feed */}
      <div className="mx-auto flex w-full max-w-[470px] flex-col gap-5 px-3 py-6">
        {posts.map((post) => {
          return (
            <div
              key={post.id}
              className="overflow-hidden rounded-xl bg-white shadow-2xl"
            >
              {/* Post header */}
              <div
                key={post.id}
                className="flex flex-row items-center gap-3 px-3 py-2.5"
              >
                <div className="rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] p-[2px]">
                  <div className="rounded-full border-2 border-white">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={post.profile.profile_img} />
                      <AvatarFallback className="text-xs uppercase">
                        {post.profile.username.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>

                <div className="text-sm font-semibold text-neutral-900">
                  {post.profile.username}
                </div>

                <div className="text-sm text-neutral-500">
                  •{" "}
                  {formatDistanceToNowStrict(post.created_at, {
                    addSuffix: true,
                  })}
                </div>
              </div>

              {/* Image */}
              <img
                src={post.imageUrl}
                className="max-h-[585px] w-full bg-neutral-100 object-cover"
              />

              {/* Like + comment row */}
              <div className="flex items-center gap-5 px-3 pb-1 pt-3">
                {/* Like */}
                <div className="flex items-center gap-1.5">
                  <Heart
                    className="h-6 w-6 cursor-pointer text-neutral-900 transition hover:text-[#dc2743]"
                    onClick={() => toggleLike(post.id, post.likes)}
                    fill={post.likes.some((user) => user.userId === currentUserId) ? "red" : "none"}
                    strokeWidth={1.75}
                  />
                  <span className="text-sm font-semibold text-neutral-900">
                    {post.likes.length}{" "}
                    {post.likes.length === 1 ? "like" : "likes"}
                  </span>
                </div>

                {/* Comment */}
                <div className="flex items-center gap-1.5">
                  <MessageCircle
                    className="h-6 w-6 cursor-pointer text-neutral-900 transition hover:text-[#dc2743]"
                    onClick={() => redirectCommentPage(post.id)}
                  />
                  <span className="text-sm font-semibold text-neutral-900">
                    {post.comments[0].count}{" "}
                    {post.comments[0].count === 1 ? "comment" : "comments"}
                  </span>
                </div>
              </div>

              {/* Caption */}
              <div className="px-3 pb-4 pt-1 text-sm text-neutral-900">
                <span className="mr-1.5 font-semibold">
                  {post.profile.username}
                </span>
                {post.caption}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Page;