import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

interface SohfanEmailLayoutProps {
  preview: string;
  children: React.ReactNode;
  unsubscribeUrl?: string;
}

export function SohfanEmailLayout({
  preview,
  children,
  unsubscribeUrl,
}: SohfanEmailLayoutProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerStyle}>
            <Link href={appUrl} style={{ textDecoration: "none" }}>
              <Img
                src={SOHFAN_MEDIA.mainLogo}
                alt="SOHFAN"
                width={42}
                height={42}
                style={{ margin: "0 auto 8px auto", display: "block" }}
              />
              <Text style={brandTitleStyle}>SOHFAN</Text>
              <Text style={brandSubStyle}>HOME / LIFESTYLE / MORE</Text>
            </Link>
          </Section>

          {/* Main Card */}
          <Section style={cardStyle}>{children}</Section>

          {/* Footer */}
          <Section style={footerStyle}>
            <Text style={footerBrandStyle}>SOHFAN</Text>
            <Text style={footerTextStyle}>
              Thoughtful pieces curated for warm, timeless everyday living.
            </Text>
            <Hr style={footerDividerStyle} />
            <Text style={footerLinksStyle}>
              <Link href={`${appUrl}/shop`} style={footerLinkStyle}>
                Shop
              </Link>{" "}
              &nbsp;&middot;&nbsp;{" "}
              <Link href={`${appUrl}/about`} style={footerLinkStyle}>
                About
              </Link>{" "}
              &nbsp;&middot;&nbsp;{" "}
              <Link href={`${appUrl}/contact`} style={footerLinkStyle}>
                Contact
              </Link>
            </Text>
            {unsubscribeUrl && (
              <Text style={unsubscribeTextStyle}>
                Receiving this because you subscribed to SOHFAN updates.{" "}
                <Link href={unsubscribeUrl} style={footerAccentLinkStyle}>
                  Unsubscribe
                </Link>
              </Text>
            )}
            <Text style={copyrightStyle}>
              &copy; {new Date().getFullYear()} SOHFAN. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: "#F4EEE5",
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  color: "#1D211F",
  margin: 0,
  padding: "32px 16px",
};

const containerStyle: React.CSSProperties = {
  maxWidth: "600px",
  margin: "0 auto",
  backgroundColor: "#FBF9F5",
  border: "1px solid #D8CCBD",
};

const headerStyle: React.CSSProperties = {
  padding: "28px 32px 20px 32px",
  textAlign: "center",
  borderBottom: "1px solid #D8CCBD",
  backgroundColor: "#FBF9F5",
};

const brandTitleStyle: React.CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "24px",
  letterSpacing: "0.22em",
  color: "#171917",
  margin: "0",
  fontWeight: 600,
};

const brandSubStyle: React.CSSProperties = {
  fontSize: "9px",
  letterSpacing: "0.25em",
  color: "#82786D",
  margin: "4px 0 0 0",
};

const cardStyle: React.CSSProperties = {
  padding: "32px",
  backgroundColor: "#FBF9F5",
};

const footerStyle: React.CSSProperties = {
  backgroundColor: "#20211F",
  padding: "28px 32px",
  textAlign: "center",
  color: "#F4EEE5",
};

const footerBrandStyle: React.CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "18px",
  letterSpacing: "0.24em",
  color: "#FFFFFF",
  margin: "0 0 6px 0",
};

const footerTextStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#D7C1A5",
  margin: "0 0 16px 0",
};

const footerDividerStyle: React.CSSProperties = {
  borderColor: "#3A3934",
  margin: "16px 0",
};

const footerLinksStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#D7C1A5",
  margin: "0 0 10px 0",
};

const footerLinkStyle: React.CSSProperties = {
  color: "#F4EEE5",
  textDecoration: "none",
};

const footerAccentLinkStyle: React.CSSProperties = {
  color: "#A67C52",
  textDecoration: "underline",
};

const unsubscribeTextStyle: React.CSSProperties = {
  fontSize: "11px",
  color: "#A9A196",
  margin: "8px 0",
};

const copyrightStyle: React.CSSProperties = {
  fontSize: "11px",
  color: "#82786D",
  margin: "12px 0 0 0",
};
