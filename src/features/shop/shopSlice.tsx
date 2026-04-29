import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ShopCatalogProduct {
  id: number;
  title: string;
  price: string;
  image: string;
  category: string;
  description?: string;
}

/** Paths must match real files under `public/assets/` (missing files show broken images in Search). */
const allProductsData: ShopCatalogProduct[] = [
  { id: 1, title: "Black Bodycon Dress", price: "$329", image: "/assets/frok.jpg", category: "PARTY WEAR" },
  { id: 2, title: "Yellow Kurti", price: "$249", image: "/assets/kameez.png", category: "TRADITIONAL WEAR" },
  { id: 3, title: "Leather Blazer", price: "$199", image: "/assets/brown-knit-tryon.png", category: "FORMAL WEAR" },
  { id: 4, title: "Velvet Evening Gown", price: "$450", image: "/assets/top.jpg", category: "PARTY WEAR" },
  { id: 5, title: "Silk Wrap Blouse", price: "$180", image: "/assets/croptop.jpg", category: "CASUAL WEAR" },
  { id: 6, title: "Embroidered Shalwar", price: "$299", image: "/assets/kameez.png", category: "TRADITIONAL WEAR" },
  { id: 7, title: "Classic Beige Suit", price: "$310", image: "/assets/tshirt.png", category: "FORMAL WEAR" },
  { id: 8, title: "Modern Grey Suit", price: "$280", image: "/assets/top.jpg", category: "FORMAL WEAR" },
  { id: 9, title: "Elegant Gold Outfit", price: "$500", image: "/assets/croptop.jpg", category: "PARTY WEAR" },
  { id: 10, title: "Royal Silk Gharara", price: "$350", image: "/assets/frok.jpg", category: "TRADITIONAL WEAR" },
  { id: 11, title: "Embellished Maksi", price: "$180", image: "/assets/Premium.png", category: "TRADITIONAL WEAR" },
  { id: 12, title: "Classic Gold Lehnga", price: "$550", image: "/assets/tshirt.png", category: "TRADITIONAL WEAR" },
  { id: 13, title: "Midnight Tuxedo", price: "$499", image: "/assets/brown-knit-tryon.png", category: "FORMAL WEAR" },
  { id: 14, title: "Ivory Satin Blouse", price: "$145", image: "/assets/Silk.png", category: "FORMAL WEAR" },
  { id: 15, title: "Charcoal Wool Blazer", price: "$275", image: "/assets/top.jpg", category: "FORMAL WEAR" },
  { id: 16, title: "Linen Day Dress", price: "$120", image: "/assets/frok.jpg", category: "CASUAL WEAR" },
  { id: 17, title: "Minimalist Tunic", price: "$95", image: "/assets/tshirt.png", category: "CASUAL WEAR" },
  { id: 18, title: "Knitted Cardigan", price: "$110", image: "/assets/brown-knit-tryon.png", category: "CASUAL WEAR" },
  { id: 19, title: "Sequined Mini Dress", price: "$299", image: "/assets/croptop.jpg", category: "PARTY WEAR" },
  { id: 20, title: "Emerald Velvet Wrap", price: "$380", image: "/assets/frok.jpg", category: "PARTY WEAR" },
  {
    id: 21,
    title: "Silver Metallic Gown",
    price: "$420",
    image: "/assets/WhatsApp_Image_2026-04-10_at_9.59.30_PM-removebg-preview.png",
    category: "PARTY WEAR",
  },
  {
    id: 22,
    title: "Navy Embroidered Salwar Kameez",
    price: "$265",
    image: "/assets/kameez.png",
    category: "CASUAL WEAR",
  },
];

/** Full catalogue for client-side search and browse (same as shop slice seed). */
export const CATALOG_PRODUCTS: readonly ShopCatalogProduct[] = allProductsData;

type ShopState = {
  allProducts: ShopCatalogProduct[];
  filteredProducts: ShopCatalogProduct[];
  totalProducts: number;
  showingProducts: number;
};

const initialState: ShopState = {
  allProducts: allProductsData,
  filteredProducts: allProductsData,
  totalProducts: allProductsData.length,
  showingProducts: 6,
};

export const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    setShowingProducts: (state, action: PayloadAction<number>) => {
      state.showingProducts = action.payload;
    },
    setTotalProducts: (state, action: PayloadAction<number>) => {
      state.totalProducts = action.payload;
    },
    setSortCriteria: (state, action: PayloadAction<string>) => {
      if (action.payload === "price-asc") {
        state.filteredProducts.sort((a, b) => parseFloat(a.price.slice(1)) - parseFloat(b.price.slice(1)));
      } else if (action.payload === "price-desc") {
        state.filteredProducts.sort((a, b) => parseFloat(b.price.slice(1)) - parseFloat(a.price.slice(1)));
      }
    },
    filterByCategory: (state, action: PayloadAction<string>) => {
      state.filteredProducts = action.payload === "All" 
        ? state.allProducts 
        : state.allProducts.filter(p => p.category.toUpperCase() === action.payload.toUpperCase());
      state.totalProducts = state.filteredProducts.length;
      state.showingProducts = 6;
    },
    showMore: (state) => {
      state.showingProducts = Math.min(state.showingProducts + 3, state.totalProducts);
    }
  },
});

export const { setShowingProducts, setTotalProducts, setSortCriteria, filterByCategory, showMore } = shopSlice.actions;
export default shopSlice.reducer;