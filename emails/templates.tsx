import {
  Button,
  Column,
  Heading,
  Hr,
  Img,
  Row,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import { SohfanEmailLayout } from "./layout";
import { formatCurrency } from "@/lib/utils";
import type { OrderItemSnapshot } from "@/types";

const eyebrowStyle: React.CSSProperties = {
  fontSize: "10px",
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: "#A67C52",
  margin: "0 0 8px 0",
  fontWeight: 600,
};

const headingStyle: React.CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
  fontSize: "30px",
  lineHeight: "1.2",
  color: "#171917",
  margin: "0 0 16px 0",
  fontWeight: 500,
};

const paragraphStyle: React.CSSProperties = {
  fontSize: "15px",
  lineHeight: "1.65",
  color: "#514B43",
  margin: "0 0 16px 0",
};

const primaryBtnStyle: React.CSSProperties = {
  backgroundColor: "#20211F",
  color: "#FFFFFF",
  fontSize: "12px",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  padding: "14px 28px",
  textDecoration: "none",
  display: "inline-block",
};

const accentBtnStyle: React.CSSProperties = {
  backgroundColor: "#A67C52",
  color: "#FFFFFF",
  fontSize: "12px",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  padding: "14px 28px",
  textDecoration: "none",
  display: "inline-block",
};

export function WelcomeEmail({
  firstName,
  verifyUrl,
}: {
  firstName: string;
  verifyUrl?: string;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return (
    <SohfanEmailLayout preview="Welcome to SOHFAN — Curated Home & Lifestyle">
      <Text style={eyebrowStyle}>WELCOME TO SOHFAN</Text>
      <Heading style={headingStyle}>
        A Warm Welcome, {firstName || "Friend"}
      </Heading>
      <Text style={paragraphStyle}>
        Thank you for joining SOHFAN. We curate calm, enduring home and
        lifestyle pieces crafted to bring comfort, warmth, and quiet elegance
        to everyday living.
      </Text>
      {verifyUrl ? (
        <>
          <Text style={paragraphStyle}>
            Please confirm your email address to activate full account features
            including saved favourites, order tracking, and product reviews.
          </Text>
          <Section style={{ margin: "24px 0" }}>
            <Button href={verifyUrl} style={primaryBtnStyle}>
              Verify Email Address
            </Button>
          </Section>
        </>
      ) : (
        <Section style={{ margin: "24px 0" }}>
          <Button href={`${appUrl}/shop`} style={primaryBtnStyle}>
            Explore Collection
          </Button>
        </Section>
      )}
    </SohfanEmailLayout>
  );
}

export function VerifyEmailTemplate({
  firstName,
  verifyUrl,
}: {
  firstName: string;
  verifyUrl: string;
}) {
  return (
    <SohfanEmailLayout preview="Verify your SOHFAN email address">
      <Text style={eyebrowStyle}>EMAIL VERIFICATION</Text>
      <Heading style={headingStyle}>Confirm Your Email Address</Heading>
      <Text style={paragraphStyle}>
        Hello {firstName || "there"}, please verify your email address for your
        SOHFAN account by selecting the button below.
      </Text>
      <Section style={{ margin: "24px 0" }}>
        <Button href={verifyUrl} style={primaryBtnStyle}>
          Verify My Email
        </Button>
      </Section>
      <Text style={{ ...paragraphStyle, fontSize: "13px", color: "#82786D" }}>
        If you did not create a SOHFAN account, you may safely ignore this
        message.
      </Text>
    </SohfanEmailLayout>
  );
}

export function ResetPasswordEmail({
  firstName,
  resetUrl,
}: {
  firstName: string;
  resetUrl: string;
}) {
  return (
    <SohfanEmailLayout preview="Reset your SOHFAN password">
      <Text style={eyebrowStyle}>ACCOUNT SECURITY</Text>
      <Heading style={headingStyle}>Reset Your Password</Heading>
      <Text style={paragraphStyle}>
        Hello {firstName || "there"}, we received a request to reset your
        SOHFAN password. Use the secure link below to choose a new password.
      </Text>
      <Section style={{ margin: "24px 0" }}>
        <Button href={resetUrl} style={primaryBtnStyle}>
          Set New Password
        </Button>
      </Section>
      <Text style={{ ...paragraphStyle, fontSize: "13px", color: "#82786D" }}>
        This link expires shortly. If you did not request a password reset, no
        changes have been made to your account.
      </Text>
    </SohfanEmailLayout>
  );
}

export function NewProductEmail({
  productName,
  shortDescription,
  imageUrl,
  price,
  salePrice,
  discountPercent,
  currency,
  productUrl,
  unsubscribeUrl,
}: {
  productName: string;
  shortDescription: string;
  imageUrl: string;
  price: number;
  salePrice: number;
  discountPercent: number;
  currency: string;
  productUrl: string;
  unsubscribeUrl: string;
}) {
  return (
    <SohfanEmailLayout
      preview={`New Arrival at SOHFAN: ${productName}`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={eyebrowStyle}>NEW AT SOHFAN</Text>
      <Heading style={headingStyle}>{productName}</Heading>
      {imageUrl && (
        <Section style={{ marginBottom: "20px" }}>
          <Img
            src={imageUrl}
            alt={productName}
            width={536}
            style={{
              width: "100%",
              maxHeight: "340px",
              objectFit: "cover",
              border: "1px solid #D8CCBD",
            }}
          />
        </Section>
      )}
      <Text style={paragraphStyle}>{shortDescription}</Text>
      <Text style={{ fontSize: "17px", color: "#1D211F", fontWeight: 600 }}>
        {discountPercent > 0 ? (
          <>
            <span style={{ color: "#A67C52" }}>
              {formatCurrency(salePrice, currency)}
            </span>{" "}
            <span
              style={{
                textDecoration: "line-through",
                color: "#82786D",
                fontWeight: 400,
                fontSize: "14px",
              }}
            >
              {formatCurrency(price, currency)}
            </span>{" "}
            <span style={{ fontSize: "12px", color: "#795A3B" }}>
              ({discountPercent}% OFF)
            </span>
          </>
        ) : (
          formatCurrency(price, currency)
        )}
      </Text>
      <Section style={{ margin: "24px 0 8px 0" }}>
        <Button href={productUrl} style={accentBtnStyle}>
          View Product
        </Button>
      </Section>
    </SohfanEmailLayout>
  );
}

export function OrderConfirmationEmail({
  customerName,
  orderNumber,
  trackingNumber,
  items,
  subtotal,
  discountTotal,
  deliveryFee,
  total,
  currency,
  estimatedWindow,
  trackingUrl,
}: {
  customerName: string;
  orderNumber: string;
  trackingNumber: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  estimatedWindow: string;
  trackingUrl: string;
}) {
  return (
    <SohfanEmailLayout
      preview={`Order ${orderNumber} Confirmed — Tracking #${trackingNumber}`}
    >
      <Text style={eyebrowStyle}>ORDER CONFIRMED</Text>
      <Heading style={headingStyle}>Thank You, {customerName}</Heading>
      <Text style={paragraphStyle}>
        We have received your Cash on Delivery order and our studio team is
        preparing your pieces with care.
      </Text>

      <Section
        style={{
          backgroundColor: "#F4EEE5",
          border: "1px solid #D8CCBD",
          padding: "16px 20px",
          marginBottom: "20px",
        }}
      >
        <Text style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#514B43" }}>
          <strong>Order Number:</strong> {orderNumber}
        </Text>
        <Text style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#514B43" }}>
          <strong>12-Digit Tracking Number:</strong>{" "}
          <span style={{ color: "#171917", fontWeight: 600 }}>
            {trackingNumber}
          </span>
        </Text>
        <Text style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#514B43" }}>
          <strong>Payment Method:</strong> Cash on Delivery
        </Text>
        <Text style={{ margin: 0, fontSize: "13px", color: "#514B43" }}>
          <strong>Estimated Delivery:</strong> {estimatedWindow}
        </Text>
      </Section>

      {items.map((item) => (
        <Row
          key={item.productId}
          style={{
            borderBottom: "1px solid #D8CCBD",
            padding: "10px 0",
          }}
        >
          <Column style={{ width: "70%" }}>
            <Text style={{ margin: 0, fontSize: "14px", color: "#1D211F" }}>
              {item.productName} &times; {item.quantity}
            </Text>
          </Column>
          <Column style={{ width: "30%", textAlign: "right" }}>
            <Text style={{ margin: 0, fontSize: "14px", color: "#1D211F" }}>
              {formatCurrency(item.lineTotal, currency)}
            </Text>
          </Column>
        </Row>
      ))}

      <Section style={{ marginTop: "16px" }}>
        <Text style={{ margin: "4px 0", fontSize: "13px", color: "#514B43" }}>
          Items Subtotal: {formatCurrency(subtotal, currency)}
        </Text>
        {discountTotal > 0 && (
          <Text style={{ margin: "4px 0", fontSize: "13px", color: "#795A3B" }}>
            Discount Saved: -{formatCurrency(discountTotal, currency)}
          </Text>
        )}
        <Text style={{ margin: "4px 0", fontSize: "13px", color: "#514B43" }}>
          Delivery Fee:{" "}
          {deliveryFee === 0 ? "Complimentary" : formatCurrency(deliveryFee, currency)}
        </Text>
        <Hr style={{ borderColor: "#D8CCBD", margin: "10px 0" }} />
        <Text style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#171917" }}>
          Cash Due on Delivery: {formatCurrency(total, currency)}
        </Text>
      </Section>

      <Section style={{ margin: "24px 0 8px 0" }}>
        <Button href={trackingUrl} style={primaryBtnStyle}>
          Track Your Order
        </Button>
      </Section>
    </SohfanEmailLayout>
  );
}

export function OrderStatusUpdateEmail({
  customerName,
  orderNumber,
  trackingNumber,
  statusTitle,
  message,
  trackingUrl,
}: {
  customerName: string;
  orderNumber: string;
  trackingNumber: string;
  statusTitle: string;
  message: string;
  trackingUrl: string;
}) {
  return (
    <SohfanEmailLayout preview={`${statusTitle} — SOHFAN Order ${orderNumber}`}>
      <Text style={eyebrowStyle}>ORDER UPDATE</Text>
      <Heading style={headingStyle}>{statusTitle}</Heading>
      <Text style={paragraphStyle}>Hello {customerName},</Text>
      <Text style={paragraphStyle}>{message}</Text>
      <Section
        style={{
          backgroundColor: "#F4EEE5",
          border: "1px solid #D8CCBD",
          padding: "14px 18px",
          marginBottom: "20px",
        }}
      >
        <Text style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#514B43" }}>
          <strong>Order Number:</strong> {orderNumber}
        </Text>
        <Text style={{ margin: 0, fontSize: "13px", color: "#514B43" }}>
          <strong>Tracking Number:</strong> {trackingNumber}
        </Text>
      </Section>
      <Section style={{ margin: "20px 0" }}>
        <Button href={trackingUrl} style={primaryBtnStyle}>
          View Live Order Status
        </Button>
      </Section>
    </SohfanEmailLayout>
  );
}

export function AdminInvitationEmail({
  firstName,
  role,
  inviteUrl,
}: {
  firstName: string;
  role: string;
  inviteUrl: string;
}) {
  return (
    <SohfanEmailLayout preview="You have been invited to join SOHFAN Studio">
      <Text style={eyebrowStyle}>STUDIO INVITATION</Text>
      <Heading style={headingStyle}>Welcome to SOHFAN Admin</Heading>
      <Text style={paragraphStyle}>
        Hello {firstName}, you have been invited to join SOHFAN with the role{" "}
        <strong>{role}</strong>. Use the secure link below to create your
        password and activate access.
      </Text>
      <Section style={{ margin: "24px 0" }}>
        <Button href={inviteUrl} style={primaryBtnStyle}>
          Accept Invitation &amp; Set Password
        </Button>
      </Section>
      <Text style={{ ...paragraphStyle, fontSize: "13px", color: "#82786D" }}>
        For your security, this invitation expires in 48 hours and no password
        was created in advance.
      </Text>
    </SohfanEmailLayout>
  );
}

export function ContactInquiryEmail({
  senderName,
  senderEmail,
  inquiryType,
  message,
}: {
  senderName: string;
  senderEmail: string;
  inquiryType: string;
  message: string;
}) {
  return (
    <SohfanEmailLayout preview={`New Contact Inquiry (${inquiryType}) from ${senderName}`}>
      <Text style={eyebrowStyle}>STUDIO CONCIERGE INQUIRY</Text>
      <Heading style={headingStyle}>{inquiryType}</Heading>
      <Section
        style={{
          backgroundColor: "#F4EEE5",
          border: "1px solid #D8CCBD",
          padding: "16px 20px",
          marginBottom: "20px",
        }}
      >
        <Text style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#514B43" }}>
          <strong>From:</strong> {senderName}
        </Text>
        <Text style={{ margin: 0, fontSize: "13px", color: "#514B43" }}>
          <strong>Email:</strong> {senderEmail}
        </Text>
      </Section>
      <Text style={paragraphStyle}>{message}</Text>
    </SohfanEmailLayout>
  );
}
