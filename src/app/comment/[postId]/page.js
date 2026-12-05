"use client";

import { supabaseClient } from "@/app/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNowStrict } from "date-fns";
import { Grand_Hotel } from "next/font/google";
import { toast } from "@/components/ui/toast";

const grandHotel = Grand_Hotel({
  weight: "400",
  subsets: ["latin"],
});

const Page = () => {
  const params = useParams();
  const postId = params.postId;
  const supabase = supabaseClient();
  const [comment, setComment] = useState("");
  const [postComments, setPostComments] = useState([]);

  const getPostComments = async () => {
    const response = await supabase
      .from("comments")
      .select("*, profile(username, profile_img)")
      .eq("postId", postId);
    setPostComments(response.data);
    
  };

    useEffect(() => {
    getPostComments();
  }, []);

  const addComment = async () => {
    const response = await supabase.from("comments").insert({
      postId: postId,
      content: comment,
    });
       if (response.success) {
         await getPostComments()
         toast.add({type:"success", description:"Your comment has been added"})
         setComment("");
       } else {
          toast.add({type:"error", description:"Error please try again"})
       }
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
      <div className="sticky top-0 z-10 flex h-14 items-center justify-center border-b border-neutral-200 bg-white shadow-md">
        <span
          className={`${grandHotel.className} bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] bg-clip-text pb-1 text-4xl leading-tight text-transparent`}
        >
          Instagram
        </span>
      </div>

      <div className="mx-auto w-full max-w-[470px] px-3 py-6">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl">
          {/* Header */}
          <div className="border-b border-neutral-200 px-4 py-3 text-center text-base font-semibold text-neutral-900">
            Comments
          </div>

          {/* Comments list */}
          <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto px-4 py-4">
            {postComments.map((comment) => {
              return (
                <div key={comment.id} className="flex flex-row items-start gap-3">
                  <div className="shrink-0 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] p-[2px]">
                    <div className="rounded-full border-2 border-white">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={comment.profile.profile_img} />
                        <AvatarFallback className="text-xs uppercase">
                          {comment.profile.username.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-neutral-900">
                      <span className="mr-1.5 font-semibold">{comment.profile.username}</span>
                      <span className="break-words">{comment.content}</span>
                    </div>
                    <div className="mt-1 text-xs text-neutral-500">
                      {formatDistanceToNowStrict(comment.created_at, {addSuffix: true})}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add comment */}
          <div className="flex items-center gap-2 border-t border-neutral-200 px-4 py-3">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="h-9 flex-1 rounded-sm border-0 bg-transparent px-0 text-sm shadow-none placeholder:text-neutral-500 focus-visible:ring-0"
            />
            <Button
              onClick={addComment}
              variant="link"
              className="h-auto p-0 text-sm font-semibold text-[#dc2743] hover:no-underline"
            >
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Page;    