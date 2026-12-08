import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import HcdcLogo from "../assets/Hcdc_logo2.png";
import HcdcBuil from "../assets/hcdc_building.avif";

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setIsSubmitting(true);

            await login({
                email: email.trim(),
                password,
            });

            navigate("/", { replace: true });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const status = err.response?.status;
                const message =
                    err.response?.data?.message ||
                    err.response?.data?.title;

                if (status === 403) {
                    setError(
                        message ||
                        "Your account has not been approved or is currently unavailable."
                    );
                } else if (status === 401) {
                    setError("Incorrect email or password.");
                } else {
                    setError(message || "Unable to log in. Please try again.");
                }
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center px-4 py-10">
            <div
                className="absolute inset-0 bg-cover bg-center brightness-50"
                style={{ backgroundImage: `url(${HcdcBuil})` }}
            />

            <div className="relative z-10 w-full max-w-md">
                <div className="bg-surface/95 backdrop-blur-sm border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
                    <div className="flex flex-col items-center mb-8">
                        <img
                            src={HcdcLogo}
                            alt="Holy Cross of Davao College"
                            className="w-24 h-24 object-contain mb-4"
                        />

                        <h1 className="text-2xl font-bold text-foreground">
                            Welcome Back
                        </h1>

                        <p className="text-sm text-muted mt-2 text-center">
                            Sign in to your HCDC Social account
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            id="email"
                            label="HCDC Email"
                            type="email"
                            placeholder="yourname@hcdc.edu.ph"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                        />

                        <Input
                            id="password"
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        {error && (
                            <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2.5">
                                <p className="text-sm text-red-500">
                                    {error}
                                </p>
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Signing in..." : "Sign In"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted">
                        Is this your first time here?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-brand-red hover:underline"
                        >
                            Create new account
                        </Link>
                        <p>For Faculty and Students: Please wait for the Administrator for the confirmation of your registered accounts.</p>
                    </div>
                </div>

                <p className="text-center text-xs text-muted mt-6">
                    Holy Cross of Davao College · HCDC Social
                </p>
            </div>
        </div>
    );
}
