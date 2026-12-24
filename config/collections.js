import { db } from "./db.js";

// Better Auth keeps its accounts in the "user" collection
export const users = db.collection("user");
export const categories = db.collection("categories");
export const listings = db.collection("listings");
export const orders = db.collection("orders");
export const payments = db.collection("payments");
export const reviews = db.collection("reviews");
export const notifications = db.collection("notifications");
export const sellerApplications = db.collection("sellerApplications");
