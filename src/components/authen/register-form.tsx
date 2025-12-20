import { useState } from "react";
import { InputForm } from "../elements/input-form";
import { FaRegUser } from "react-icons/fa";
import { MdLockOutline, MdOutlineLockReset, MdOutlineMail } from "react-icons/md";
import { register } from "../../services/authen";
import axios from "axios";
import { cn } from "../../libs/utils";

interface RegisterFormProps {
    user: string;
    setUser: (value: string) => void;
    pwd: string;
    setPwd: (value: string) => void;
    message: string;
    setMessage: (value: string) => void;
    setState: (value: string) => void;
}

export const RegisterForm = ({ user, setUser, pwd, setPwd, message, setMessage, setState }: RegisterFormProps) => {
    const [repwd, setRepwd] = useState('');
    const [mail, setMail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        setMessage("");
        try {
            if (!user || !mail || !pwd || !repwd) {
                throw new Error("Please fill in all fields!");
            }
            if (pwd !== repwd) {
                setRepwd("");
                throw new Error("Passwords do not match!");
            }

            setIsLoading(true);
            const username = user;
            const email = mail;
            const password = pwd;

            const registerWithTimeOut = Promise.race([
                register(username, email, password),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error("Request timeout!")), 8000)
                ),
            ]);

            await registerWithTimeOut;
            setMessage("Registration successfull! Please log in.");
            await new Promise(resolve => setTimeout(resolve, 1500));
            setPwd("");
            await navigateToLogin();
        } catch (error: any) {
            let displayMessage = "An unknown error occured during register";
            
            if (axios.isAxiosError(error)) {
                if (error.response?.status == 429) {
                    displayMessage = "To many register attemps. Please wait a minute and try again.";
                } else if (error.response?.data?.message) {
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
    };

    const navigateToLogin = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setState('login');
        setMessage("");
        setPwd("");
    }

    return (
        <div className="flex flex-col justify-center lg:flex-row w-full min-h-screen items-center bg-gradient-to-br ">
            <div className="bg-white p-8 md:p-10 lg:p-12 w-full max-w-md lg:max-w-none lg:w-[32vw] rounded-2xl shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] border border-gray-100 z-10 flex flex-col">
                {/* Facebook-style header */}
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h2>
                    <p className="text-gray-600 text-base">
                        It's quick and easy.
                    </p>
                </div>

                <div className="space-y-3">
                    <InputForm
                        name="username"
                        icon={<FaRegUser size={20} />}
                        placeholder="Username"
                        className={'placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]'}
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                    />
                    <InputForm
                        name="email"
                        icon={ <MdOutlineMail size={20} />}
                        placeholder="Email address"
                        className={'placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]'}
                        value={mail}
                        onChange={(e) => setMail(e.target.value)}
                    />
                    <InputForm
                        name="password"
                        icon={<MdLockOutline size={20} />}
                        type="password"
                        placeholder="New password"
                        className={'placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]'}
                        value={pwd}
                        onChange={(e) => setPwd(e.target.value)}
                    />
                    <InputForm
                        name="re-password"
                        icon={<MdOutlineLockReset size={20} />}
                        type='password'
                        placeholder="Confirm password"
                        className={'placeholder-gray-500 border-gray-300 focus:border-[#1877F2] focus:ring-[#1877F2]'}
                        value={repwd}
                        onChange={(e) => setRepwd(e.target.value)}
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
                    onClick={handleRegister}
                    disabled={isLoading}
                >
                    {isLoading ? "Signing up..." : "Sign Up"}
                </button>

                {message && (
                    <p className={
                        `text-center mt-4 text-sm font-medium px-3 py-2 rounded ${
                            (message.startsWith("Registration"))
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
                    Already have an account?{' '}
                    <span
                        className="font-semibold text-[#1877F2] cursor-pointer hover:underline"
                        onClick={navigateToLogin}
                    >
                        Log In
                    </span>
                </p>
            </div>
        </div>
    );
}