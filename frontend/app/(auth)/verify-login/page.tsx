
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { resendLoginOtp } from "@/services/authService";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Loader2, ShieldCheck, Mail } from "lucide-react";

export default function VerifyLoginPage() {
    const router = useRouter();
    const { verifyOtp } = useAuth();

    const [challengeId, setChallengeId] = useState("");
    const [otp, setOtp] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(60);

    // Retrieve login challenge
    useEffect(() => {
        const storedChallenge = sessionStorage.getItem(
            "cimsLoginChallenge"
        );

        if (!storedChallenge) {
            router.replace("/login");
            return;
        }

        setChallengeId(storedChallenge);
    }, [router]);

    // Resend countdown
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown((previous) => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown]);

    // Verify OTP
    const handleVerify = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        try {
            setErrorMessage("");
            setLoading(true);

            await verifyOtp(challengeId, otp);

            sessionStorage.removeItem("cimsLoginChallenge");

            router.replace("/dashboard");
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
                    "OTP verification failed."
                );
            } else {
                setErrorMessage("Unable to connect to the server.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResend = async () => {
        if (countdown > 0 || !challengeId) return;

        try {
            setErrorMessage("");
            setSuccessMessage("");
            setResending(true);

            const response = await resendLoginOtp(challengeId);

            setSuccessMessage(response.message);
            setOtp("");
            setCountdown(60);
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
                    "Unable to resend OTP."
                );
            } else {
                setErrorMessage("Unable to connect to the server.");
            }
        } finally {
            setResending(false);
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
                                Email verification
                            </span>
                        </div>

                        <CardTitle className="text-xl">
                            Verify your login
                        </CardTitle>

                        <CardDescription>
                            Enter the six-digit OTP sent to your registered email address.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form
                            onSubmit={handleVerify}
                            className="space-y-5"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="otp">
                                    One-time password
                                </Label>

                                <Input
                                    id="otp"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    placeholder="Enter 6-digit OTP"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(event) =>
                                        setOtp(
                                            event.target.value.replace(
                                                /\D/g,
                                                ""
                                            )
                                        )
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

                            {successMessage && (
                                <div className="rounded-md border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-600">
                                    {successMessage}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={
                                    loading ||
                                    otp.length !== 6 ||
                                    !challengeId
                                }
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    "Verify OTP"
                                )}
                            </Button>

                            <div className="text-center text-sm">
                                <p className="text-muted-foreground">
                                    Didn't receive the OTP?
                                </p>

                                <Button
                                    type="button"
                                    variant="link"
                                    className="mt-1"
                                    disabled={
                                        countdown > 0 ||
                                        resending ||
                                        !challengeId
                                    }
                                    onClick={handleResend}
                                >
                                    {resending ? (
                                        "Sending..."
                                    ) : countdown > 0 ? (
                                        `Resend OTP in ${countdown}s`
                                    ) : (
                                        "Resend OTP"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
