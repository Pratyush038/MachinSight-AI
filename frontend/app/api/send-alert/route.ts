import DetectionAlertEmail from "@/emails/detection-alert-email";
import { Resend } from "resend";

const resendApiKey = process.env.NEXT_PUBLIC_RESEND_API_KEY;

export async function POST(request: Request) {
  try {
    const { email, pestDetections, diseaseDetections } = await request.json();

    if (!email) {
      return Response.json({ error: "Email is required." }, { status: 400 });
    }

    if (!resendApiKey) {
      console.error("Resend API key is not configured");
      return Response.json({ error: "Email service is not configured." }, { status: 500 });
    }

    const resend = new Resend(resendApiKey);

    const resendRes = await resend.emails.send({
      from: `PlantPatrol <alerts@${process.env.NEXT_PUBLIC_RESEND_DOMAIN}>`,
      to: [email],
      subject: "PlantPatrol - Daily Detection Summary",
      react: DetectionAlertEmail({ pestDetections, diseaseDetections }),
    });

    if (resendRes.error) {
      return Response.json({ error: resendRes.error }, { status: 500 });
    }

    return Response.json({ data: resendRes.data });

  } catch (error) {
    console.error("Error sending alert email:", error);
    return Response.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
