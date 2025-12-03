import { useEffect, useState } from "react";
import { LoginForm } from "../components/authen/login-form";
import { RegisterForm } from "../components/authen/register-form";
import { ForgotPasswordForm } from "../components/authen/forgot-password";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth-store";

export const Login = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();

    const [user, setUser] = useState('');
    const [pwd, setPwd] = useState('');
    const [message, setMessage] = useState('');
    const [state, setState] = useState('login');

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/', { replace: true });
        }
    },[]);

    const renderForm = () => {
        switch(state) {
            case 'login':
                return <LoginForm user={user} setUser={setUser} pwd={pwd} setPwd={setPwd} message={message} setMessage={setMessage} setState={setState} />
            case 'register':
                return <RegisterForm user={user} setUser={setUser} pwd={pwd} setPwd={setPwd} message={message} setMessage={setMessage} setState={setState} />
            case 'forgot':
                return <ForgotPasswordForm />
            default:
                return null;
        }
    }
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <main className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
                {renderForm()}
            </main>

        </div>
    );
}