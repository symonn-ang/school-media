type LoadingSpinnerProps = {
    size?: "sm" | "md" | "lg";
};

export default function LoadingSpinner({
    size = "md",
}: LoadingSpinnerProps) {
    const sizes = {
        sm: "w-4 h-4",
        md: "w-6 h-6",
        lg: "w-10 h-10",
    };

    return (
        <div
            className={`${sizes[size]} rounded-full border-2 border-border border-t-brand-red animate-spin`}
            role="status"
            aria-label="Loading"
        />
    );
}
