import { HiChevronUp } from "react-icons/hi2";
import Button from "./Button";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../hooks";
import { showMore } from "../features/shop/shopSlice";

const ShowingSearchPagination = () => {
  const dispatch = useDispatch();
  const { totalProducts, showingProducts } = useAppSelector((state) => state.shop);

  return (
    <div className="px-5 mt-12 mb-24 text-center">
      <div className="flex flex-col gap-6 justify-center items-center w-1/2 mx-auto max-sm:w-3/4">
        <p className="text-xl max-sm:text-lg">
          Showing {showingProducts} of {totalProducts}
        </p>

        {showingProducts < totalProducts && (
          <Button
            text="View More"
            mode="white"
            onClick={() => dispatch(showMore())}
          />
        )}

        <a href="#gridTop" className="flex justify-center items-center text-xl gap-2 max-sm:text-lg">
          Back to Top <HiChevronUp />
        </a>
      </div>
    </div>
  );
};

export default ShowingSearchPagination;