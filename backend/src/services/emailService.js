import resend from "../config/resend.js";

export const sendFollowUpReminderEmail = async (reminder) => {
    const customer = reminder.customerId;

    if (!customer) {
        throw new Error("Customer information is missing from reminder");
    }

    const reminderDate = new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    }).format(new Date(reminder.reminderDate));

    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: process.env.ADMIN_EMAIL,
        subject: `Customer Follow-up Reminder: ${customer.name}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Customer Follow-up Reminder</h2>

                <p>A scheduled customer follow-up is due today.</p>

                <h3>Customer Details</h3>
                <p><strong>Name:</strong> ${customer.name}</p>
                <p><strong>Phone:</strong> ${customer.phone}</p>

                <h3>Reminder Details</h3>
                <p><strong>Date:</strong> ${reminderDate}</p>
                <p><strong>Note:</strong> ${reminder.note || "No additional note"}</p>

                <p>Please contact the customer.</p>
            </div>
        `,
    });

    if (error) {
        throw new Error(error.message || "Failed to send follow-up reminder email");
    }

    return data;
};