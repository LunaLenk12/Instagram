"use client"

import { useEffect, useState } from "react"
import { supabaseClient } from "../supabase/client"
import Link from "next/link"
import { Home, PlusSquare, Search, User } from "lucide-react"


export const BottomNav = () => {
    const supabase = supabaseClient()
    const [currentUserId, setCurrentUserId] = useState()

    const getCurrentProfile = async () => {
        const response = await supabase.auth.getUser();
        setCurrentUserId(response.data.user.id)
    }
    useEffect(() => {
     getCurrentProfile()
    },[])

    const linkClass =
      "flex h-12 w-12 items-center justify-center text-neutral-900 transition hover:text-[#dc2743] md:h-14 md:w-14 md:rounded-lg md:hover:bg-neutral-100"

    return (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-neutral-200 bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)] md:bottom-0 md:right-auto md:top-0 md:w-20 md:border-r md:border-t-0 md:shadow-[2px_0_8px_rgba(0,0,0,0.08)]">
         <div className="mx-auto flex h-16 w-full max-w-[470px] items-center justify-evenly px-3 md:h-full md:max-w-none md:flex-col md:justify-evenly md:px-0 md:py-16">
           <Link href={"/"} aria-label="Home" className={linkClass}>
             <Home className="h-7 w-7" strokeWidth={1.75} />
           </Link>
           <Link href={"/create-post"} aria-label="Post" className={linkClass}>
             <PlusSquare className="h-7 w-7" strokeWidth={1.75} />
           </Link>
           <Link href={"/search"} aria-label="Search" className={linkClass}>
             <Search className="h-7 w-7" strokeWidth={1.75} />
           </Link>
           <Link href={`/profile/${currentUserId}`} aria-label="Profile" className={linkClass}>
             <User className="h-7 w-7" strokeWidth={1.75} />
           </Link>
         </div>
        </div>
    )
}