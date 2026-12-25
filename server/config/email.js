const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail', // or any other email service
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Email templates
const emailTemplates = {
  welcome: (user) => ({
    subject: 'Welcome to PGStay - Your PG/Hostel Booking Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to PGStay</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
          }
          .content {
            padding: 40px 30px;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: bold;
            margin: 20px 0;
          }
          .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to PGStay! 🏠</h1>
            <p>Your journey to finding the perfect PG/Hostel starts here</p>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>Thank you for joining PGStay! We're excited to help you find your perfect accommodation.</p>
            <p>With PGStay, you can:</p>
            <ul>
              <li>🔍 Search and filter properties by location, price, and preferences</li>
              <li>⭐ Read reviews from other tenants</li>
              <li>💬 Chat directly with property owners</li>
              <li>📅 Book your stay with confidence</li>
            </ul>
            <p>Ready to get started? Browse our available properties now!</p>
            <div style="text-align: center;">
              <a href="http://localhost:3000/properties" class="cta-button">Explore Properties</a>
            </div>
            <p>If you have any questions, feel free to reach out to our support team.</p>
            <p>Best regards,<br>The PGStay Team</p>
          </div>
          <div class="footer">
            <p>© 2024 PGStay. All rights reserved.</p>
            <p>This email was sent to ${user.email} because you registered on our platform.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  bookingConfirmation: (booking, property, user) => ({
    subject: `Booking Confirmation - ${property.title}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmation</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
          }
          .content {
            padding: 40px 30px;
          }
          .booking-details {
            background-color: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #dee2e6;
          }
          .detail-row:last-child {
            border-bottom: none;
          }
          .status-badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: bold;
            background-color: #ffc107;
            color: #856404;
          }
          .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Confirmed! ✅</h1>
            <p>Your booking request has been successfully submitted</p>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>Great news! Your booking request for <strong>${property.title}</strong> has been successfully submitted.</p>
            
            <div class="booking-details">
              <h3>Booking Details</h3>
              <div class="detail-row">
                <span><strong>Property:</strong></span>
                <span>${property.title}</span>
              </div>
              <div class="detail-row">
                <span><strong>Location:</strong></span>
                <span>${property.location}</span>
              </div>
              <div class="detail-row">
                <span><strong>Check-in:</strong></span>
                <span>${new Date(booking.checkInDate).toLocaleDateString()}</span>
              </div>
              <div class="detail-row">
                <span><strong>Check-out:</strong></span>
                <span>${new Date(booking.checkOutDate).toLocaleDateString()}</span>
              </div>
              <div class="detail-row">
                <span><strong>Monthly Rent:</strong></span>
                <span>₹${property.price}</span>
              </div>
              <div class="detail-row">
                <span><strong>Status:</strong></span>
                <span class="status-badge">Pending Approval</span>
              </div>
            </div>
            
            <p><strong>What happens next?</strong></p>
            <ol>
              <li>The property owner will review your booking request</li>
              <li>You'll receive an email once the booking is approved or rejected</li>
              <li>Upon approval, you can proceed with payment</li>
              <li>You can track your booking status in your dashboard</li>
            </ol>
            
            <p>Have questions? Feel free to chat with the property owner directly through our platform.</p>
            
            <p>Best regards,<br>The PGStay Team</p>
          </div>
          <div class="footer">
            <p>© 2024 PGStay. All rights reserved.</p>
            <p>This email was sent to ${user.email} regarding your booking.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  bookingApproved: (booking, property, user) => ({
    subject: `Booking Approved - ${property.title}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Approved</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
          }
          .content {
            padding: 40px 30px;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: bold;
            margin: 20px 0;
          }
          .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Approved! 🎉</h1>
            <p>Your booking has been confirmed by the property owner</p>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>Exciting news! Your booking for <strong>${property.title}</strong> has been approved by the property owner.</p>
            
            <p><strong>Booking Summary:</strong></p>
            <ul>
              <li>📍 <strong>Property:</strong> ${property.title}</li>
              <li>📅 <strong>Check-in:</strong> ${new Date(booking.checkInDate).toLocaleDateString()}</li>
              <li>📅 <strong>Check-out:</strong> ${new Date(booking.checkOutDate).toLocaleDateString()}</li>
              <li>💰 <strong>Monthly Rent:</strong> ₹${property.price}</li>
            </ul>
            
            <p>Please proceed with the payment to secure your booking. You can make the payment through your dashboard.</p>
            
            <div style="text-align: center;">
              <a href="http://localhost:3000/my-bookings" class="cta-button">View My Bookings</a>
            </div>
            
            <p>If you have any questions or need to make changes to your booking, please contact us.</p>
            
            <p>Best regards,<br>The PGStay Team</p>
          </div>
          <div class="footer">
            <p>© 2024 PGStay. All rights reserved.</p>
            <p>This email was sent to ${user.email} regarding your approved booking.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordReset: (user, resetToken) => ({
    subject: 'Password Reset - PGStay',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
          }
          .content {
            padding: 40px 30px;
          }
          .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: bold;
            margin: 20px 0;
          }
          .warning {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 5px;
            padding: 15px;
            margin: 20px 0;
            color: #856404;
          }
          .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset 🔐</h1>
            <p>Reset your PGStay account password</p>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>We received a request to reset your password for your PGStay account.</p>
            
            <p>Click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="http://localhost:3000/reset-password?token=${resetToken}" class="reset-button">Reset Password</a>
            </div>
            
            <div class="warning">
              <strong>Important:</strong>
              <ul>
                <li>This link will expire in 1 hour for security reasons</li>
                <li>If you didn't request this password reset, please ignore this email</li>
                <li>Never share this link with anyone</li>
              </ul>
            </div>
            
            <p>If you have any trouble resetting your password, please contact our support team.</p>
            
            <p>Best regards,<br>The PGStay Team</p>
          </div>
          <div class="footer">
            <p>© 2024 PGStay. All rights reserved.</p>
            <p>This email was sent to ${user.email} because a password reset was requested.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Send email function
const sendEmail = async (to, template) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: template.subject,
      html: template.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  emailTemplates
};
