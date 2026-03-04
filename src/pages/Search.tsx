import React, { useState } from "react";
import ProductGridWrapper from "../components/ProductGridWrapper";
import ProductGrid from "../components/ProductGrid";
import ShowingSearchPagination from "../components/ShowingSearchPagination";
import { useSearchParams } from "react-router-dom";

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const [sortCriteria, setSortCriteria] = useState("default");

  return (
    <div className="max-w-screen-2xl mx-auto pt-20 px-5 md:px-12">
      <div className="mb-10">
        <h1 className="text-4xl font-serif">Search Results for: "{query}"</h1>
      </div>
      
      <ProductGridWrapper searchQuery={query} sortCriteria={sortCriteria}>
        <ProductGrid products={[]} />
      </ProductGridWrapper>

      <ShowingSearchPagination />
    </div>
  );
};

export default Search;