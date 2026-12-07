import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
};

export default function Input({
    label,
    error,
    className = "",
    id,
    ...props
}: InputProps) {
    return (
        <div className="w-full space-y-1.5">
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-foreground">
                    {label}
                </label>
            )}

            <input
                id={id}
                className={`w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted focus:border-brand-red focus:ring-2 focus:ring-brand-red/20 ${className}`}
                {...props}
            />

            {error && (
                <p className="text-sm text-red-500">{error}</p>
            )}
        </div>
    );
}
