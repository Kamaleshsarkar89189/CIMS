
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";

import { resetPassword } from "@/services/authService";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function ResetPasswordPage() {
    const router = useRouter();

    const [challengeId, setChallengeId] = useState("");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Retrieve verified password-reset challenge
    useEffect(() => {
        const storedChallenge = sessionStorage.getItem(
            "cimsPasswordResetChallenge"
        );

        if (!storedChallenge) {
            router.replace("/forgot-password");
            return;
        }

        setChallengeId(storedChallenge);
    }, [router]);

    // Reset password
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setErrorMessage("");

        if (password.length < 8) {
            setErrorMessage(
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (password.length > 128) {
            setErrorMessage("Password is too long.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await resetPassword(challengeId, password);

            sessionStorage.removeItem(
                "cimsPasswordResetChallenge"
            );

            router.replace("/login");
        } catch (error: unknown) {
            if (
                typeof error === "object" &&
                error !== null &&
                "response" in error
            ) {
                const response = (
                    error as {
                        response?: {
                            data?: {
                                message?: string;
                            };
                        };
                    }
                ).response;

                setErrorMessage(
                    response?.data?.message ||
                    "Unable to reset password."
                );
            } else {
                setErrorMessage("Unable to connect to the server.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <ShieldCheck size={28} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight">
                        CIMS
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Customer Information Management System
                    </p>
                </div>

                <Card>
                    <CardHeader className="space-y-2">
                        <CardTitle className="text-xl">
                            Create a new password
                        </CardTitle>

                        <CardDescription>
                            Choose a strong password for your account.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="password">
                                    New password
                                </Label>

                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        className="pr-10"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(
                                                event.target.value
                                            )
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    Password must contain 8–128 characters.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">
                                    Confirm new password
                                </Label>

                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        className="pr-10"
                                        value={confirmPassword}
                                        onChange={(event) =>
                                            setConfirmPassword(
                                                event.target.value
                                            )
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {errorMessage && (
                                <div
                                    role="alert"
                                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                                >
                                    {errorMessage}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={loading || !challengeId}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Updating password...
                                    </>
                                ) : (
                                    <>
                                        <LockKeyhole className="mr-2 size-4" />
                                        Reset password
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
