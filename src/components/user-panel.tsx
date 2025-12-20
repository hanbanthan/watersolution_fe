import { useState } from "react";
import { FaRegCheckCircle } from "react-icons/fa";
import { IoIosLogOut } from "react-icons/io";
import { logout } from "../services/authen";
import { useAuthStore } from "../stores/auth-store";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const UserPanel = () => {
    const { clearAuth } = useAuthStore();
    const navigate = useNavigate();
    const [isLogout, setIsLogout] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");

    const handleLogout = async () => {
        setIsSaving(true);

        try {
            await logout();
            setIsLogout(true);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            clearAuth();
            navigate("/login", { replace: true });
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                if (status == 429) {
                    setError(
                        `You are performing actions too quickly (error ${status}). Please wait for about 1 minute.`
                    );
                    await new Promise((resolve) => setTimeout(resolve, 1000));
                    setError("");
                } else {
                    setIsSaving(false);
                    setIsLogout(true);
                    await new Promise((resolve) => setTimeout(resolve, 1000));
                    clearAuth();
                    navigate("/login", { replace: true });
                    return;
                }
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            role="menu"
            className="absolute right-0 mt-2 w-64 origin-top-right bg-white border border-gray-200 rounded-xl shadow-lg py-2 ring-1 ring-black/5
                 transform transition duration-150 ease-out z-[1100]"
        >
            <div
                onClick={handleLogout}
                className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600
                            flex items-center gap-2 cursor-pointer"
                role="menuitem"
            >
                <IoIosLogOut className="h-4 w-4" /> Logout
            </div>

            <div className="absolute ml-10 mt-2">
                {error && <p className="text-sm text-red-500">{error}</p>}
            </div>

            {isLogout && (
                <div className="px-4 pt-3 pb-2 text-center text-sm text-green-600 border-t border-gray-100">
                    <FaRegCheckCircle className="w-5 h-5 mx-auto mb-1 text-green-500" />
                    <p>Logout successfully!</p>
                </div>
            )}
        </div>
    )
}