import toast from "react-hot-toast";

export const checkCheckoutFormData = (checkoutData: any) => {
  const { data, products, subtotal, paymentMethod } = checkoutData;

  // Basic Details Validation
  if (!data.emailAddress) { toast.error("Email is required"); return false; }
  if (!data.firstName) { toast.error("First name is required"); return false; }
  if (!data.lastName) { toast.error("Last name is required"); return false; }
  if (!data.address) { toast.error("Address is required"); return false; }
  if (!data.city) { toast.error("City is required"); return false; }
  if (!data.phone) { toast.error("Phone is required"); return false; }

  // Payment Specific Validation
  if (paymentMethod === "credit-card") {
    if (!data.cardNumber) { toast.error("Card number is required"); return false; }
    if (!data.expirationDate) { toast.error("Expiration date is required"); return false; }
    if (!data.cvc) { toast.error("CVC is required"); return false; }
  }

  // Cart Validation
  if (products.length === 0) { toast.error("Cart is empty"); return false; }
  if (subtotal === 0) { toast.error("Subtotal is invalid"); return false; }

  return true;
};