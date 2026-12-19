"use client";
 
import { supabaseClient } from "@/app/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Grand_Hotel } from "next/font/google";
import { EditProfile } from "./_components/EditProfile";

const grandHotel = Grand_Hotel({
  weight: "400",
  subsets: ["latin"],
});
 
const supabase = supabaseClient(); 
 
const Page = () => {
  const params = useParams();
  const profileId = params.userId;
  const router = useRouter()
  const [post , setPost] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [followers, setFollowers] = useState([]); 
  const [following, setFollowing] = useState([]); 
  const [isOpen, setIsOpen] = useState(false)
  const getUserProfile = async () => {
    const { data } = await supabase
      .from("profile")
      .select("*, posts(*)")
      .eq("id", profileId)
      .single();
    setUserProfile(data);
  };
  const getPosts = async () => {
    const response = await supabase.from("posts").select("*")
    setPost(response.data)
  }

  const getCurrentUser = async () => {
    const response = await supabase.auth.getUser();
    setCurrentUserId(response.data.user.id);
  };
 
  const getFollows = async () => {
    const { data } = await supabase
      .from("follow")
      .select("followingUserId, followedUserId")
      .or(`followingUserId.eq.${profileId},followedUserId.eq.${profileId}`);
 
    setFollowers(data.filter((f) => f.followedUserId === profileId));
    setFollowing(data.filter((f) => f.followingUserId === profileId));
  };
 
  useEffect(() => {
    getCurrentUser();
    getUserProfile();
    getFollows();
  }, [profileId]);
 
  const isMe = currentUserId === profileId;
  

  const amIFollowing = followers.some((f) => f.followingUserId === currentUserId);
 
  const toggleFollow = async () => {
    if (!currentUserId) return; 
 
    if (amIFollowing) {
  
      await supabase
        .from("follow")
        .delete()
        .eq("followingUserId", currentUserId)
        .eq("followedUserId", profileId);
    } else {

      await supabase.from("follow").insert({
        followingUserId: currentUserId,
        followedUserId: profileId,
      });
    }
 
    getFollows();
  };
 const redirectPosts = (postId) =>  {
     router.push(`/post/${postId}`) 
    }
    const handleDialog = () => {
        setIsOpen((prev) => !prev)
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
      <div className="sticky top-0 z-10 flex h-14 items-center justify-center border-b border-neutral-200 bg-white shadow-md">
        <span
          className={`${grandHotel.className} bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] bg-clip-text pb-1 text-4xl leading-tight text-transparent`}
        >
          Instagram
        </span>
      </div>

      <div className="mx-auto w-full max-w-[470px] px-3 py-6">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl">
          {/* Profile header */}
          <div className="flex items-center gap-6 px-5 pb-4 pt-6">
            <div className="shrink-0 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] p-[3px]">
              <div className="rounded-full border-[3px] border-white">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={userProfile?.profile_img} />
                  <AvatarFallback className="text-xl uppercase">
                    {userProfile?.username?.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="truncate text-xl font-semibold text-neutral-900">
                {userProfile?.username}
              </div>

              <div className="flex gap-5 text-sm text-neutral-900">
                <div className="text-center">
                  <div className="font-semibold">{userProfile?.posts?.length ?? 0}</div>
                  <div className="text-neutral-500">posts</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold">{followers.length}</div>
                  <div className="text-neutral-500">followers</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold">{following.length}</div>
                  <div className="text-neutral-500">following</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          {userProfile?.bio && (
            <div className="whitespace-pre-wrap break-words px-5 pb-4 text-sm text-neutral-900">
              {userProfile.bio}
            </div>
          )}

          {/* Follow button */}
          {!isMe && (
            <div className="px-5 pb-4">
              <button
                onClick={toggleFollow}
                className={
                  amIFollowing
                    ? "h-9 w-full rounded-lg bg-neutral-200 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-300"
                    : "h-9 w-full rounded-lg bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] text-sm font-semibold text-white shadow-md transition hover:opacity-90"
                }
              >
                {amIFollowing ? "Unfollow" : "Follow"}
              </button>
              
            </div>
          )}

          {/* Edit profile button (only on your own profile) */}
          {isMe && (
            <div className="px-5 pb-4">
              <button
                onClick={handleDialog}
                type="button"
                className="h-9 w-full rounded-lg bg-neutral-200 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-300"
              >
                Edit profile
              </button>
            </div>
          )}
          
          {/* Posts grid */}
          <div className="border-t border-neutral-200">
            <div className="py-3 text-center text-xs font-semibold uppercase tracking-widest text-neutral-900">
              Posts
            </div>

            <div className="grid grid-cols-3 gap-0.5">
              {userProfile?.posts.map((post) => {
                return (
                  <div key={post.id}>
                    <img onClick={() => redirectPosts(post.id)} src={post.imageUrl} className="aspect-square w-full bg-neutral-100 object-cover" />
                    {/* <div className="px-1 py-1 text-xs text-neutral-900">{post.caption}</div> */}
                  </div>
                )
              })}
            </div>
          </div>
        </div>  
      </div>
      <EditProfile isOpen={isOpen} handleDialog={handleDialog} username={userProfile?.username} bio={userProfile?.bio} currentUserId={currentUserId}/>
    </div>
  );
};

 
export default Page;