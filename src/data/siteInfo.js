import { mediumProfile } from "../utils/medium.js";

export const siteDescription = "Floraseek is an independent plant discovery website for home gardeners. It helps you choose plants for your climate, space and daily routine, then learn how to care for them.";
export const contactEmail = "lincoln.zhang11@gmail.com";
export const officialProfiles = {
  YouTube: "https://www.youtube.com/@Floraseekplants",
  Medium: mediumProfile,
};

export const toolInfo = {
  "/finder": {
    title: "How the advanced Plant Finder works",
    description: "Search common or scientific names, then combine indoor or outdoor placement, light, watering, mature size and pet-safety filters. Open a profile to check its growing guide and the sources behind its traits.",
    links: [["/plants", "Browse plant profiles"], ["/flowers", "Browse flower profiles"], ["/pet-safe-houseplants", "Pet-safe houseplants"], ["/low-light-houseplants", "Low-light houseplants"]],
  },
  "/find-my-plant": {
    title: "How Floraseek recommends plants",
    description: "The quiz matches your growing spot, climate, preferences and care level to catalogue traits. It explains up to three suggestions. Check light, mature size and animal-safety information in each profile before buying; a quiz match is a starting point.",
    links: [["/best-indoor-plants", "Best indoor plants for your space"], ["/pet-safe-houseplants", "Pet-safe houseplants"], ["/finder", "Open Plant Finder"]],
  },
  "/compare": {
    title: "How to compare your shortlist",
    description: "Choose Compare on two or more plant cards or profiles, then return here to compare light, watering, mature size and other growing traits. Highlighted rows reveal differences. Your shortlist stays in this browser; the guides below also include comparison tables you can read without making a selection.",
    links: [["/best-indoor-plants", "Best indoor plants for your space"], ["/low-light-houseplants", "Low-light houseplants"], ["/pet-safe-houseplants", "Pet-safe houseplants"]],
  },
  "/floraview": {
    title: "Plan a plant arrangement with FloraView",
    description: "Choose a sample room or a photo from your device, add supported plant cutouts, then move, resize and rotate them. Download the arrangement as a PNG. Photos and arrangements stay in the page session. The preview illustrates appearance; it does not measure your room or assess growing conditions.",
    links: [["/best-indoor-plants", "Best indoor plants for your space"], ["/finder", "Open Plant Finder"], ["/compare", "Compare your plants"]],
  },
};

export const analyticsNotice = "Floraseek uses Vercel Web Analytics for aggregate visits and recognised AI referrals. Referral events contain only a platform label and attribution method. Search terms, quiz answers, room photos and full referral URLs are not included. Analytics is disabled when Do Not Track or Global Privacy Control is enabled, or when a referring URL cannot be safely minimised.";
