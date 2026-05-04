export type ServiceNode = {
  id: string;
  name: string;
  orbit: "inner" | "middle" | "outer";
  category: "maintenance" | "beauty" | "tech" | "mobile";
};

export const CATEGORY_COLOR: Record<ServiceNode["category"], string> = {
  maintenance: "#3D2785",
  beauty: "#1D1040",
  tech: "#0D3366",
  mobile: "#1A3020",
};

export const SERVICES_ORBIT_LIST: ServiceNode[] = [
  { id: "plumbing", name: "Plumbing", orbit: "inner", category: "maintenance" },
  { id: "electrical", name: "Electrical", orbit: "inner", category: "maintenance" },
  { id: "ac", name: "AC", orbit: "inner", category: "maintenance" },
  { id: "cleaning", name: "Cleaning", orbit: "inner", category: "beauty" },
  { id: "painting", name: "Painting", orbit: "middle", category: "beauty" },
  { id: "gardening", name: "Gardening", orbit: "middle", category: "beauty" },
  { id: "appliance", name: "Appliance", orbit: "middle", category: "tech" },
  { id: "tv", name: "TV", orbit: "middle", category: "tech" },
  { id: "locksmith", name: "Locksmith", orbit: "middle", category: "mobile" },
  { id: "carwash", name: "Car Wash", orbit: "outer", category: "mobile" },
  { id: "handyman", name: "Handyman", orbit: "outer", category: "maintenance" },
  { id: "pest", name: "Pest Control", orbit: "outer", category: "maintenance" },
];
