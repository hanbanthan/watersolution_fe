import { FaRegUser } from "react-icons/fa";
import { InputForm } from "../elements/input-form";
import { MdLockOutline } from "react-icons/md";
import { useState } from "react";
import { cn } from "../../libs/utils";
import { setLoading } from "../../stores/auth-store";
import { login } from "../../services/authen";
import { useNavigate } from "react-router-dom";
import axios from "axios";

interface LoginFormProps {
    user: string;
    setUser: (value: string) => void;
    pwd: string;
    setPwd: (value: string) => void;
    message: string;
    setMessage: (value: string) => void;
    setState: (value: string) => void;
}

export const LoginForm = ({
    user,
    setUser,
    pwd,
    setPwd,
    message,
    setMessage,
    setState,
}: LoginFormProps) => {
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async () => {
        setMessage("");
        try {
            if (!user || !pwd) {
                throw new Error("Please fill in all fields");
            }

            setIsLoading(true);
            const username = user;
            const password = pwd;
            const loginWithTimeout = Promise.race([
                login(username, password),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error("Request timeout!")), 60000)
                ),
            ]);
            await loginWithTimeout;
            setMessage("Login Successful!");
            await new Promise((resolve) => setTimeout(resolve, 1500));
            setLoading(true);
            navigate("/", { replace: true });
        } catch (error: any) {
            let displayMessage = "An unknown error occured during login.";

            if (axios.isAxiosError(error)) {
                if (error.response?.status == 429) {
                    displayMessage =
                    "Too many login attemps. Please wait a minute and try it again.";
                } else if (error.response?.data?.message){
                    displayMessage = error.response.data.message;
                } else if (error.message) {
                    displayMessage = error.message;
                }
            } else if (error instanceof Error && error.message) {
                displayMessage = error.message;
            }

            setMessage(displayMessage);
            setIsLoading(false);
        }
    }

    const navigateToRegister = async () => {
        setState("register");
        setMessage("");
        setUser("");
        setPwd("");
    }

    const navigateToForgot = async () => {
        setState("forgot");
        setMessage("");
    }

    return (
        <div className="flex flex-col justify-center lg:flex-row w-full min-h-screen items-center bg-gradient-to-br">
            <div className="bg-white p-8 md:p-10 lg:p-12 w-full max-w-md lg:max-w-none lg:w-[32vw] rounded-2xl shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] border border-gray-100 z-10 flex flex-col">
                {/* Brand header */}
                <div className="text-center mb-4">
                    <h1 className="text-4xl font-bold text-[#1877F2] mb-2">WATER SOLUTION</h1>
                </div>

                {/* Facebook-style header */}
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome back</h2>
                    <p className="text-gray-600 text-base">
                        Log in to your account
                    </p>
                </div>

                <div className="space-y-3">
                    <InputForm
                        name="username"
                        icon={<FaRegUser size={20} />}
                        placeholder="Username"
                        className="placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                    />
                    <InputForm
                        name="password"
                        icon={<MdLockOutline size={20} />}
                        type="password"
                        placeholder="Password"
                        className="placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]"
                        value={pwd}
                        onChange={(e) => setPwd(e.target.value)}
                    />
                </div>

                {/* Facebook-style blue button */}
                <button
                    className={cn(
                        "w-full mt-6 py-3 px-4 rounded-lg font-semibold text-lg text-white transition-all duration-200",
                        "bg-[#1877F2] hover:bg-[#166FE5] active:bg-[#1463CC]",
                        "shadow-md hover:shadow-lg",
                        {"opacity-60 cursor-not-allowed hover:bg-[#1877F2]": isLoading}
                    )}
                    onClick={handleLogin}
                    disabled={isLoading}
                >
                    {isLoading ? "Signing in..." : "Log In"}
                </button>

                <div className="text-center mt-4">
                    <span
                        onClick={navigateToForgot}
                        className="cursor-pointer font-medium text-[#1877F2] hover:underline text-sm"
                    >
                        Forgot password?
                    </span>
                </div>

                {message && (
                    <p className={
                        `text-center mt-4 text-sm font-medium px-3 py-2 rounded ${
                            message.startsWith("Login Successful!")
                                ? 'text-green-700 bg-green-50'
                                : 'text-red-600 bg-red-50'
                        }`
                    }>
                        {message}
                    </p>
                )}

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                    </div>
                </div>

                <p className="text-gray-700 text-center text-sm">
                    Don't have an account?{" "}
                    <span
                        className="font-semibold text-[#1877F2] cursor-pointer hover:underline"
                        onClick={navigateToRegister}
                    >
                        Sign Up
                    </span>
                </p>
            </div>
        </div>
    )
}