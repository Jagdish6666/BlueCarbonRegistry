import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  type: 'project_submitted' | 'project_approved' | 'project_rejected' | 'credit_request' | 'credit_approved' | 'payment_reminder';
  recipientEmail: string;
  recipientName: string;
  data: {
    projectTitle?: string;
    submitterName?: string;
    submitterRole?: string;
    submitterOrganization?: string;
    rejectionReason?: string;
    approverName?: string;
    companyName?: string;
    creditsRequested?: number;
    creditsApproved?: number;
    amount?: number;
    paymentDeadline?: string;
  };
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, recipientEmail, recipientName, data }: NotificationRequest = await req.json();

    let subject = "";
    let htmlContent = "";

    switch (type) {
      case 'project_submitted':
        subject = `New Project Submission: ${data.projectTitle}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Project Submission</h2>
            <p>Dear ${recipientName},</p>
            <p>A new blue carbon project has been submitted for review:</p>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #1f2937;">Project Details:</h3>
              <p><strong>Title:</strong> ${data.projectTitle}</p>
              <p><strong>Submitted by:</strong> ${data.submitterName}</p>
              <p><strong>Role:</strong> ${data.submitterRole}</p>
              <p><strong>Organization:</strong> ${data.submitterOrganization || 'N/A'}</p>
            </div>
            <p>Please review this submission in the NCCR Admin Portal.</p>
            <p>Best regards,<br>NCCR Admin System</p>
          </div>
        `;
        break;

      case 'project_approved':
        subject = `Project Approved: ${data.projectTitle}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #16a34a;">Project Approved! 🎉</h2>
            <p>Dear ${recipientName},</p>
            <p>Congratulations! Your blue carbon project has been approved:</p>
            <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a;">
              <h3 style="margin-top: 0; color: #16a34a;">Project Details:</h3>
              <p><strong>Title:</strong> ${data.projectTitle}</p>
              <p><strong>Approved by:</strong> ${data.approverName}</p>
            </div>
            <p>Your project will now be monitored and tracked for carbon credit generation.</p>
            <p>Best regards,<br>NCCR Team</p>
          </div>
        `;
        break;

      case 'project_rejected':
        subject = `Project Status Update: ${data.projectTitle}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #dc2626;">Project Review Update</h2>
            <p>Dear ${recipientName},</p>
            <p>We have reviewed your blue carbon project submission:</p>
            <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
              <h3 style="margin-top: 0; color: #dc2626;">Project Details:</h3>
              <p><strong>Title:</strong> ${data.projectTitle}</p>
              <p><strong>Status:</strong> Requires Revision</p>
              <p><strong>Feedback:</strong> ${data.rejectionReason}</p>
            </div>
            <p>Please address the feedback and resubmit your project for further review.</p>
            <p>Best regards,<br>NCCR Team</p>
          </div>
        `;
        break;

      case 'credit_request':
        subject = `New Carbon Credit Request from ${data.companyName}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Carbon Credit Request</h2>
            <p>Dear ${recipientName},</p>
            <p>A new carbon credit request has been submitted:</p>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #1f2937;">Request Details:</h3>
              <p><strong>Company:</strong> ${data.companyName}</p>
              <p><strong>Credits Requested:</strong> ${data.creditsRequested}</p>
              <p><strong>Estimated Amount:</strong> ₹${data.amount}</p>
            </div>
            <p>Please review this request in the admin portal.</p>
            <p>Best regards,<br>NCCR Admin System</p>
          </div>
        `;
        break;

      case 'credit_approved':
        subject = `Carbon Credit Request Approved - ${data.companyName}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #16a34a;">Carbon Credit Request Approved! 🎉</h2>
            <p>Dear ${recipientName},</p>
            <p>Your carbon credit request has been approved:</p>
            <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a;">
              <h3 style="margin-top: 0; color: #16a34a;">Approval Details:</h3>
              <p><strong>Credits Approved:</strong> ${data.creditsApproved}</p>
              <p><strong>Total Amount:</strong> ₹${data.amount}</p>
              <p><strong>Payment Deadline:</strong> ${data.paymentDeadline}</p>
            </div>
            <p>Please complete the payment by the deadline to receive your carbon credits.</p>
            <p>Best regards,<br>NCCR Team</p>
          </div>
        `;
        break;

      case 'payment_reminder':
        subject = `Payment Reminder - Carbon Credit Purchase`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #f59e0b;">Payment Reminder</h2>
            <p>Dear ${recipientName},</p>
            <p>This is a reminder about your pending carbon credit payment:</p>
            <div style="background-color: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <h3 style="margin-top: 0; color: #f59e0b;">Payment Details:</h3>
              <p><strong>Credits:</strong> ${data.creditsApproved}</p>
              <p><strong>Amount Due:</strong> ₹${data.amount}</p>
              <p><strong>Payment Deadline:</strong> ${data.paymentDeadline}</p>
            </div>
            <p>Please complete your payment to secure your carbon credits.</p>
            <p>Best regards,<br>NCCR Team</p>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown notification type: ${type}`);
    }

    const emailResponse = await resend.emails.send({
      from: "NCCR Admin Portal <noreply@resend.dev>",
      to: [recipientEmail],
      subject: subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", emailResponse);

    // Create notification record in database
    const { error: notificationError } = await supabase
      .from('notifications')
      .insert({
        type: type,
        recipient_type: 'email',
        recipient_id: recipientEmail,
        title: subject,
        message: htmlContent,
        is_email_sent: true,
        email_sent_at: new Date().toISOString(),
      });

    if (notificationError) {
      console.error("Error creating notification record:", notificationError);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      emailId: emailResponse.data?.id 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-notification-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
