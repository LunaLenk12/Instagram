"use client"

import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { supabaseClient } from "../supabase/client";

const Page = () => {
    const [query, setQuery] = useState("")
    const supabase = supabaseClient()

    const handleQuery = () => {
        setQuery(e.target.value)
    }
    const searchProfile = async () => {
        const response = await supabase.from("profile").select("*").eq("username", query)
    }
    useEffect(() => {
      searchProfile()
    },[])

    return (
        <div>
            <Input value={query} onChange={(e) => handleQuery(e)}/>
        </div>
    )

}
export default Page;