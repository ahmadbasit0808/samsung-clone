// Support Hub UI config & Samsung Account legal consent copy (product configurators & FAQs live in Supabase DB)

export const SUPPORT_POPULAR_SEARCHES = [
  "Update the firmware on a Samsung TV",
  "How to find the Serial Number of my product?",
  "How do I upgrade the Software of my Mobile phone?",
  "Check PTA & Samsung Official Warranty in Pakistan",
  "Data Transfer Guide with Smart Switch",
];

export const SUPPORT_CATEGORIES = [
  {
    id: "mobile",
    title: "Mobile Devices",
    subtitle: "Galaxy Smartphones, Tablets & Wearables",
    icon: "/assets/support/cat-mobile.avif",
    browseHref: "/pk/smartphones/all-smartphones/",
    sampleModels: ["SM-S948B", "SM-S942B", "SM-S741B", "SM-A085F", "SM-R861"],
    quickHelp: [
      {
        q: "How do I upgrade the Software of my Mobile phone?",
        a: "Open Settings > Software update > Download and install. Connect to Wi-Fi and keep at least 50% battery before updating.",
      },
      {
        q: "How do I use Maintenance mode before repair?",
        a: "Go to Settings > Device care > Maintenance mode > Turn on. Your photos, messages, and accounts stay locked while technicians test hardware.",
      },
      {
        q: "How can I extend Galaxy Battery health?",
        a: "Enable Battery Protection in Settings > Battery to limit maximum charge or switch to Adaptive mode overnight.",
      },
    ],
  },
  {
    id: "tv",
    title: "TV & AV",
    subtitle: "Neo QLED, QLED, OLED & Crystal UHD TVs",
    icon: "/assets/support/cat-tv.webp",
    browseHref: "/pk/tvs/all-tvs/",
    sampleModels: ["QA98QN90F", "QA65Q60D", "UA55DU8000"],
    quickHelp: [
      {
        q: "Update the firmware on a Samsung TV",
        a: "On your Samsung Smart TV, open Settings > Support > Software Update > Update Now (or enable Auto Update).",
      },
      {
        q: "How to cast screen using Smart View?",
        a: "Connect both your Galaxy phone and Samsung Smart TV to the same Wi-Fi network, swipe down Quick Settings, and tap Smart View.",
      },
    ],
  },
  {
    id: "monitors",
    title: "Monitors & IT",
    subtitle: "Odyssey Gaming & ViewFinity Monitors",
    icon: "/assets/support/cat-monitors.avif",
    browseHref: "/pk/monitors/all-monitors/",
    sampleModels: ["LS49CG950", "LS32BG850", "LS27D700"],
    quickHelp: [
      {
        q: "How to find the Serial Number of my product?",
        a: "Check the white sticker on the back panel of your monitor or under Settings > Support > Contact Samsung on Smart Monitors.",
      },
      {
        q: "Optimize DisplayPort / HDMI 144Hz+ refresh rate",
        a: "Use the bundled DisplayPort 1.4 or HDMI 2.1 cable and enable Game Mode / Adaptive-Sync in the monitor OSD menu.",
      },
    ],
  },
  {
    id: "apps",
    title: "Apps & Services",
    subtitle: "Samsung Account, SmartThings, Find & Care+",
    icon: "/assets/support/cat-apps.webp",
    browseHref: "/pk/signin",
    sampleModels: ["SmartThings", "Samsung Account", "Smart Switch"],
    quickHelp: [
      {
        q: "Keep your Samsung Account secure",
        a: "Enable Two-Step Verification in Samsung Account > Security & Privacy so an OTP or prompt protects every sign-in.",
      },
      {
        q: "Back up & Restore data before service",
        a: "Use Samsung Cloud (Settings > Accounts and backup > Back up data) or Smart Switch to save photos, contacts, and chats.",
      },
    ],
  },
];

export const SUPPORT_TOPICS = [
  {
    id: "warranty",
    title: "Warranty",
    badge: "Coverage",
    desc: "How long is your warranty and what does it cover?",
    details:
      "Samsung Pakistan official devices include a 12-month manufacturer hardware warranty against manufacturing defects. Retain your original invoice and PTA IMEI box sticker for claims at authorized service centers.",
  },
  {
    id: "data-transfer",
    title: "Data Transfer Guide",
    badge: "Setup",
    desc: "Move your contacts, music, photos, messages, and settings to your new Galaxy device.",
    details:
      "Download Samsung Smart Switch on both devices. Transfer via USB-C cable or wireless Wi-Fi Direct without losing WhatsApp history, photos, or contacts.",
  },
  {
    id: "remote-support",
    title: "Get Remote Support",
    badge: "Live Help",
    desc: "Enable a Samsung expert to remotely connect to your device to troubleshoot and optimize performance.",
    details:
      "Call 0800 72678, open the Smart Tutor app on your Galaxy phone or Samsung Smart TV, and share your 6-digit connection PIN with a certified advisor.",
  },
  {
    id: "smart-service",
    title: "Smart Service",
    badge: "In-Store",
    desc: "Experience software updates, quick diagnostics, and data transfer at Samsung Experience Stores.",
    details:
      "Visit authorized Samsung Service Centers across Karachi, Lahore, Islamabad, Rawalpindi, Multan, and Faisalabad for genuine parts and same-day diagnostics.",
  },
  {
    id: "galaxy-battery",
    title: "Galaxy Battery",
    badge: "Care Tip",
    desc: "Check out how you can take better care of your battery through proper use and charging.",
    details:
      "Use original Samsung USB-C PD super fast chargers, avoid extreme heat above 35°C while charging, and enable Battery Protection in Device Care.",
  },
  {
    id: "oow-charges",
    title: "Out Of Warranty Repair Charges",
    badge: "Transparent Pricing",
    desc: "Reference standard display and component replacement pricing for flagship Galaxy smartphones.",
    details:
      "Out-of-warranty component estimates include genuine Samsung Octa Display assembly + labor inspection. Call 0800 72678 for model-specific quotes.",
  },
  {
    id: "track-services",
    title: "Track Your Services",
    badge: "Repair Status",
    desc: "Get live updates on your Samsung product's authorized repair ticket status.",
    details:
      "Have your 10-digit Service Request / Job Sheet number ready or contact our helpline 0800 72678 to check technician progress.",
  },
  {
    id: "account-security",
    title: "Keep your Samsung Account secure",
    badge: "Security",
    desc: "Set up two-step verification to protect your account and synced devices.",
    details:
      "Sign in to your Samsung Account, activate Two-Step Verification, and review trusted devices under Security & Privacy.",
  },
];

export const SUPPORT_EXPLORE_GUIDES = [
  {
    id: "maintenance-mode",
    title: "Maintenance mode",
    desc: "How to use Galaxy Maintenance mode to secure your private data while a repair is in progress.",
    steps:
      "Settings > Device care > Maintenance mode > Restart. Technicians can run full diagnostics without accessing personal files.",
  },
  {
    id: "backup-restore",
    title: "Back up & Restore data",
    desc: "Find out the easiest ways to back up and restore data on your Galaxy smartphone or tablet.",
    steps:
      "Connect to Wi-Fi, open Settings > Accounts and backup > Samsung Cloud or Smart Switch external USB storage backup.",
  },
  {
    id: "smart-view",
    title: "Smart View & Multi-Control",
    desc: "Seamlessly share screens and control Galaxy Tab, TV, and Monitor together.",
    steps:
      "Swipe down Quick Panel > Smart View and pick your Samsung TV or Monitor on the same Wi-Fi network.",
  },
];

export const SUPPORT_CONTACT_CHANNELS = [
  {
    id: "online",
    title: "Online Support",
    desc: "Reach us via Email support, Service Request form, or Samsung Account assistance.",
    primaryAction: "Open Email Support Form",
    badge: "24/7 Portal",
    info: "support.pk@samsung.com · Typical response within 24 business hours.",
  },
  {
    id: "call",
    title: "Call Helpline",
    desc: "Speak directly with our dedicated Samsung Pakistan customer care specialists.",
    primaryAction: "Toll Free: 0800 72678 (0800 SAMSUNG)",
    badge: "Mon–Sat · 9 AM – 6 PM",
    info: "Dial 0800 72678 (0800-72678) free from landlines and mobile networks across Pakistan.",
  },
  {
    id: "face-to-face",
    title: "Face to face Support",
    desc: "Whether your product is in warranty or out of warranty, visit an authorized Samsung Service Center.",
    primaryAction: "View Pakistan Service Centers",
    badge: "Karachi · Lahore · Islamabad",
    info: "Authorized Hubs: Clifton & Shahrah-e-Faisal (KHI), Gulberg III & DHA (LHE), Blue Area & G-11 (ISB), Saddar (RWP).",
  },
];

export const AUTH_SIGNUP_TERMS = [
  {
    id: "privacyNotice",
    required: true,
    title: "Privacy Notice (Required)",
    desc: "How Samsung Electronics collects, stores, and secures your account credentials, order history, and registered devices.",
  },
  {
    id: "termsConditions",
    required: true,
    title: "Terms and Conditions (Required)",
    desc: "Governs access to Samsung.com/pk, Samsung Cloud, Find, and member checkout services.",
  },
  {
    id: "customisationService",
    required: false,
    title: "Customisation Service (Optional)",
    desc: "Personalized Galaxy recommendations and tips based on your registered devices and usage.",
  },
  {
    id: "marketingOffers",
    required: false,
    title: "Get news and special offers (Optional)",
    desc: "Receive launch alerts, student store vouchers, and Trade-In promotions via email.",
  },
];
