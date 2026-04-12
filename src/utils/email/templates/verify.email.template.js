
export const verifyEmailTemplate = ({ otp, title = "Email Confirmation", userName } = {}) => {
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>Email Confirmation</title>
</head>

<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"
        style="background:#f4f4f4;padding:20px 0;">
        <tr>
            <td align="center">
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600"
                    style="background:#FFFFFF;border-radius:8px;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,0.1);">

                    <!-- Check Icon -->
                    <tr>
                        <td style="padding:15px;text-align:center;background:#fff;">
                            <img src="https://img.icons8.com/color/96/000000/verified-account.png" alt="Check Icon"
                                style="display:block;border:0;max-width:70px;margin:0 auto;">
                        </td>
                    </tr>

                    <!-- Header (Thinner) -->
                    <tr>
                        <td style="padding:10px 20px;text-align:center;background:#9e2442;">
                            <h2 style="margin:0;font-size:20px;color:#fff;font-family:Arial, Helvetica, sans-serif;">
                                Welcome to Saraha App 🎭
                            </h2>
                        </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                        <td style="padding:35px 20px;text-align:center;">
                            <h1 style="margin:0;font-size:26px;color:#333;">${title}</h1>
                            <p style="margin:16px 0;color:#555;font-size:15px;">
                                Hi <strong>${userName}</strong>, please confirm your email to complete your
                                registration.<br>
                                Use the OTP below:
                            </p>

                            <!-- OTP Box -->
                            <div style="margin:25px 0;">
                                <span style="background:#9e2442;color:#fff;font-size:22px;letter-spacing:4px;padding:12px 28px;
                border-radius:6px;display:inline-block;font-weight:bold;">
                                    ${otp}
                                </span>
                            </div>

                            <!-- OTP Info -->
                            <p style="margin:12px 0 0 0;color:#888;font-size:13px;line-height:1.5;">
                                ⏳ This OTP is valid for <strong>2 minutes</strong> only.<br>
                                ⚠️ You have <strong>5 attempts</strong> to enter the correct code.<br>
                                🚫 After that, your account will be temporarily blocked.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>

</html>`
};


