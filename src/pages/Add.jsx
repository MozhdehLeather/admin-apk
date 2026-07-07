import React, { useState } from "react";
import { assets } from "../assets/assets";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const Add = ({ token }) => {
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("Topwear");
  const [bestseller, setBestseller] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [isFreeSize, setIsFreeSize] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("bestseller", bestseller);
      
      if (isFreeSize) {
        formData.append("sizes", JSON.stringify(["Free"]));
      } else {
        formData.append("sizes", JSON.stringify(sizes));
      }

      image1 && formData.append("image1", image1);
      image2 && formData.append("image2", image2);
      image3 && formData.append("image3", image3);
      image4 && formData.append("image4", image4);

      const response = await axios.post(
        backendUrl + "/api/product/add",
        formData,
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setName("");
        setDescription("");
        setImage1(false);
        setImage2(false);
        setImage3(false);
        setImage4(false);
        setPrice("");
        setSizes([]);
        setIsFreeSize(false);
        setCategory("Men");
        setSubCategory("Topwear");
        setBestseller(false);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSize = (size) => {
    if (isFreeSize) setIsFreeSize(false);
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
    );
  };

  const toggleFreeSize = () => {
    setIsFreeSize(!isFreeSize);
    if (!isFreeSize) setSizes([]);
  };

  return (
    <form onSubmit={onSubmitHandler} className="w-full max-w-4xl mx-auto p-4 md:p-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">Add New Product</h1>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Saving...
            </>
          ) : (
            "Publish"
          )}
        </button>
      </div>

      {/* Image Upload */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Upload Images
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[image1, image2, image3, image4].map((image, index) => {
            const setImage = [setImage1, setImage2, setImage3, setImage4][index];
            const inputId = `image${index + 1}`;
            
            return (
              <label
                key={index}
                htmlFor={inputId}
                className="relative aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-emerald-400 transition-colors cursor-pointer overflow-hidden bg-gray-50"
              >
                {image ? (
                  <>
                    <img
                      className="w-full h-full object-cover"
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setImage(false);
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-xs text-gray-500 mt-1">{index + 1}</span>
                  </div>
                )}
                <input
                  onChange={(e) => setImage(e.target.files[0])}
                  type="file"
                  id={inputId}
                  accept="image/*"
                  hidden
                />
              </label>
            );
          })}
        </div>
        <p className="text-xs text-gray-500 mt-2">Tap to upload up to 4 images</p>
      </div>

      {/* Product Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            onChange={(e) => setName(e.target.value)}
            value={name}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
            type="text"
            placeholder="Enter product name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition resize-none"
            placeholder="Describe your product..."
            rows="4"
            required
          />
        </div>
      </div>

      {/* Category & Price */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            onChange={(e) => setCategory(e.target.value)}
            value={category}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
          >
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="unisex">Unisex</option>
            <option value="animals">Animals</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Sub Category <span className="text-red-500">*</span>
          </label>
          <select
            onChange={(e) => setSubCategory(e.target.value)}
            value={subCategory}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
          >
            <option value="foldable-wallet">Foldable Wallet</option>
            <option value="money-clipper">Money Clipper</option>
            <option value="belt">Belt</option>
            <option value="wallet">Wallet</option>
            <option value="purse">Purse</option>
            <option value="hand-bag">Hand Bag</option>
            <option value="ladies-backpack">Ladies Backpack</option>
            <option value="ladies-coin-bag">Ladies Coin Bag</option>
            <option value="backpack">Backpack</option>
            <option value="wrist-band">Wrist Band</option>
            <option value="necklace">Necklace</option>
            <option value="pet-accessories">Cat and Dog</option>
            <option value="others">Others</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Price <span className="text-red-500">*</span>
          </label>
          <input
            onChange={(e) => setPrice(e.target.value)}
            value={price}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
            type="number"
            placeholder="0.00"
            min="0"
            step="0.01"
            required
          />
        </div>
      </div>

      {/* Sizes */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Available Sizes <span className="text-red-500">*</span>
        </label>
        
        <div className="flex flex-wrap gap-2 mb-3">
          {["S", "M", "L", "XL", "XXL"].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              disabled={isFreeSize}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                isFreeSize
                  ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                  : sizes.includes(size)
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <div className="relative flex items-center my-3">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="mx-3 text-xs text-gray-400">OR</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        <button
          type="button"
          onClick={toggleFreeSize}
          className={`w-full py-2.5 rounded-lg text-sm font-medium transition ${
            isFreeSize
              ? "bg-emerald-600 text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {isFreeSize ? "✓ Free Size Selected" : "Free Size (One Size)"}
        </button>

        {!isFreeSize && sizes.length === 0 && (
          <p className="text-xs text-gray-500 mt-2">Select at least one size</p>
        )}
      </div>

      {/* Bestseller */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            onChange={() => setBestseller((prev) => !prev)}
            checked={bestseller}
            type="checkbox"
            className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
          />
          <span className="text-sm font-medium text-gray-700">Add to Bestseller</span>
        </label>
      </div>

      {/* Submit Button - Mobile Fixed */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:hidden">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              Publishing...
            </>
          ) : (
            "Publish Product"
          )}
        </button>
      </div>
    </form>
  );
};

export default Add;