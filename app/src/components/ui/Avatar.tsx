type AvatarProps = {
    src?: string | null;
    name: string;
    size?: "sm" | "md" | "lg" | "xl";
};

export default function Avatar({
    src,
    name,
    size = "md",
}: AvatarProps) {
    const sizes = {
        sm: "w-8 h-8 text-xs",
        md: "w-10 h-10 text-sm",
        lg: "w-12 h-12 text-base",
        xl: "w-20 h-20 text-2xl",
    };

    const initials = name
        .trim()
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    return (
        <div
            className={`${sizes[size]} shrink-0 overflow-hidden rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center font-semibold`}
        >
            {src ? (
                <img
                    src={src}
                    alt={name}
                    className="w-full h-full object-cover"
                />
            ) : (
                initials
            )}
        </div>
    );
}
