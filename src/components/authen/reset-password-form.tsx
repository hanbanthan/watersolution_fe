import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { InputForm } from "../elements/input-form";
import { MdLockOutline } from "react-icons/md";
import { cn } from "../../libs/utils";
import { resetPassword } from "../../services/authen";
import axios from "axios";

interface ResetPasswordFormProps {
    pwd: string;
    setPwd: (value: string) =>  void;
    message: string;
    setMessage: (value: string) => void;
    token: string;
}

export const ResetPasswordForm = ({
    pwd,
    setPwd,
    message,
    setMessage,
    token,
}: ResetPasswordFormProps) => {
    const [repwd, setRepwd] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleResetPassword = async () => {
        setMessage("");
        try {
            if (!pwd || !repwd) {
                throw new Error("Please fill in all fields");
            }
            if (pwd !== repwd) {
                setRepwd("");
                throw new Error("Passwords do not match!");
            }
            setIsLoading(true);
            await resetPassword(pwd, token);
            setMessage("Password reset successful!");
            await new Promise(resolve => setTimeout(resolve, 1500));
            await navigateToLogin();
        } catch (error: any) {
            let displayMessage = "An unknown error occured during reset password.";
            if (axios.isAxiosError(error)) {
                if (error.response?.data?.message) {
                    displayMessage = error.response.data.message;
                } else if (error.message) {
                    displayMessage = error.message;
                }
            } else if (error instanceof Error && error.message) {
                displayMessage = error.message;
            }
            setMessage(displayMessage);
            setIsLoading(false);
        } finally {
            setIsLoading(false);
        }
    }

    const navigateToLogin = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        navigate('/login', { replace: true }); 
    }

    return (
        <div className="flex flex-col justify-center lg:flex-row lg:justify-start w-full min-h-screen items-center">
            <div
                className="hidden lg:flex w-full lg:w-2/5 flex-col justify-center items-center p-8"
            >
                <h1 className="text-4xl font-bold text-black">WATER SOLUTION</h1>
            </div>

            <div className="w-full lg:w-3/5 flex flex-col justify-center items-center p-4 lg:p-0">
                <div className="bg-white p-6 md:p-8 lg:p-10 w-full max-w-md lg:max-w-none lg:w-[30vw] rounded-t-3xl rounded-2xl shadow-lg z-10 flex flex-col" >
                    <h2 className="text-2xl font-bold text-left lg:text-center">Reset Password</h2>
                    <p className="text-gray-500 text-left lg:text-center mb-6">
                        <span className="lg:hidden">Enter and confirm your new password.</span>
                        <span className="hidden lg:inline">Enter your new password below. Make sure it's secure!</span>
                    </p>

                    <div className="space-y-4">
                        <InputForm 
                            name="password"
                            icon={<MdLockOutline size={22} />}
                            type="password"
                            placeholder="New password"
                            className="placeholder-gray-400"
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                        />
                        <InputForm
                            name="confirm-password"
                            icon={<MdLockOutline size={22} />}
                            type="password"
                            placeholder="Confirm password"
                            className="placeholder-gray-400"
                            value={repwd}
                            onChange={(e) => setRepwd(e.target.value)}
                        />
                    </div>

                    {message && (
                        <p className={`text-center mt-3 text-sm ${
                            message.startsWith("Password reset successful!")
                                ? "text-green-600"
                                : "text-red-500"
                        }`}>
                            {message}
                        </p>
                    )}

                    <button
                        className={cn("w-full",
                            {"opacity-50 cursor-not-allowed": isLoading}
                        )}
                        onClick={handleResetPassword}
                        disabled={isLoading}
                    >
                        {isLoading ? "Resetting..." : "Reset Password"}
                    </button>

                    <div className="flex items-center my-5">
                        <hr className="flex-grow border-yellow-400" />
                        <span className="mx-4 text-yello-500 text-sm">or</span>
                        <hr className="flex-grow border-yellow-400" />
                    </div>

                    <p 
                        className="text-gray-500 text-center mt-2 text-sm font-semibold"
                        onClick={navigateToLogin}
                    >
                        Remember your password?{" "}Back to login
                    </p>
                </div>
            </div>
        </div>
    )
}