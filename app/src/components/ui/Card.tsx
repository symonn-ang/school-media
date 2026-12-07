import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export default function Card({ children, className = "", ...props }: CardProps) {
    return (
        <div className={`bg-surface border border-border ${className}`} {...props}>
            {children}
        </div>
    );
}
