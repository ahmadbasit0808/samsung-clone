// Category finder UI filter configurations (product items load live from Supabase public.products)

export const PRIORITY1_CATEGORIES = {
  tvs: {
    id: "tvs",
    routeBase: "/pk/tvs/all-tvs/",
    headline: "Explore TVs by Size",
    breadcrumbParent: { label: "TV & AV", href: "/pk/tvs/all-tvs/" },
    breadcrumbCurrent: "All TVs",
    compareDefaults: ["QA75QN900FUSMM", "QA65S90FAESMM", "QA65LS03FAUSMM"],
    primaryFilterLabel: "TV Series",
    primaryOptions: [
      "All",
      "Neo QLED 8K",
      "Neo QLED 4K",
      "OLED",
      "QLED",
      "Crystal UHD",
      "The Frame",
      "HD / Full HD",
    ],
    secondaryFilterLabel: "Screen Size",
    secondaryField: "sizeGroup",
    secondaryOptions: [
      { id: "32-43", label: '32" - 43" Compact' },
      { id: "55-65", label: '55" - 65" Living Room' },
      { id: "75-85", label: '75" - 85" Home Cinema' },
      { id: "98", label: '98" Supersize' },
    ],
    priceRanges: [
      { id: "under-300k", label: "Under Rs. 300,000", min: 0, max: 299999 },
      {
        id: "300k-800k",
        label: "Rs. 300,000 - Rs. 800,000",
        min: 300000,
        max: 800000,
      },
      {
        id: "above-800k",
        label: "Above Rs. 800,000",
        min: 800001,
        max: Infinity,
      },
    ],
    quickFilters: [
      {
        label: "All TVs",
        series: "All",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/2024_Visual_LNB_TVs_00_TV_HMC_MO_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Neo QLED 8K",
        series: "Neo QLED 8K",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-02.png?$ORIGIN_PNG$",
      },
      {
        label: "OLED",
        series: "OLED",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-03.png?$ORIGIN_PNG$",
      },
      {
        label: "Neo QLED",
        series: "Neo QLED 4K",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-04.png?$ORIGIN_PNG$",
      },
      {
        label: "QLED",
        series: "QLED",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-05.png?$ORIGIN_PNG$",
      },
      {
        label: "Crystal UHD",
        series: "Crystal UHD",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-06.png?$ORIGIN_PNG$",
      },
      {
        label: "The Frame",
        series: "The Frame",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-08.png?$ORIGIN_PNG$",
      },
      {
        label: "Compare TVs",
        action: "compare",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tvs/lnb/2025-tvs-pcd-f01-visual-lnb-12.png?$ORIGIN_PNG$",
      },
    ],
    ecoBar: [
      {
        title: "Neo QLED",
        desc: "Enjoy your show with Samsung Vision AI",
        href: "/pk/tvs/all-tvs/?series=Neo+QLED+4K",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_Neo-QLED.png?$ORIGIN_PNG$",
      },
      {
        title: "OLED",
        desc: "Enrich your experience with Samsung Vision AI",
        href: "/pk/tvs/all-tvs/?series=OLED",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_OLED.png?$ORIGIN_PNG$",
      },
      {
        title: "QLED",
        desc: "Enjoy your endless entertainment",
        href: "/pk/tvs/all-tvs/?series=QLED",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_QLED.png?$ORIGIN_PNG$",
      },
      {
        title: "The Frame",
        desc: "Your Art Gallery on TV",
        href: "/pk/tvs/all-tvs/?series=The+Frame",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_The-Frame.png?$ORIGIN_PNG$",
      },
    ],
    promoCard: {
      title: "Compare TV Sizes",
      desc: "Compare OLED, Neo QLED, and Crystal UHD screen sizes side by side",
      ctaHref: "/pk/tvs/all-tvs/?compare=1",
      img: "https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$",
    },
    items: [],
  },

  monitors: {
    id: "monitors",
    routeBase: "/pk/monitors/all-monitors/",
    headline: "Explore Monitors",
    breadcrumbParent: { label: "Monitors", href: "/pk/monitors/all-monitors/" },
    breadcrumbCurrent: "All Monitors",
    compareDefaults: ["LC34G55TWWPXEN", "LS32H704EAUXEN", "LS27FG502EUXEN"],
    primaryFilterLabel: "Series",
    primaryOptions: [
      "All",
      "Odyssey Gaming",
      "ViewFinity",
      "Essential Monitor",
    ],
    secondaryFilterLabel: "Display Feature",
    secondaryField: "featureTags",
    secondaryOptions: [
      { id: "gaming", label: "144Hz - 240Hz Gaming" },
      { id: "curved", label: "1000R Curved" },
      { id: "ultrawide", label: 'Ultrawide 34"' },
      { id: "qhd-4k", label: "4K UHD & QHD" },
      { id: "full-hd", label: "Full HD 1080p" },
    ],
    priceRanges: [
      { id: "under-50k", label: "Under Rs. 50,000", min: 0, max: 49999 },
      {
        id: "50k-100k",
        label: "Rs. 50,000 - Rs. 100,000",
        min: 50000,
        max: 100000,
      },
      {
        id: "above-100k",
        label: "Above Rs. 100,000",
        min: 100001,
        max: Infinity,
      },
    ],
    quickFilters: [
      {
        label: "All Monitors",
        series: "All",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/mx/Computing_MainCategory_1-2.png?$ORIGIN_PNG$",
      },
      {
        label: "Odyssey Gaming",
        series: "Odyssey Gaming",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/02_Odyssey_Gaming_MO.png?$ORIGIN_PNG$",
      },
      {
        label: "ViewFinity High Res",
        series: "ViewFinity",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/03_ViewFinity_High_Resolution_MO.png?$ORIGIN_PNG$",
      },
      {
        label: "Essential / 144Hz",
        series: "Essential Monitor",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/04_Smart_Monitor_MO.png?$ORIGIN_PNG$",
      },
      {
        label: "Ultrawide",
        tag: "ultrawide",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/05_Ultrawide_MO.png?$ORIGIN_PNG$",
      },
      {
        label: "Curved",
        tag: "curved",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux2/pcd-visual-lnb/06_Curved_MO.png?$ORIGIN_PNG$",
      },
    ],
    ecoBar: [
      {
        title: "All Smartphones",
        desc: "Explore flagship Galaxy S, Z & A lineup",
        href: "/pk/smartphones/all-smartphones/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/smartphones/PF_Main-Category_Galaxy-Smartphone_176x176.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Tab",
        desc: "Peak productivity unlocked with S Pen and AI",
        href: "/pk/tablets/all-tablets/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tablets/tab-s12/LNB_TS12_Galaxy-TabS_144x144.png?$ORIGIN_PNG$",
      },
      {
        title: "Explore TVs",
        desc: "OLED, Neo QLED & QLED Samsung Vision AI TVs",
        href: "/pk/tvs/all-tvs/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_Neo-QLED.png?$ORIGIN_PNG$",
      },
      {
        title: "Samsung Shop Offers",
        desc: "Bundle deals with free nationwide delivery",
        href: "/pk/offer/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux3/offer/Icon_New_and_Featured.png?$ORIGIN_PNG$",
      },
    ],
    promoCard: {
      title: "Compare Monitors",
      desc: "Pick the ideal refresh rate and resolution for gaming or studio work",
      ctaHref: "/pk/monitors/all-monitors/?compare=1",
      img: "https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$",
    },
    items: [],
  },

  watches: {
    id: "watches",
    routeBase: "/pk/watches/all-watches/",
    headline: "Explore Galaxy Watches",
    breadcrumbParent: { label: "Wearables", href: "/pk/watches/all-watches/" },
    breadcrumbCurrent: "All Galaxy Watches",
    compareDefaults: ["SM-L350NZSAMEA", "SM-L340NZKAMEA", "SM-L330NZSAMEA"],
    primaryFilterLabel: "Series",
    primaryOptions: ["All", "Galaxy Watch", "Galaxy Watch Classic"],
    secondaryFilterLabel: "Case Size & Type",
    secondaryField: "sizeGroup",
    secondaryOptions: [
      { id: "44mm", label: "44 mm Dial" },
      { id: "40mm", label: "40 mm Compact" },
      { id: "fitness", label: "Galaxy Fit Tracker" },
    ],
    priceRanges: [
      { id: "under-50k", label: "Under Rs. 50,000", min: 0, max: 49999 },
      {
        id: "50k-130k",
        label: "Rs. 50,000 - Rs. 130,000",
        min: 50000,
        max: 130000,
      },
      {
        id: "above-130k",
        label: "Above Rs. 130,000",
        min: 130001,
        max: Infinity,
      },
    ],
    quickFilters: [
      {
        label: "All Watches",
        series: "All",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/watch/lnb/Visual-LNB_All-Galaxy-Watches_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Watch",
        series: "Galaxy Watch",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/watch/lnb/Visual-LNB_Galaxy-Watch_144x144.webp?$ORIGIN_WEBP$",
      },
      {
        label: "Watch Classic / 8",
        series: "Galaxy Watch Classic",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/watch/lnb/LNB_Galaxy-Watch-Classic_144x144.webp?$ORIGIN_WEBP$",
      },
      {
        label: "Galaxy Fit3",
        sizeGroup: "fitness",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/watch/lnb/Visual-LNB_Galaxy-Watch-Ultra_144x144.webp?$ORIGIN_WEBP$",
      },
      {
        label: "Compare Watches",
        action: "compare",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/watch/lnb/Visual-LNB_Compare_144x144.webp?$ORIGIN_WEBP$",
      },
    ],
    ecoBar: [
      {
        title: "Galaxy Smartphone",
        desc: "A true AI companion with Galaxy AI",
        href: "/pk/smartphones/all-smartphones/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/smartphones/PF_Main-Category_Galaxy-Smartphone_176x176.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Tab",
        desc: "Peak productivity unlocked with S Pen and AI",
        href: "/pk/tablets/all-tablets/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tablets/tab-s12/LNB_TS12_Galaxy-TabS_144x144.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Buds",
        desc: "Immersive audio in each moment",
        href: "/pk/audio-sound/all-audio-sound/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/smartphones/PF_NAV_Buds4-Pro_144x144.png?$ORIGIN_PNG$",
      },
      {
        title: "All TVs",
        desc: "Explore OLED, Neo QLED & QLED TVs",
        href: "/pk/tvs/all-tvs/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/vd/NV19_VD_Neo-QLED.png?$ORIGIN_PNG$",
      },
    ],
    promoCard: {
      title: "Samsung Health & Galaxy AI",
      desc: "Track sleep, heart vitals, and workouts right from your wrist",
      ctaHref: "/pk/watches/all-watches/?compare=1",
      img: "https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$",
    },
    items: [],
  },

  buds: {
    id: "buds",
    routeBase: "/pk/audio-sound/all-audio-sound/",
    headline: "Explore Galaxy Buds",
    breadcrumbParent: {
      label: "Wearables",
      href: "/pk/audio-sound/all-audio-sound/",
    },
    breadcrumbCurrent: "All Galaxy Buds",
    compareDefaults: ["SM-R640NZWAMEA", "SM-R540NZKAMEA", "SM-R410NZKAMEA"],
    primaryFilterLabel: "Series",
    primaryOptions: [
      "All",
      "Galaxy Buds Pro",
      "Galaxy Buds",
      "Galaxy Buds FE",
      "Galaxy Buds Core",
    ],
    secondaryFilterLabel: "Audio Features",
    secondaryField: "featureTags",
    secondaryOptions: [
      { id: "anc", label: "Active Noise Cancelling" },
      { id: "pro", label: "Pro Studio Audio" },
    ],
    priceRanges: [
      { id: "under-30k", label: "Under Rs. 30,000", min: 0, max: 29999 },
      {
        id: "30k-60k",
        label: "Rs. 30,000 - Rs. 60,000",
        min: 30000,
        max: 60000,
      },
      { id: "above-60k", label: "Above Rs. 60,000", min: 60001, max: Infinity },
    ],
    quickFilters: [
      {
        label: "All Galaxy Buds",
        series: "All",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_LNB_All-galaxy-Buds_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Buds Pro",
        series: "Galaxy Buds Pro",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_Buds4-Pro_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Buds",
        series: "Galaxy Buds",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_Buds4_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Buds FE",
        series: "Galaxy Buds FE",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_Buds-FE_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Buds Core",
        series: "Galaxy Buds Core",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_Buds-Core_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Compare Buds",
        action: "compare",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/LNB_Compare_144x144.png?$ORIGIN_PNG$",
      },
    ],
    ecoBar: [
      {
        title: "Galaxy Smartphone",
        desc: "A true AI companion with Galaxy AI",
        href: "/pk/smartphones/all-smartphones/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/audio-sound/PF_Main-Category_Galaxy-Smartphone_176x176.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Tab",
        desc: "Peak productivity unlocked with S Pen and AI",
        href: "/pk/tablets/all-tablets/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tablets/tab-s12/LNB_TS12_Galaxy-TabS_144x144.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Watch",
        desc: "Seamless health tracking, powered by AI",
        href: "/pk/watches/all-watches/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/mx/Mobile_MainCategory_1-4.png?$ORIGIN_PNG$",
      },
      {
        title: "Samsung Shop Offers",
        desc: "Bundle deals with free nationwide delivery",
        href: "/pk/offer/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux3/offer/Icon_New_and_Featured.png?$ORIGIN_PNG$",
      },
    ],
    promoCard: {
      title: "Seamless Galaxy Switching",
      desc: "Auto Switch effortlessly between your Galaxy Phone, Tab, and Watch",
      ctaHref: "/pk/offer/",
      img: "https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$",
    },
    items: [],
  },

  tablets: {
    id: "tablets",
    routeBase: "/pk/tablets/all-tablets/",
    headline: "Explore Galaxy Tabs",
    breadcrumbParent: {
      label: "Phones & Tablets",
      href: "/pk/tablets/all-tablets/",
    },
    breadcrumbCurrent: "All Galaxy Tabs",
    compareDefaults: ["SM-X940NZAAMEA", "SM-X840NZAAMEA", "SM-X520NZAAMEA"],
    primaryFilterLabel: "Series",
    primaryOptions: ["All", "Galaxy Tab S", "Galaxy Tab A"],
    secondaryFilterLabel: "Storage Capacity",
    secondaryField: "storageTier",
    secondaryOptions: [
      { id: "64 GB", label: "64 GB" },
      { id: "128 GB", label: "128 GB" },
      { id: "256 GB", label: "256 GB" },
    ],
    priceRanges: [
      { id: "under-200k", label: "Under Rs. 200,000", min: 0, max: 199999 },
      {
        id: "200k-400k",
        label: "Rs. 200,000 - Rs. 400,000",
        min: 200000,
        max: 400000,
      },
      {
        id: "above-400k",
        label: "Above Rs. 400,000",
        min: 400001,
        max: Infinity,
      },
    ],
    quickFilters: [
      {
        label: "All Galaxy Tabs",
        series: "All",
        img: "https://images.samsung.com/is/image/samsung/p6pim/pk/sm-x930nzaamea/gallery/pk-galaxy-tab-s11-ultra-sm-x930-sm-x930nzaamea-thumb-553411060?$Q90_330_330_F_PNG$",
      },
      {
        label: "Galaxy Tab S",
        series: "Galaxy Tab S",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tablets/tab-s12/LNB_TS12_Galaxy-TabS_144x144.png?$ORIGIN_PNG$",
      },
      {
        label: "Galaxy Tab A",
        series: "Galaxy Tab A",
        img: "https://images.samsung.com/is/image/samsung/p6pim/pk/sm-x230nzaamea/gallery/pk-galaxy-tab-a11-plus-sm-x230-sm-x230nzaamea-thumb-553410611?$Q90_330_330_F_PNG$",
      },
      {
        label: "Compare Tabs",
        action: "compare",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/tablets/tab-s12/LNB_TS12_Compare_144x144.png?$ORIGIN_PNG$",
      },
    ],
    ecoBar: [
      {
        title: "Galaxy Smartphone",
        desc: "A true AI companion with Galaxy AI",
        href: "/pk/smartphones/all-smartphones/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/smartphones/PF_Main-Category_Galaxy-Smartphone_176x176.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Watch",
        desc: "Seamless health tracking, powered by AI",
        href: "/pk/watches/all-watches/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/mx/Mobile_MainCategory_1-4.png?$ORIGIN_PNG$",
      },
      {
        title: "Galaxy Buds",
        desc: "Immersive audio in each moment",
        href: "/pk/audio-sound/all-audio-sound/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/s2602/pcd/smartphones/PF_NAV_Buds4-Pro_144x144.png?$ORIGIN_PNG$",
      },
      {
        title: "Samsung Monitors",
        desc: "Odyssey Gaming & ViewFinity displays",
        href: "/pk/monitors/all-monitors/",
        img: "https://images.samsung.com/is/image/samsung/assets/pk/ux4/mx/Computing_MainCategory_1-2.png?$ORIGIN_PNG$",
      },
    ],
    promoCard: {
      title: "Galaxy Tab S12 Series",
      desc: "Power through sketching, notes, and multitasking with S Pen included",
      ctaHref:
        "/pk/product/galaxy-tab-s12-ultra-gray-256gb-sm-x940nzaamea?modelCode=SM-X940NZAAMEA",
      img: "https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$",
    },
    items: [],
  },
};
