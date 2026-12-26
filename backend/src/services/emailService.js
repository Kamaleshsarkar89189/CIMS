
import resend from "../config/resend.js";

// Escape user-provided content before inserting it into HTML.
const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
};

export const sendFollowUpReminderEmail = async (reminder) => {
    const customer = reminder.customerId;

    // Prefer saved reminder details; fall back to the populated customer.
    const customerName =
        reminder.customerName || customer?.name;

    const customerPhone =
        reminder.customerPhone || customer?.phone;

    if (!customerName || !customerPhone) {
        throw new Error("Customer contact information is missing from reminder");
    }

    const reminderDate = new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    }).format(new Date(reminder.reminderDate));

    const safeName = escapeHtml(customerName);
    const safePhone = escapeHtml(customerPhone);
    const safeNote = escapeHtml(
        reminder.note || "No additional note"
    );

    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: process.env.ADMIN_EMAIL,
        subject: `Customer Follow-up Reminder: ${customerName}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Customer Follow-up Reminder</h2>

                <p>A scheduled customer follow-up is due today.</p>

                <h3>Contact Details</h3>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Phone:</strong> ${safePhone}</p>

                <h3>Reminder Details</h3>
                <p><strong>Date:</strong> ${reminderDate}</p>
                <p><strong>Note:</strong> ${safeNote}</p>

                <p>Please contact the person.</p>
            </div>
        `,
    });

    if (error) {
        throw new Error(
            error.message || "Failed to send follow-up reminder email"
        );
    }

    return data;
};



export const sendOtpEmail = async (email, otp, purpose) => {
    const isLogin = purpose === "login";

    const subject = isLogin
        ? "CIMS Login Verification Code"
        : "CIMS Password Reset Verification Code";

    const heading = isLogin
        ? "Verify Your Login"
        : "Reset Your Password";

    const description = isLogin
        ? "Use the following OTP to complete your CIMS login."
        : "Use the following OTP to verify your password reset request.";

    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: email,
        subject,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>${heading}</h2>

                <p>${description}</p>

                <div style="
                    font-size: 32px;
                    font-weight: bold;
                    letter-spacing: 8px;
                    padding: 20px;
                    background: #f3f4f6;
                    text-align: center;
                    border-radius: 8px;
                ">
                    ${otp}
                </div>

                <p>This OTP expires in 5 minutes.</p>

                <p>Never share this code with anyone.</p>

                <p>If you did not request this code, you can ignore this email.</p>
            </div>
        `,
    });

    if (error) {
        throw new Error(
            error.message || "Failed to send OTP email."
        );
    }

    return data;
};
