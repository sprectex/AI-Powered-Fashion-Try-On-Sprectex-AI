import { Button, Dropdown, ProductItem, QuantityInput, StandardSelectInput } from "../components";
import { useParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { addProductToTheCart } from "../features/cart/cartSlice";
import { useAppDispatch } from "../hooks";
import WithSelectInputWrapper from "../utils/withSelectInputWrapper";
import WithNumberInputWrapper from "../utils/withNumberInputWrapper";
import { formatCategoryName } from "../utils/formatCategoryName";
import toast from "react-hot-toast";
import { productToCartStockFields } from "../utils/stock";
import customFetch from "../axios/custom";

interface Product {
  id: number | string;
  title: string;
  price: string;
  image: string;
  category: string;
  stock: number | boolean;
  is_active?: boolean;
  popularity?: number;
  description?: string;
}

const SINGLE_PRODUCT_DESC_FALLBACK =
  "Premium quality fabric with modern tailoring. Details and finish are chosen for comfort and longevity.";

const SingleProduct = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [singleProduct, setSingleProduct] = useState<Product | null>(null);
  const [size, setSize] = useState<string>("xs");
  const [color, setColor] = useState<string>("black");
  const [quantity, setQuantity] = useState<number>(1);
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const SelectInputUpgrade = WithSelectInputWrapper(StandardSelectInput);
  const QuantityInputUpgrade = WithNumberInputWrapper(QuantityInput);

  useEffect(() => {
    const fetchSingleProduct = async () => {
      try {
        const { data } = await customFetch.get<Product>(`/products/${params.id}`);
        setSingleProduct(data);
      } catch {
        setSingleProduct(null);
      }
    };
    const fetchProducts = async () => {
      try {
        const { data } = await customFetch.get<Product[]>("/products");
        setProducts(Array.isArray(data) ? data : []);
      } catch {
        setProducts([]);
      }
    };
    fetchSingleProduct();
    fetchProducts();
  }, [params.id]);

  const handleAddToCart = () => {
    if (singleProduct) {
      dispatch(
        addProductToTheCart({
          id: singleProduct.id,
          title: singleProduct.title,
          price: String(singleProduct.price),
          image: singleProduct.image,
          quantity: quantity,
          category: singleProduct.category,
          size,
          color,
          ...productToCartStockFields(singleProduct),
        })
      );
      toast.success("Product added to the cart");
    }
  };

  return (
    <div className="max-w-screen-2xl mx-auto px-5 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          <img
            src={`/assets/${singleProduct?.image}`}
            alt={singleProduct?.title}
            className="w-full h-auto"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="flex flex-col gap-5">
          <h1 className="text-4xl font-bold">{singleProduct?.title}</h1>
          <div className="flex justify-between items-center">
            <p className="text-xl text-gray-600">{formatCategoryName(singleProduct?.category || "")}</p>
            <p className="text-2xl font-bold">{singleProduct?.price}</p>
          </div>
          
          <div className="flex flex-col gap-4">
            <SelectInputUpgrade
              selectList={[{ id: "xs", value: "XS" }, { id: "sm", value: "SM" }, { id: "m", value: "M" }, { id: "lg", value: "LG" }]}
              value={size}
              onChange={(e: any) => setSize(e.target.value)}
            />
            <SelectInputUpgrade
              selectList={[{ id: "black", value: "BLACK" }, { id: "red", value: "RED" }, { id: "blue", value: "BLUE" }]}
              value={color}
              onChange={(e: any) => setColor(e.target.value)}
            />
            <QuantityInputUpgrade
              value={quantity}
              onChange={(e: any) => setQuantity(parseInt(e.target.value))}
            />
          </div>

          <Button mode="brown" text="Add to cart" onClick={handleAddToCart} />
          
          <div className="mt-5">
            <Dropdown dropdownTitle="Description">
              {singleProduct?.description?.trim() || SINGLE_PRODUCT_DESC_FALLBACK}
            </Dropdown>
            <Dropdown dropdownTitle="Shipping">Estimated delivery: 3-5 business days.</Dropdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleProduct;