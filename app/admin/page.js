"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Image as ImageIcon, CheckCircle, Package, Trash2, ShieldAlert } from "lucide-react";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "Plushies",
    badge: "",
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      window.location.href = "/";
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.email !== "m.vrunda2006@gmail.com") {
      window.location.href = "/";
      return;
    }
    setIsAuthorized(true);
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = "";

      // Upload Image
      if (file) {
        const fileData = new FormData();
        fileData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: fileData,
        });
        const uploadJson = await uploadRes.json();
        
        if (uploadJson.success) {
          imageUrl = uploadJson.url;
        }
      }

      // Add Product
      const productRes = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, image: imageUrl }),
      });

      if (productRes.ok) {
        setSuccess(true);
        setFormData({ name: "", price: "", description: "", category: "Plushies", badge: "" });
        setFile(null);
        fetchProducts();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 flex-col gap-4">
        <ShieldAlert size={48} className="text-red-500" />
        <h2 className="text-xl font-bold">Checking Authorization...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-8 font-sans">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Form Section */}
        <div className="w-full md:w-1/3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <PlusCircle className="text-pink-500" /> Add Product
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-300 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
              <input required type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-300 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-300 outline-none">
                <option value="Plushies">Plushies</option>
                <option value="Flowers">Flowers</option>
                <option value="Bags">Bags</option>
                <option value="Keychain">Keychain</option>
                <option value="Hair Accessories">Hair Accessories</option>
                <option value="Clothes">Clothes</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Badge (Optional)</label>
              <input type="text" name="badge" placeholder="e.g. Bestseller, New" value={formData.badge} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-300 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea required name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-300 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors border">
                  <ImageIcon size={18} /> Choose File
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                <span className="text-sm text-gray-500 truncate max-w-[150px]">
                  {file ? file.name : "No file selected"}
                </span>
              </div>
            </div>

            <button disabled={loading} type="submit" className="w-full bg-pink-500 text-white font-bold py-3 rounded-lg hover:bg-pink-600 transition-colors flex justify-center items-center gap-2 mt-6">
              {loading ? "Saving..." : success ? <><CheckCircle size={18} /> Added Successfully</> : "Save Product"}
            </button>
          </form>
        </div>

        {/* List Section */}
        <div className="w-full md:w-2/3">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Package className="text-blue-500" /> Current Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map(product => (
              <div key={product.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center">
                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                  {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-grow">
                  <div className="text-xs text-pink-500 font-bold mb-1">{product.category}</div>
                  <h3 className="font-bold text-gray-800 line-clamp-1">{product.name}</h3>
                  <div className="text-gray-500">₹{product.price}</div>
                </div>
                <button 
                  onClick={() => handleDelete(product.id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-auto flex-shrink-0"
                  title="Delete Product"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
            {products.length === 0 && (
              <div className="col-span-2 text-center text-gray-400 py-10 bg-white rounded-2xl border border-gray-100">
                No products found. Start adding some!
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
