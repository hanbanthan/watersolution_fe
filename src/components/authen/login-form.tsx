import { FaRegUser } from "react-icons/fa";
import { InputForm } from "../elements/input-form";
import { MdLockOutline } from "react-icons/md";
import { useEffect, useState } from "react";
import { cn } from "../../libs/utils";
import { setLoading } from "../../stores/auth-store";
import { login } from "../../services/authen";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { env } from "../../libs";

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
                    setTimeout(() => reject(new Error("Request timeout!")), 5000)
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
        <div className="flex flex-col items-center justify-center">
            <div>
                <h1>WATER SOLUTION</h1>
            </div>

            <div>
                <div>
                    <h2>Welcome back</h2>
                    
                    <p>
                        <span>Log in with your account</span>
                    </p>

                    <div className="flex flex-col items-center justify-center">
                        <InputForm
                            name="username"
                            icon={<FaRegUser size={22} />}
                            placeholder="Username"
                            className="placeholder-gray-400"
                            value={user}
                            onChange={(e) => setUser(e.target.value)}
                        />
                        <InputForm
                            name="password"
                            icon={<MdLockOutline size={22} />}
                            type="password"
                            placeholder="Password"
                            className="placeholder-gray-400"
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                        />
                    </div>

                    <button
                        className={cn("w-full",
                            {"opacity-50 cursor-not-allowed": isLoading}
                        )}
                        onClick={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? "Signing in..." : "Sign in"}
                    </button>

                    <span
                        onClick={navigateToForgot}
                        className="cursor-pointer font-semibold hover:text-yellow-600 text-yellow-500 text-center mt-4 text-sm font-semibold"
                    >
                        Forgot password?
                    </span>

                    {message && (
                        <p
                            className={`text-center mt-3 test-sm ${
                                message.startsWith("Login Successful!")
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                        >
                            {message}
                        </p>
                    )}

                    <p className="text-gray-500 text-center mt-4 text-sm font-semibold">
                        Don't have an account?{" "}
                        <span
                            className="font-semibold cursor-pointer hover:text-black"
                            onClick={navigateToRegister}
                        >
                            Sign up here!
                        </span>
                    </p>
                </div>
            </div>
        </div>
    )
}