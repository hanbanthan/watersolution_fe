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
        <div className="flex flex-col justify-center lg:flex-row w-full min-h-screen items-center">
            <div 
            >
                <div>
                    <h2>Create Account</h2>
                    <p>
                        <span>Fill in the details below to sign up.</span>
                    </p>

                    <div className="flex flex-col items-center justify-center">
                        <InputForm
                            name="username"
                            icon={<FaRegUser size={22} />}
                            placeholder="Username"
                            className={'placeholder-gray-400'}
                            value={user}
                            onChange={(e) => setUser(e.target.value)}
                        />
                        <InputForm
                            name="email"
                            icon={ <MdOutlineMail size={22} />}
                            placeholder="Email"
                            className={'placeholder-gray-400'}
                            value={mail}
                            onChange={(e) => setMail(e.target.value)}
                        />
                        <InputForm
                            name="password"
                            icon={<MdLockOutline size={22} />}
                            type="password"
                            placeholder="Password"
                            className={'placeholder-gray-400'}
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                        />
                        <InputForm
                            name="re-password"
                            icon={<MdOutlineLockReset size={22} />}
                            type='password'
                            placeholder="Confirm password"
                            className={'placeholder-gray-400'}
                            value={repwd}
                            onChange={(e) => setRepwd(e.target.value)}
                        />
                    </div>

                    <button
                        className={cn("w-full",
                            {"opacity-50 cursor-not-allowed": isLoading}
                        )}
                        onClick={handleRegister}
                        disabled={isLoading}
                    >
                        {isLoading ? "Signning up..." : "Sign up"}
                    </button>

                    {message && (
                        <p className={
                            `text-center mt-3 text-sm ${
                                (message.startsWith("Registration"))
                                    ? 'text-green-600'
                                    : 'text-red-500'
                            }`
                        }>
                            {message}
                        </p>
                    )}
                <p className="text-gray-500 text-center mt-4 test-sm font-semibold">
                    Already have an account?{' '}
                    <span
                        className="font-semibold cursor-pointer hover:text-black"
                        onClick={navigateToLogin}
                    >
                        Back to sign in!
                    </span>
                </p>

                </div>
            </div>
        </div>
    );
}