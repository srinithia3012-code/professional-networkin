 "use client";

import { Bell, BriefcaseBusiness, Home, MessageCircleMore, Users, UserPlus } from 'lucide-react'
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
// method-1 to create type
// type NAVITEMS = {
//     src:string,
//     icon:JSX.Element,
//     text:string
// }

// m-2 to create type
interface NAVITEMS {
    src:string,
    icon:JSX.Element,
    text:string
}

const navItems:NAVITEMS[] = [
    {
        src: "/",
        icon: <Home />,
        text: "Home",
    },
     {
         src: "/network",
          icon: <Users />,
           text: "My Network" 
        }, 
    {
        src: "/requests",
        icon: <UserPlus />,
        text: "Requests",
    },

    {
        src: "/messages",
        icon: <MessageCircleMore />,
        text: "Messaging",
    },
    {
        src: "/jobs",
        icon: <BriefcaseBusiness />,
        text: "Jobs",
    },
    {
        src: "/",
        icon: <Bell />,
        text: "Notification",
    },
]

const NavItems = () => {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch("/api/messages/unread");
        const data = await res.json();
        if (mounted) setUnread(data?.unread || 0);
      } catch {
        if (mounted) setUnread(0);
      }
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className='flex gap-8'>
        {
            navItems.map((navItem, index)=>{
                const isBell = navItem.text === "Notification";
                const bellActive = isBell && unread > 0;
                return (
                    <div key={index} className='flex flex-col items-center cursor-pointer text-[#666666] hover:text-black'>
                        <span className={bellActive ? "text-blue-600" : ""}>
                          {isBell ? <Bell className={bellActive ? "fill-blue-600" : ""} /> : navItem.icon}
                        </span>
                        <Link className='text-xs' href={navItem.src}>{navItem.text}</Link>
                    </div>
                )
            })
        }
    </div>
  )
}

export default NavItems
