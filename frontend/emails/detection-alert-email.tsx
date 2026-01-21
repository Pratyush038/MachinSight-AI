import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface DetectionAlertEmailProps {
  pestDetections?: Array<{ name: string; count: number }>;
  diseaseDetections?: Array<{ name: string; count: number }>;
}

export default function DetectionAlertEmail({
  pestDetections = [],
  diseaseDetections = [],
}: DetectionAlertEmailProps) {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "FL Detection System";
  
  return (
    <Html>
      <Head />
      <Preview>{appName} - Daily Detection Summary</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={coverSection}>
            <Section style={upperSection}>
              <Heading style={h1}>Daily Detection Summary</Heading>
              <Text style={mainText}>
                Here's your daily summary of pest and disease detections from your federated learning system.
              </Text>
            </Section>
            <Hr />
            
            {pestDetections.length > 0 && (
              <Section style={detectionSection}>
                <Heading style={h2}>Pest Detections</Heading>
                {pestDetections.map((detection, index) => (
                  <Text key={index} style={detectionText}>
                    • {detection.name}: {detection.count} detection(s)
                  </Text>
                ))}
              </Section>
            )}
            
            {diseaseDetections.length > 0 && (
              <Section style={detectionSection}>
                <Heading style={h2}>Disease Detections</Heading>
                {diseaseDetections.map((detection, index) => (
                  <Text key={index} style={detectionText}>
                    • {detection.name}: {detection.count} detection(s)
                  </Text>
                ))}
              </Section>
            )}
            
            <Hr />
            <Section style={lowerSection}>
              <Text style={footerText}>
                This is an automated alert from {appName}. For more details, please log in to your dashboard.
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#fff",
  color: "#212121",
};

const container = {
  padding: "20px",
  margin: "0 auto",
  backgroundColor: "#eee",
};

const coverSection = {
  backgroundColor: "#fff",
};

const upperSection = {
  padding: "25px 35px",
};

const lowerSection = {
  padding: "25px 35px",
};

const mainText = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "14px",
  margin: "24px 0",
};

const footerText = {
  ...mainText,
  fontSize: "12px",
  color: "#898989",
};

const h1 = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "20px",
  fontWeight: "bold",
  marginBottom: "15px",
};

const h2 = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "16px",
  fontWeight: "bold",
  marginBottom: "10px",
};

const detectionSection = {
  padding: "15px 35px",
};

const detectionText = {
  ...mainText,
  margin: "8px 0",
};
