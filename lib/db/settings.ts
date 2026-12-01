import { collections } from "./collections";
import { isMongoConfigured } from "./client";
import type { SiteSettingsDoc } from "@/types";

export const DEFAULT_SITE_SETTINGS: SiteSettingsDoc = {
  _id: "global",
  currency: "USD",
  freeShippingThreshold: 1000,
  deliveryFee: 25,
  estimatedDeliveryDaysMin: 3,
  estimatedDeliveryDaysMax: 5,
  policies: {
    privacy: `At SOHFAN, your home is a private sanctuary, and we treat your personal information with that exact same respect. Whether you are browsing our collection of linen cushions, wool throws, ceramic vessels, or everyday tableware, we believe your digital experience should feel calm, transparent, and trustworthy. We only ask for and keep the details genuinely needed to bring thoughtfully crafted pieces from our studio in Chesterfield 63017 MO US safely to your doorstep and to offer attentive personal care along the way.

When you create a SOHFAN account, save favourite items, subscribe to seasonal journal notes, or complete a Cash on Delivery checkout, you share practical contact details with us. These details typically include your full name, email address, telephone number, and street delivery address. Keeping this information accurate allows our studio concierge to confirm stock availability, coordinate smooth local dispatch, send your unique twelve digit tracking number, and assist quickly whenever you reach out with a question about your home order.

Because all purchases on SOHFAN settle through Cash on Delivery, we never collect, process, or hold credit card numbers, debit card details, or banking passwords on our website servers. Financial settlement takes place directly in person when your parcel arrives at your residence. This straightforward practice keeps your financial identity completely insulated online while giving you the reassurance of receiving your parcel first before settling your invoice in full at the doorstep.

To maintain reliable site performance, protect customer accounts against unauthorized access, and understand which collections resonate most warmly with our community, SOHFAN records essential interaction insights such as recently viewed pieces, shopping bag additions, and confirmed order milestones. We also use secure session cookies strictly necessary to keep your account signed in and preserve items inside your shopping bag across visits. Internal storefront analytics events are used solely for reliability and catalog curation, and they are automatically and permanently purged after one hundred eighty days.

We firmly believe communication should always remain on your own terms. We never sell, rent, or trade customer lists, email addresses, or household shipping details to outside advertisers, marketing networks, or data brokers. Only trusted courier partners receive the exact name, street address, and phone number required to hand deliver your parcel safely. If you choose to join our newsletter for new collection announcements or enable push notifications for order progress, you may adjust preferences anytime inside your SOHFAN Account dashboard or via the unsubscribe link inside every studio email.

Every profile record stored within our digital infrastructure is protected using modern encryption, strict role restricted administrative permissions, and routine security monitoring. Access to order logs is granted exclusively to authorized SOHFAN fulfillment and customer support specialists who need that context to resolve delivery inquiries or process returns. We never retain unnecessary background records beyond what active fulfillment and statutory bookkeeping honestly require.

Should you ever wish to review, update, export, or request permanent removal of your stored personal profile, our customer care team is always glad to assist personally without automated runarounds. You may write to our concierge team directly at support@sohfan.com or call +1 (314) 904-9538 Monday through Saturday during studio hours. Our team in Chesterfield 63017 MO US reviews every request carefully and responds within one business day so your confidence and peace of mind stay protected.`,

    terms: `Welcome to SOHFAN. By visiting our online storefront, exploring our curated home collections, creating an account, or placing an order for delivery, you agree to be guided by these straightforward Terms and Conditions. We have written these guidelines in warm, plain everyday language so that every guest understands what to expect when bringing SOHFAN textiles, sculptural ceramics, bedding, and lifestyle pieces into their living space.

Every piece featured across our studio catalog is photographed in soft natural light and described as faithfully as possible. Because many SOHFAN essentials are crafted in small batches using tactile organic linen, combed cotton, carved timber, and kiln glazed stoneware, gentle variations in weave texture, surface speckle, dimensions, and warm neutral tone may naturally occur. Rather than imperfections, these subtle nuances reflect authentic artisanal material character and ensure that each cushion, throw, or vessel feels wonderfully distinct in your home.

All product prices, seasonal discounts, promotional offers, complimentary shipping eligibility, and standard delivery charges displayed in your shopping bag are verified automatically by our storefront system at checkout. While we work carefully to keep real time inventory counts and catalog pricing accurate across every collection, occasional stock discrepancies or typographical errors can rarely arise. Should any issue affect an item you ordered, our studio concierge will notify you promptly prior to dispatch, and SOHFAN reserves the right to cancel or adjust unfulfilled orders if inventory runs out or unusual security activity appears.

To support dependable Cash on Delivery fulfillment, you agree to provide complete, truthful contact details including an active telephone number and clear residential or office street directions. Submitting an order represents a genuine intention to receive the parcel within the communicated delivery timeframe and settle the confirmed invoice total directly with the courier upon arrival. Repeated refusal of scheduled deliveries or unreachable contact details without prior notice to our team may result in temporary restrictions on future checkout access.

All editorial photography, written product stories, logo marks, visual layouts, brand styling notes, and curated descriptions published across the SOHFAN storefront remain the exclusive creative and intellectual property of our studio. You are warmly welcome to save bookmarks or share direct links with family, interior stylists, and friends for personal decorating inspiration, though commercial reproduction, automated scraping, or unauthorized redistribution of our photography and written content without prior written permission is strictly prohibited.

Guests who sign up for a personal SOHFAN account are responsible for keeping login credentials confidential and notifying us right away if unauthorized access is ever suspected. Our studio strives to maintain continuous storefront availability, smooth checkout processing, and clear order tracking, though brief scheduled maintenance windows or unexpected carrier delays outside our studio control may occasionally occur without liability beyond direct order fulfillment.

We review and refine our storefront guidelines periodically as SOHFAN introduces new seasonal collections and improved delivery services, and continued browsing or ordering signifies acceptance of the current published terms. Should any question, concern, or misunderstanding ever arise regarding your order, invoice, or experience, we invite you to connect with real people on our care team first. Write to support@sohfan.com or call +1 (314) 904-9538, and our team in Chesterfield 63017 MO US will work thoughtfully toward a fair, gracious resolution.`,

    shipping: `Every SOHFAN order begins with quiet, attentive preparation inside our studio in Chesterfield 63017 MO US. Before any parcel leaves our shelves, our fulfillment team personally inspects each woven throw blanket, embroidered cushion cover, handcrafted ceramic vase, or stoneware dinner set to verify clean stitching, smooth glazes, and flawless condition. Items are then wrapped carefully in cushioned, dust protective layers and durable outer cartons engineered to protect delicate textures and sculptural home goods throughout transit.

In stock pieces are typically prepared, packed, and transferred to our regional courier partners within twenty four to forty eight business hours after your checkout confirmation is recorded. Orders placed late Friday evening, over the weekend, or during recognized public holidays enter active studio preparation on the very next working business day. During busy seasonal collection launches or curated holiday sales, packing may occasionally take one extra business day, and our order status tracker reflects every step accurately.

Once handed off from our studio, standard estimated delivery arrives within three to five business days across primary cities and towns nationwide. Addresses located in remote regions, rural postal routes, or areas experiencing severe seasonal weather may occasionally require an additional one or two business days in transit. We collaborate closely with dependable carrier teams trained to handle home textiles and fragile ceramics thoughtfully so every box reaches your doorstep looking crisp and unblemished.

Our shipping fees are intentionally simple, honest, and easy to verify before you complete your order. Purchases whose merchandise subtotal meets or exceeds our store complimentary shipping threshold qualify automatically for free standard delivery without entering special coupon codes. Orders below that qualifying amount include one transparent flat delivery fee shown prominently inside your shopping bag and checkout summary prior to submitting your order, ensuring complete clarity with zero unexpected courier surcharges at arrival.

Immediately following checkout confirmation, your order is assigned a unique twelve digit tracking reference connected directly to your SOHFAN Account and email confirmation. You can check live dispatch milestones from studio confirmation through careful packing, carrier pickup, and final doorstep arrival anytime by visiting the Track Order tool or your Order History dashboard. Because SOHFAN orders operate strictly through Cash on Delivery, our courier representative normally calls or messages ahead of delivery to confirm someone is home.

When ordering multiple pieces together, our studio makes every practical effort to ship your entire collection in one cohesive carton so nothing arrives piecemeal unless fragility dictates separate protective crating. Even if your order travels in two boxes for extra ceramic cushioning, both parcels move under one unified tracking reference at zero extra shipping fee to you.

Please double check your apartment number, building entry notes, and telephone number before finalizing checkout so our delivery driver can locate your home easily. If multiple delivery attempts go unanswered, the parcel returns safely to local courier hold briefly before coming back to our studio. Should a box ever arrive visibly crushed or damaged, kindly email clear photographs alongside your twelve digit tracking reference to support@sohfan.com or call +1 (314) 904-9538 within forty eight hours so our concierge team can promptly ship a fresh replacement.`,

    returns: `Bringing new textiles, cushions, bedding, or sculptural home objects into your space should always feel calm, reassuring, and unhurried. Because natural daylight, wall undertones, and room proportions can read slightly differently at home than on a digital display, SOHFAN happily provides a generous fourteen day return and exchange window starting on the calendar date your parcel is delivered. If a piece does not harmonize quite the way you envisioned beside your sofa, bedside table, or dining setting, our studio concierge is ready to guide an easy return or thoughtful exchange.

To remain eligible for a smooth return or exchange, returned merchandise must be completely unused, unwashed, unstained, and free from household scents, smoke, or pet hair. Pieces should be placed carefully back inside their original protective dust bags, boxes, and cushioning with all SOHFAN fabric hangtags, care leaflets, and accessories included intact. For hygiene and studio craftsmanship standards, laundered linen bedding, tailored or altered textiles, custom studio commissions, and items clearly noted as final seasonal clearance cannot be accepted for standard change of mind returns once opened or washed.

Even with dedicated studio packing and protective wrapping, unexpected carrier handling bumps can occasionally affect fragile glazed pottery or glassware in transit. If your order arrives chipped, cracked, mismatched, or missing an expected piece, please notify our concierge within forty eight hours of doorstep receipt. Sending crisp photographs of the shipping carton label and affected product to support@sohfan.com lets our team inspect the issue quickly and dispatch a complimentary replacement or priority resolution with zero extra shipping cost.

Requesting a return or exchange involves no frustrating automated portals or complicated ticket numbers. Simply email support@sohfan.com or telephone +1 (314) 904-9538 Monday through Saturday with your order number, your twelve digit tracking number, and a brief note stating whether you prefer exchanging for an alternate shade or size or completing a standard return refund. Our studio team in Chesterfield 63017 MO US responds within one business day to approve eligibility and share clear pickup instructions.

Upon receiving your returned item back in Chesterfield, our quality care specialists inspect the parcel carefully within two to three business days. Approved exchanges ship right away with an updated tracking reference sent directly to your inbox. For approved returns from Cash on Delivery purchases, since physical cash cannot be returned electronically to an invoice slip, our finance team settles your full eligible product reimbursement promptly through direct bank transfer or convenient studio store credit based on your preference.

Please pack fragile ceramics, stoneware bowls, and framed objects securely inside their original cushioned sleeves when handing them back to the courier so they return intact for inspection. Keeping a quick copy of your courier handoff receipt until final confirmation arrives helps our support specialists resolve any transit questions effortlessly on your behalf.

Original delivery fees on non defective change of mind returns are non refundable once courier transit has been completed, and any complimentary threshold adjustments are explained clearly upfront before pickup begins. Whenever you feel uncertain about weave weight, cushion sizing, or warm neutral color pairing prior to returning an item, feel warmly welcome to reach out to support@sohfan.com first for gentle styling advice.`,
  },
  updatedAt: new Date(),
};

export async function getSiteSettings(): Promise<SiteSettingsDoc> {
  if (!isMongoConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    const col = await collections.settings();
    const doc = await col.findOne({ _id: "global" });
    if (doc) return doc;

    await col.updateOne(
      { _id: "global" },
      { $setOnInsert: DEFAULT_SITE_SETTINGS },
      { upsert: true }
    );
    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function updateSiteSettings(
  patch: Partial<Omit<SiteSettingsDoc, "_id" | "updatedAt">>
): Promise<SiteSettingsDoc> {
  const col = await collections.settings();
  const updated = await col.findOneAndUpdate(
    { _id: "global" },
    {
      $set: {
        ...patch,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        _id: "global",
      },
    },
    { upsert: true, returnDocument: "after" }
  );
  return updated || DEFAULT_SITE_SETTINGS;
}
