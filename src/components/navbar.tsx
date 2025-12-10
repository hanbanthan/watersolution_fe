import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/auth-store"
import { useEffect, useRef, useState } from "react";
import { UserPanel } from "./user-panel";

interface NavbarProps {
    avatar: string;
}

export const Navbar = ({
    avatar
}: NavbarProps) => {
    const { user, isLoading, isAuthenticated } = useAuthStore();
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const [open, setOpen] = useState(false);

    const userContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() =>  {
        const handleClickOutside = (event: MouseEvent) => {
            if (userContainerRef.current && !userContainerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
    
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [])

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <nav className="sticky top-0 z-[1000] w-full bg-white shadow-sm border-b border-gray-200">
            <div className="h-16 flex items-center justify-between px-4 md:px-8">
                <Link 
                    to="/"
                    className={`${
                        windowWidth > 640 ? "text-2xl" : "text-xl"
                    } font-bold text-gray-800 font-serif mr-4`}
                    >
                        WaterSolution
                </Link>

                <div ref={userContainerRef} className="relative">
                    <button
                        onClick={() => {
                            setOpen(!open);
                        }}
                        className="mt-1"
                    >
                        <img 
                            src={avatar}
                            alt="User"
                            className="w-8 h-8 rounded-full object-cover"
                        />
                    </button>
                    {open && <UserPanel />}
                </div>
            </div>

           
        
        </nav>
    )
}