import type { ProductCategory } from "@/types";

export const SOHFAN_MEDIA = {
  mainLogo:
    "https://res.cloudinary.com/dawp1fcci/image/upload/v1796149100/FeviconWebIcon_ygsil9.png",
  navLogo:
    "https://res.cloudinary.com/dawp1fcci/image/upload/v1796149100/FeviconWebIcon_ygsil9.png",
  latitudeLogo:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677649/LatitudeLogo_ccoquk.png",
  favicon:
    "https://res.cloudinary.com/dawp1fcci/image/upload/v1796149100/FeviconWebIcon_ygsil9.png",
  homeHero:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677646/HomePageImages_u7zdph.png",
  homeFeatured:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677639/HomePageImages_2_dlozua.png",
  homeDifference:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677642/HomePageImages3_uxqhjg.png",
  homeEditorial4:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677644/HomePage4_u8frp4.png",
  homeTestimonial:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677643/HomePageimages5_y2dlra.png",
  aboutHero:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677637/AboutPageHeroSection_qxnrql.png",
  aboutStory:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677639/AboutPageOurStory_osp4zv.png",
  aboutMission:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677637/AboutPageOurMission_vluvq5.png",
  contactHero:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677638/ContactPageHeroSection_glostc.png",
  contactEditorial:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677645/ContcatPage_n2e8ei.png",
  shopHero:
    "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677645/ShopPageHeroSection_mcg8ut.png",
  categoryImages: {
    Cushions:
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677639/HomePageImages_2_dlozua.png",
    Bedding:
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677635/CategoryBedding_ou9ima.png",
    Throws:
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677643/CategoryThrows_z86pyi.png",
    Decor:
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677636/CategoryDecor_uqs0bm.png",
    Tableware:
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677638/CategoryTableWare_adzmxf.png",
    "Bath & Spa":
      "https://res.cloudinary.com/sfjl53dg/image/upload/v1789677644/HomePage4_u8frp4.png",
  } satisfies Record<ProductCategory, string>,
} as const;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Cushions",
  "Bedding",
  "Throws",
  "Decor",
  "Tableware",
  "Bath & Spa",
];
