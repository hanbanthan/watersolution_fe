import { useSearchParams } from "react-router-dom";
import { Return } from "../components/elements/return";
import { useEffect, useState } from "react";
import { ResetPasswordForm } from "../components/authen/reset-password-form";

export const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    if (!token) {
        return (
            <Return />
        )
    }

    const [pwd, setPwd] = useState('')
    const [message, setMessage] = useState('');

    useEffect(() => {
        setMessage('');
    }, [pwd]);

    return (
        <div className="relative flex h-screen overflow-hidden">
            <ResetPasswordForm pwd={pwd} setPwd={setPwd} message={message} setMessage={setMessage} token={token} />
        </div>
    )

}