import { useAppSelector } from "../hooks";
import StandardSelectInput from "./StandardSelectInput";

const ShopFilterAndSort = ({
  sortCriteria,
  setSortCriteria,
}: {
  sortCriteria: string;
  setSortCriteria: (value: string) => void;
}) => {
  const { showingProducts, totalProducts } = useAppSelector(state => state.shop);

  const sortOptions = [
    { id: "default", value: "Default" },
    { id: "price-asc", value: "Price: low to high" },
    { id: "price-desc", value: "Price: high to low" },
  ];

  return (
    <div className="flex justify-between items-center px-5 max-sm:flex-col max-sm:gap-5 my-8">
      <p className="text-lg">Showing 1–{showingProducts} of {totalProducts} results</p>
      <div className="flex gap-3 items-center min-w-[200px]">
        <p className="whitespace-nowrap">Sort by:</p>
        <StandardSelectInput 
          selectList={sortOptions} 
          value={sortCriteria}
          onChange={(e: any) => setSortCriteria(e.target.value)}
        />
      </div>
    </div>
  );
};
export default ShopFilterAndSort;