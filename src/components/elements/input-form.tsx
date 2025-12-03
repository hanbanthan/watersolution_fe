import type { ChangeEvent, ReactNode } from "react";
import { cn } from "../../libs/utils";

interface InputFormProps {
    name?: string;
    icon?: ReactNode;
    type?: string;
    placeholder?: string;
    className?: string;
    value?: string;
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
}

export const InputForm = ({
    name,
    icon,
    type,
    placeholder,
    className, 
    value, 
    onChange
}: InputFormProps) => {
    return (
        <div className="flex items-center justify-center">
            <span className="text-gray-500">{icon}</span>
            <input
                name={name}
                type={type}
                placeholder={placeholder}
                className={cn('w-full border-none bg-transparent outline-none', className)}
                value={value}
                onChange={onChange}
            />
        </div>
    )
}