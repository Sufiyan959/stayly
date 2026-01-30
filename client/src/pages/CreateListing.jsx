import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });

  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleImageSubmit = async () => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const formDataFiles = new FormData();
      
      [...files].forEach((file) => {
        formDataFiles.append('images', file);
      });

      try {
        const res = await fetch('api/listing/upload', {
          method: 'POST',
          credentials: 'include',
          body: formDataFiles,
        });

        const data = await res.json();
        if (data.success === false) {
          setImageUploadError('Image upload failed (2 mb max per image)');
          setUploading(false);
          return;
        }

        // Use returned Cloudinary URLs directly
        const imageUrls = data.imageUrls;

        setFormData(prev => ({
          ...prev,
          imageUrls: [...prev.imageUrls, ...imageUrls],
        }));
        setImageUploadError(false);
        setUploading(false);
        setFiles([]); // Clear selected files after successful upload
      } catch (error) {
        setImageUploadError('Error uploading images');
        setUploading(false);
      }
    } else {
      setImageUploadError('You can only upload 6 images per listing');
    }
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;

    if (id === 'sale' || id === 'rent') {
      setFormData((prev) => ({ ...prev, type: id }));
    } else if (['parking', 'furnished', 'offer'].includes(id)) {
      setFormData((prev) => ({ ...prev, [id]: checked }));
    } else if (['number', 'text', 'textarea'].includes(type)) {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1)
        return setError('You must upload at least one image');
      if (+formData.regularPrice < +formData.discountPrice)
        return setError('Discount price must be lower than regular price');

      setLoading(true);
      setError(false);

      const res = await fetch('/api/listing/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });

      const data = await res.json();
      setLoading(false);
      if (data.success === false) {
        setError(data.message);
        return;
      }
      navigate(`/listing/${data._id}`);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
  <main className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 px-4 py-10">
    <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-6">
        <h1 className="text-3xl font-extrabold text-white text-center">
          Create New Listing
        </h1>
        <p className="text-slate-300 text-center text-sm mt-1">
          Add property details to publish on Stayly
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-10">

        {/* BASIC DETAILS */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Property Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              id="name"
              placeholder="Property title"
              required
              minLength="10"
              maxLength="62"
              onChange={handleChange}
              value={formData.name}
              className="input-style"
            />

            <input
              type="text"
              id="address"
              placeholder="Full address"
              required
              onChange={handleChange}
              value={formData.address}
              className="input-style"
            />
          </div>

          <textarea
            id="description"
            placeholder="Describe the property..."
            required
            onChange={handleChange}
            value={formData.description}
            className="input-style mt-6 h-32 resize-none"
          />
        </section>

        {/* OPTIONS */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            Property Options
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm font-semibold text-slate-700">
            {['sale', 'rent', 'parking', 'furnished', 'offer'].map((item) => (
              <label
                key={item}
                className="flex items-center gap-2 bg-slate-100 px-4 py-3 rounded-lg cursor-pointer hover:bg-slate-200 transition"
              >
                <input
                  type="checkbox"
                  id={item}
                  onChange={handleChange}
                  checked={formData[item] || formData.type === item}
                  className="accent-slate-700"
                />
                <span className="capitalize">{item}</span>
              </label>
            ))}
          </div>
        </section>

        {/* NUMBERS */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            Property Details
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['bedrooms', 'Bedrooms'],
              ['bathrooms', 'Bathrooms'],
            ].map(([id, label]) => (
              <div key={id}>
                <label className="text-sm font-semibold text-slate-600">
                  {label}
                </label>
                <input
                  type="number"
                  id={id}
                  min="1"
                  max="10"
                  required
                  onChange={handleChange}
                  value={formData[id]}
                  className="input-style mt-1"
                />
              </div>
            ))}
          </div>
        </section>

        {/* PRICING */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            Pricing
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="number"
              id="regularPrice"
              min="50"
              required
              onChange={handleChange}
              value={formData.regularPrice}
              className="input-style"
              placeholder={`Regular price ${formData.type === 'rent' ? '($ / month)' : ''}`}
            />

            {formData.offer && (
              <input
                type="number"
                id="discountPrice"
                min="0"
                required
                onChange={handleChange}
                value={formData.discountPrice}
                className="input-style"
                placeholder="Discounted price"
              />
            )}
          </div>
        </section>

        {/* IMAGES */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Property Images
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            First image will be the cover (max 6 images)
          </p>

          <div className="flex gap-4">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
              className="input-style flex-1"
            />
            <button
              type="button"
              onClick={handleImageSubmit}
              disabled={uploading}
              className="bg-emerald-600 text-white px-6 rounded-lg font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>

          {imageUploadError && (
            <p className="text-red-600 text-sm mt-2">{imageUploadError}</p>
          )}

          {formData.imageUrls.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
              {formData.imageUrls.map((url, index) => (
                <div key={url} className="relative group">
                  <img
                    src={url}
                    alt="listing"
                    className="h-40 w-full object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SUBMIT */}
        <section className="pt-6 border-t">
          <button
            disabled={loading || uploading}
            className="w-full bg-slate-900 text-white py-4 rounded-xl text-lg font-bold hover:bg-slate-800 transition disabled:opacity-60"
          >
            {loading ? 'Creating listing...' : 'Create Listing'}
          </button>

          {error && (
            <p className="text-red-600 text-center mt-3">{error}</p>
          )}
        </section>

      </form>
    </div>

    {/* INPUT STYLE */}
    <style>
      {`
        .input-style {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          border: 1px solid #cbd5e1;
          outline: none;
        }
        .input-style:focus {
          border-color: #475569;
          box-shadow: 0 0 0 2px rgba(71, 85, 105, 0.3);
        }
      `}
    </style>
  </main>
);


  // return (
  //   <main className="min-h-screen bg-gray-50 px-4 py-8">
  //     <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
  //       <div className="px-6 py-8">
  //         <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">
  //           Create a New Listing
  //         </h1>
          
  //         <form onSubmit={handleSubmit} className="space-y-8">
  //           {/* Property Details Section */}
  //           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
  //             {/* Left Column */}
  //             <div className="space-y-6">
  //               <div>
  //                 <input
  //                   type="text"
  //                   placeholder="Property Name"
  //                   className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                   id="name"
  //                   maxLength="62"
  //                   minLength="10"
  //                   required
  //                   onChange={handleChange}
  //                   value={formData.name}
  //                 />
  //               </div>

  //               <div>
  //                 <textarea
  //                   placeholder="Property Description"
  //                   className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent h-32"
  //                   id="description"
  //                   required
  //                   onChange={handleChange}
  //                   value={formData.description}
  //                 />
  //               </div>

  //               <div>
  //                 <input
  //                   type="text"
  //                   placeholder="Address"
  //                   className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                   id="address"
  //                   required
  //                   onChange={handleChange}
  //                   value={formData.address}
  //                 />
  //               </div>

  //               {/* Property Features */}
  //               <div className="grid grid-cols-2 gap-4">
  //                 {['sale', 'rent', 'parking', 'furnished', 'offer'].map((item) => (
  //                   <label key={item} className="flex items-center space-x-2 text-gray-700 capitalize">
  //                     <input
  //                       type="checkbox"
  //                       id={item}
  //                       className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
  //                       onChange={handleChange}
  //                       checked={formData[item] || formData.type === item}
  //                     />
  //                     <span>{item}</span>
  //                   </label>
  //                 ))}
  //               </div>
  //             </div>

  //             {/* Right Column */}
  //             <div className="space-y-6">
  //               <div className="grid grid-cols-2 gap-4">
  //                 <div>
  //                   <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
  //                   <input
  //                     type="number"
  //                     id="bedrooms"
  //                     min="1"
  //                     max="10"
  //                     required
  //                     className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                     onChange={handleChange}
  //                     value={formData.bedrooms}
  //                   />
  //                 </div>

  //                 <div>
  //                   <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
  //                   <input
  //                     type="number"
  //                     id="bathrooms"
  //                     min="1"
  //                     max="10"
  //                     required
  //                     className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                     onChange={handleChange}
  //                     value={formData.bathrooms}
  //                   />
  //                 </div>
  //               </div>

  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">Regular Price</label>
  //                 <div className="relative">
  //                   <input
  //                     type="number"
  //                     id="regularPrice"
  //                     min="50"
  //                     max="10000000"
  //                     required
  //                     className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                     onChange={handleChange}
  //                     value={formData.regularPrice}
  //                   />
  //                   {formData.type === 'rent' && (
  //                     <span className="absolute right-3 top-3 text-gray-500">$ / month</span>
  //                   )}
  //                 </div>
  //               </div>

  //               {formData.offer && (
  //                 <div>
  //                   <label className="block text-sm font-medium text-gray-700 mb-1">Discounted Price</label>
  //                   <div className="relative">
  //                     <input
  //                       type="number"
  //                       id="discountPrice"
  //                       min="0"
  //                       max="10000000"
  //                       required
  //                       className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                       onChange={handleChange}
  //                       value={formData.discountPrice}
  //                     />
  //                     {formData.type === 'rent' && (
  //                       <span className="absolute right-3 top-3 text-gray-500">$ / month</span>
  //                     )}
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           </div>

  //           {/* Image Upload Section */}
  //           <div className="space-y-4">
  //             <div className="border-t pt-6">
  //               <h2 className="text-xl font-semibold text-gray-900 mb-4">
  //                 Property Images
  //                 <span className="text-sm font-normal text-gray-500 ml-2">
  //                   First image will be the cover (max 6)
  //                 </span>
  //               </h2>

  //               <div className="flex gap-4">
  //                 <input
  //                   onChange={(e) => setFiles(e.target.files)}
  //                   className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  //                   type="file"
  //                   id="images"
  //                   accept="image/*"
  //                   multiple
  //                 />
  //                 <button
  //                   type="button"
  //                   disabled={uploading}
  //                   onClick={handleImageSubmit}
  //                   className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 transition-colors duration-200"
  //                 >
  //                   {uploading ? 'Uploading...' : 'Upload'}
  //                 </button>
  //               </div>

  //               {imageUploadError && (
  //                 <p className="text-red-500 text-sm mt-2">{imageUploadError}</p>
  //               )}
  //             </div>

  //             {/* Image Preview Section */}
  //             {formData.imageUrls.length > 0 && (
  //               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
  //                 {formData.imageUrls.map((url, index) => (
  //                   <div key={url} className="relative group">
  //                     <img
  //                       src={url}
  //                       alt="listing"
  //                       className="w-full h-48 object-cover rounded-lg"
  //                     />
  //                     <button
  //                       type="button"
  //                       onClick={() => handleRemoveImage(index)}
  //                       className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
  //                     >
  //                       Delete
  //                     </button>
  //                   </div>
  //                 ))}
  //               </div>
  //             )}
  //           </div>

  //           {/* Submit Button */}
  //           <div className="border-t pt-6">
  //             <button
  //               disabled={loading || uploading}
  //               className="w-full py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors duration-200 text-lg font-semibold"
  //             >
  //               {loading ? 'Creating...' : 'Create Listing'}
  //             </button>
  //             {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
  //           </div>
  //         </form>
  //       </div>
  //     </div>
  //   </main>
  // );



}
