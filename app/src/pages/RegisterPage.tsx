import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import HcdcBuil from "../assets/hcdc_building.avif";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import HcdcLogo from "../assets/Hcdc_logo2.png";

export default function RegisterPage() {
    const { register } = useAuth();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [roleName, setRoleName] = useState<"Student" | "Teacher">("Student");

    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
            setError("Please complete all fields.");
            return;
        }

        if (!email.trim().toLowerCase().endsWith("@hcdc.edu.ph")) {
            setError("Please use your HCDC email address.");
            return;
        }

        if (password.length < 8) {
            setError("Your password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);

            await register({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                password,
                roleName,
            });

            setIsRegistered(true);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const message =
                    err.response?.data?.message ||
                    err.response?.data?.title;

                setError(message || "Registration failed. Please try again.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isRegistered) {
        return (
            <div className="relative min-h-screen flex items-center justify-center px-4 py-10">
                <div
                    className="absolute inset-0 bg-cover bg-center brightness-50"
                    style={{ backgroundImage: `url(${HcdcBuil})` }}
                />

                <div className="relative z-10 w-full max-w-md bg-surface/95 backdrop-blur-sm border border-border rounded-2xl p-6 sm:p-8 shadow-xl text-center">
                    <img
                        src={HcdcLogo}
                        alt="Holy Cross of Davao College"
                        className="w-24 h-24 object-contain mx-auto mb-5"
                    />

                    <h1 className="text-2xl font-bold text-foreground">
                        Registration Successful!
                    </h1>

                    <p className="text-sm text-muted mt-4 leading-relaxed">
                        Your account has been created and is currently
                        pending approval by an administrator.
                    </p>

                    <p className="text-sm text-muted mt-2">
                        You'll be able to sign in once your account is approved.
                    </p>

                    <Link
                        to="/login"
                        className="inline-block mt-6 text-sm font-semibold text-brand-red hover:underline"
                    >
                        Back to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen flex items-center justify-center px-4 py-10">
            <div
                className="absolute inset-0 bg-cover bg-center brightness-50"
                style={{ backgroundImage: `url(${HcdcBuil})` }}
            />

            <div className="relative z-10 w-full max-w-md">
                <div className="bg-surface/95 backdrop-blur-sm border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
                    <div className="flex flex-col items-center mb-7">
                        <img
                            src={HcdcLogo}
                            alt="Holy Cross of Davao College"
                            className="w-24 h-24 object-contain mb-4"
                        />

                        <h1 className="text-2xl font-bold text-foreground">
                            Create an Account
                        </h1>

                        <p className="text-sm text-muted mt-2 text-center">
                            Join the HCDC Social community
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                id="firstName"
                                label="First Name"
                                placeholder="First name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                autoComplete="given-name"
                                maxLength={100}
                                required
                            />

                            <Input
                                id="lastName"
                                label="Last Name"
                                placeholder="Last name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                autoComplete="family-name"
                                maxLength={100}
                                required
                            />
                        </div>

                        <Input
                            id="email"
                            label="HCDC Email"
                            type="email"
                            placeholder="yourname@hcdc.edu.ph"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            maxLength={255}
                            required
                        />

                        <Input
                            id="password"
                            label="Password"
                            type="password"
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={128}
                            required
                        />

                        <Input
                            id="confirmPassword"
                            label="Confirm Password"
                            type="password"
                            placeholder="Re-enter your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            maxLength={128}
                            required
                        />

                        <div className="w-full space-y-1.5">
                            <label
                                htmlFor="roleName"
                                className="block text-sm font-medium text-foreground"
                            >
                                Account Type
                            </label>

                            <select
                                id="roleName"
                                value={roleName}
                                onChange={(e) =>
                                    setRoleName(e.target.value as "Student" | "Teacher")
                                }
                                className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/20"
                            >
                                <option value="Student">Student</option>
                                <option value="Teacher">Teacher</option>
                            </select>
                        </div>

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
                            {isSubmitting ? "Creating Account..." : "Register"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-brand-red hover:underline"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>

                <p className="text-center text-xs text-muted mt-6">
                    Holy Cross of Davao College · HCDC Social
                </p>
            </div>
        </div>
    );
}
