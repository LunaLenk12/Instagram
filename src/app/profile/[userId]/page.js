"use client";
 
import { supabaseClient } from "@/app/supabase/client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
 
const supabase = supabaseClient(); 
 
const Page = () => {
  const params = useParams();
  const profileId = params.userId;
  const [post , setPost] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [followers, setFollowers] = useState([]); 
  const [following, setFollowing] = useState([]); 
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
  console.log(setPost)
  const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    setCurrentUserId(data.user?.id ?? null);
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
 
  return (
    <div>
      <div>{userProfile?.username}</div>
      <div>Followers: {followers.length}</div>
      <div>Following: {following.length}</div>
      
 
      {!isMe && (
        <button onClick={toggleFollow}>
          {amIFollowing ? "Unfollow" : "Follow"}
        </button>
      )}
    </div>
  );
};
 
export default Page;