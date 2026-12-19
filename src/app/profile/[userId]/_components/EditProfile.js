import { supabaseClient } from "@/app/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useState } from "react"

export const EditProfile = ({isOpen, handleDialog, username, bio,  currentUserId   }) => {
    const supabase = supabaseClient()
    const [userInfo, setUserInfo] = useState({
        username: username,
        bio: bio
    })
   const handleUserInfo = (e) => {
    if (e.target.name === "username") {
        setUserInfo({...userInfo, username:e.target.value})
    } else {
        setUserInfo({...userInfo, bio:e.target.value})
    }
   }

   const UpdateUserProfile = async () => {
       const response = await supabase.from("profile").update({
        username: userInfo.username,
        bio: userInfo.bio
       })
       .eq("id" , currentUserId);
       if (response.error) {
        toast.add({
          type:"error",
          description: "Please Try Again"
        })
       }else {
        toast.add({
          type:"success",
          description:"You have successfully changed your profile"
        })
        handleDialog();
       }
   }
  
    return (
        <Dialog open={isOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you absolutely sure?</DialogTitle>
      <Input value={userInfo.username} onChange={(e) => handleUserInfo(e)} name="username"/>
      <Input value={userInfo.bio} onChange={(e) => handleUserInfo(e)} name="bio"/>
    </DialogHeader>
    <Button onClick={handleDialog}>Cancel</Button>
    <Button onClick={UpdateUserProfile}>Save</Button>
  </DialogContent>
</Dialog>
    )
}