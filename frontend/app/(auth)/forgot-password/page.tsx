
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { forgotPassword } from "@/services/authService";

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

import { ArrowLeft, Loader2, Mail, ShieldCheck } from "lucide-react";

export default function ForgotPasswordPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        try {
            setErrorMessage("");
            setLoading(true);

            const response = await forgotPassword(email.trim());

            sessionStorage.setItem(
                "cimsPasswordResetChallenge",
                response.data.challengeId
            );

            router.push("/verify-reset-otp");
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
                    "Unable to process your request."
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
                        <div className="mb-2 flex items-center gap-2 text-primary">
                            <Mail size={20} />

                            <span className="text-sm font-medium">
                                Account recovery
                            </span>
                        </div>

                        <CardTitle className="text-xl">
                            Forgot your password?
                        </CardTitle>

                        <CardDescription>
                            Enter your registered email address. We'll send you a password-reset OTP.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="email">
                                    Email address
                                </Label>

                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="admin@example.com"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    required
                                />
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
                                disabled={loading || !email.trim()}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Sending OTP...
                                    </>
                                ) : (
                                    "Send reset OTP"
                                )}
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full"
                                onClick={() => router.push("/login")}
                            >
                                <ArrowLeft className="mr-2 size-4" />
                                Back to login
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
