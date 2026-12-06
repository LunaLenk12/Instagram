"use client"

import { supabaseClient } from "@/app/supabase/client";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";



const Page = () => {
    const params = useParams()
    const supabase = supabaseClient()
    const [currentUserId, setCurrentUserId] = useState(null)

    const getUserProfile = async () => {
      const response =  await supabase.from("profile").select("*, posts(*)")
      console.log(response)
    }
    

    const getCurrentProfile = async () => {
        const response = await supabase.auth.getUser()
        setCurrentUserId(response.data.user.id)
    }
    useEffect(() => {
       getCurrentProfile()
       getUserProfile()
    },[])

    const toggleFollow = async () => {
        const response = await supabase.from("follow").insert({
            followedUserId: params.userId
        })
        console.log(response)
    }
    return (
        <div>
            {params.userId}
            <Button onClick={() => toggleFollow()}>Follow</Button>
        </div>
    )
}
export default Page;