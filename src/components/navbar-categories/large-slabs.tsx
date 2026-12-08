const BASE = "/product-category/tiles/large-slab";

export const LARGE_SLABS_MEGA_MENU = [
  {
    title: "Large slabs by Look",
    itemType: "look",
    items: [
      // { label: "Brick Look", href: `${BASE}/brick`, image: "/images/menu-look/brick.png" },
      // { label: "Wood", href: `${BASE}/wood-design`, image: "/images/menu-look/wood.png" },
      { label: "Stone", href: `${BASE}/stone`, categoryName: "Large Slab|||Stone", image: "/images/menu-look/stone.png" },
      { label: "Marble", href: `${BASE}/marble-design`, categoryName: "Large Slab|||Marble", image: "/images/menu-look/marble.png" },
      { label: "Cement", href: `${BASE}/concrete`, categoryName: "Large Slab|||Cement", image: "/images/menu-look/cement.png" },
      { label: "Terrazzo", href: `${BASE}/terrazzo`, categoryName: "Large Slab|||Terrazzo", image: "/images/menu-look/terrazzo.png" },
      // { label: "Patterned", href: `${BASE}/patterned`, image: "/images/menu-look/patterned.png" },
      // { label: "Minimalistic", href: `${BASE}/minimalist-design`, image: "/images/menu-look/minimalist.png" },
      // { label: "Handmade", href: `${BASE}/decor-tiles`, image: "/images/menu-look/handmade.png" },
    ],
  },
  {
    title: "Large slabs by Colour",
    itemType: "colour",
    items: [
      { label: "Grey", href: `${BASE}?colours=Grey`, image: "/images/menu-colour/grey.png" },
      // { label: "Black", href: `${BASE}?colours=Black`, swatch: "bg-black" },
      { label: "Green", href: `${BASE}?colours=Green`, image: "/images/menu-colour/green.png" },
      { label: "Blue", href: `${BASE}?colours=Blue`, image: "/images/menu-colour/blue.png" },
      { label: "Pink", href: `${BASE}?colours=Pink`, image: "/images/menu-colour/pink.png" },
      { label: "Brown", href: `${BASE}?colours=Brown`, image: "/images/menu-colour/brown.png" },
      // { label: "Beige", href: `${BASE}?colours=Beige`, swatch: "bg-[#d4b896]" },
      // { label: "Cream", href: `${BASE}?colours=Cream`, swatch: "bg-[#f5f5dc] border border-gray-300" },
      { label: "White", href: `${BASE}?colours=White`, image: "/images/menu-colour/white.png" },
      // { label: "Red", href: `${BASE}?colours=Red`, image: "/images/menu-colour/red.png" },
      // { label: "Sand", href: `${BASE}?colours=Sand`, swatch: "bg-[#c2b280]" },
      { label: "Gold", href: `${BASE}?colours=Gold`, image: "/images/menu-colour/gold.png" },
      // { label: "Purple", href: `${BASE}?colours=Purple`, swatch: "bg-purple-600" },
      // { label: "Yellow", href: `${BASE}?colours=Yellow`, image: "/images/menu-colour/yellow.png" },
      // { label: "Orange", href: `${BASE}?colours=Orange`, swatch: "bg-orange-500" },
      // { label: "Multicolour", href: `${BASE}?colours=Multicolour`, image: "/images/menu-colour/multicolour.png" },
    ],
  },
  {
    title: "Large slabs by Size",
    itemType: "size",
    items: [
      { label: "", href: `${BASE}?sizes=1200%20x%202400`, dimension: "1200×2400" },
      { label: "", href: `${BASE}?sizes=1200%20x%202800`, dimension: "1200×2800" },
      { label: "", href: `${BASE}?sizes=1600%20x%203200`, dimension: "1600×3200" },
    ],
  },
  {
    title: "Large slabs by Space",
    itemType: "icon",
    items: [
      { label: "Kitchen", href: `${BASE}?space=Kitchen`, image: "/images/needs/kitchen.jpg" },
      { label: "Bathroom", href: `${BASE}?space=Bathroom`, image: "/images/needs/bathrooms.jpg" },
      { label: "Indoor", href: `${BASE}?space=Indoor`, image: "/images/needs/indoor.jpg" },
      { label: "Outdoor Walls", href: `${BASE}?space=Outdoor%20Walls`, image: "/images/needs/outdoors.jpg" },
      // { label: "Commercial", href: `${BASE}?space=Commercial`, image: "/images/needs/commercial.jpg" },
      { label: "Countertop", href: `${BASE}?space=Countertop`, image: "/images/needs/counters.jpg" },
    ],
  },
  {
    title: "Installation Needs",
    itemType: "icon",
    items: [
      { label: "Adhesives", href: `${BASE}?installation_needs=Adhesives`, image: "/images/needs/adhesives.jpg" },
      { label: "Grouts", href: `${BASE}?installation_needs=Grouts`, image: "/images/needs/grouts.jpg" },
      { label: "Trims and Edges", href: `${BASE}?installation_needs=Trims%20and%20Edges`, image: "/images/needs/trims%20and%20edges.jpg" },
      { label: "Tools and Spacers", href: `${BASE}?installation_needs=Tools%20and%20Spacers`, image: "/images/needs/tools%20and%20spacers.jpg" },
      { label: "Cleaning Products and Chemicals", href: `${BASE}?installation_needs=Cleaning%20Products%20and%20Chemicals`, image: "/images/needs/cleaning.jpg" },
    ],
  },
];
