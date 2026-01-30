import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

export default function UpdateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const params = useParams();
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

  useEffect(() => {
    const fetchListing = async () => {
      const listingId = params.listingId;
      const res = await fetch(`/api/listing/get/${listingId}`);
      const data = await res.json();
      if (data.success === false) {
        console.log(data.message);
        return;
      }
      setFormData(data);
    };

    fetchListing();
  }, [params.listingId]);

  const handleImageSubmit = async () => {
    if (files.length > 0 && files.length + formData.imageUrls.length <= 6) {
      const formDataFiles = new FormData();
      for (let i = 0; i < files.length; i++) {
        formDataFiles.append('images', files[i]);
      }

      try {
        setUploading(true);
        setImageUploadError(false);
        const res = await fetch('/api/listing/upload', {
          method: 'POST',
          credentials: 'include',
          body: formDataFiles,
        });

        const data = await res.json();
        setUploading(false);

        if (data.success) {
          // Use returned Cloudinary URLs directly
          const imageUrls = data.imageUrls;
          setFormData((prevFormData) => ({
            ...prevFormData,
            imageUrls: [...prevFormData.imageUrls, ...imageUrls],
          }));
          setFiles([]); // Clear the files after successful upload
        } else {
          setImageUploadError(data.message || 'Image upload failed');
        }
      } catch (error) {
        console.error('Upload error:', error);
        setUploading(false);
        setImageUploadError('Image upload failed');
      }
    } else {
      setImageUploadError('You can only upload up to 6 images');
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
      if (+formData.discountPrice >= +formData.regularPrice)
        return setError('Discount price must be lower than regular price');

      setLoading(true);
      setError(false);

      const res = await fetch(`/api/listing/update/${params.listingId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ ...formData, userRef: currentUser._id }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success === false) return setError(data.message);
      navigate(`/listing/${data._id}`);
    } catch (err) {
      console.error('Update listing error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  // return (
  //   <main className='p-3 max-w-4xl mx-auto'>
  //     <h1 className='text-3xl font-semibold text-center my-7'>Update a Listing</h1>
  //     <form onSubmit={handleSubmit} className='flex flex-col sm:flex-row gap-4'>
  //       {/* LEFT SIDE FORM */}
  //       <div className='flex flex-col gap-4 flex-1'>
  //         <input
  //           type='text'
  //           placeholder='Name'
  //           className='border p-3 rounded-lg'
  //           id='name'
  //           maxLength='62'
  //           minLength='10'
  //           required
  //           onChange={handleChange}
  //           value={formData.name}
  //         />
  //         <textarea
  //           placeholder='Description'
  //           className='border p-3 rounded-lg'
  //           id='description'
  //           required
  //           onChange={handleChange}
  //           value={formData.description}
  //         />
  //         <input
  //           type='text'
  //           placeholder='Address'
  //           className='border p-3 rounded-lg'
  //           id='address'
  //           required
  //           onChange={handleChange}
  //           value={formData.address}
  //         />

  //         <div className='flex gap-6 flex-wrap'>
  //           {['sale', 'rent', 'parking', 'furnished', 'offer'].map((item) => (
  //             <div key={item} className='flex gap-2'>
  //               <input
  //                 type='checkbox'
  //                 id={item}
  //                 className='w-5'
  //                 onChange={handleChange}
  //                 checked={formData[item] || formData.type === item}
  //               />
  //               <span>{item.charAt(0).toUpperCase() + item.slice(1)}</span>
  //             </div>
  //           ))}
  //         </div>

  //         <div className='flex flex-wrap gap-6'>
  //           <div className='flex items-center gap-2'>
  //             <input
  //               type='number'
  //               id='bedrooms'
  //               min='1'
  //               max='10'
  //               required
  //               className='p-3 border rounded-lg'
  //               onChange={handleChange}
  //               value={formData.bedrooms}
  //             />
  //             <p>Beds</p>
  //           </div>

  //           <div className='flex items-center gap-2'>
  //             <input
  //               type='number'
  //               id='bathrooms'
  //               min='1'
  //               max='10'
  //               required
  //               className='p-3 border rounded-lg'
  //               onChange={handleChange}
  //               value={formData.bathrooms}
  //             />
  //             <p>Baths</p>
  //           </div>

  //           <div className='flex items-center gap-2'>
  //             <input
  //               type='number'
  //               id='regularPrice'
  //               min='50'
  //               max='10000000'
  //               required
  //               className='p-3 border rounded-lg'
  //               onChange={handleChange}
  //               value={formData.regularPrice}
  //             />
  //             <div className='flex flex-col items-center'>
  //               <p>Regular price</p>
  //               {formData.type === 'rent' && (
  //                 <span className='text-xs'>($ / month)</span>
  //               )}
  //             </div>
  //           </div>

  //           {formData.offer && (
  //             <div className='flex items-center gap-2'>
  //               <input
  //                 type='number'
  //                 id='discountPrice'
  //                 min='0'
  //                 max='10000000'
  //                 required
  //                 className='p-3 border rounded-lg'
  //                 onChange={handleChange}
  //                 value={formData.discountPrice}
  //               />
  //               <div className='flex flex-col items-center'>
  //                 <p>Discounted price</p>
  //                 {formData.type === 'rent' && (
  //                   <span className='text-xs'>($ / month)</span>
  //                 )}
  //               </div>
  //             </div>
  //           )}
  //         </div>
  //       </div>

  //       {/* RIGHT SIDE IMAGE + SUBMIT */}
  //       <div className='flex flex-col flex-1 gap-4'>
  //         <p className='font-semibold'>
  //           Images:
  //           <span className='font-normal text-gray-600 ml-2'>
  //             The first image will be the cover (max 6)
  //           </span>
  //         </p>

  //         <div className='flex gap-4'>
  //           <input
  //             onChange={(e) => setFiles([...e.target.files])}
  //             className='p-3 border border-gray-300 rounded w-full'
  //             type='file'
  //             id='images'
  //             accept='image/*'
  //             multiple
  //           />
  //           <button
  //             type='button'
  //             disabled={uploading}
  //             onClick={handleImageSubmit}
  //             className='p-3 text-green-700 border border-green-700 rounded hover:shadow-lg disabled:opacity-80'
  //           >
  //             {uploading ? 'Uploading...' : 'Upload'}
  //           </button>
  //         </div>

  //         {imageUploadError && (
  //           <p className='text-red-700 text-sm'>{imageUploadError}</p>
  //         )}

  //         {formData.imageUrls.length > 0 &&
  //           formData.imageUrls.map((url, index) => (
  //             <div
  //               key={url}
  //               className='flex justify-between p-3 border items-center'
  //             >
  //               <img
  //                 src={url}
  //                 alt='listing'
  //                 className='w-20 h-20 object-contain rounded-lg'
  //               />
  //               <button
  //                 type='button'
  //                 onClick={() => handleRemoveImage(index)}
  //                 className='p-3 text-red-700 rounded-lg uppercase hover:opacity-75'
  //               >
  //                 Delete
  //               </button>
  //             </div>
  //           ))}

  //         <button
  //           disabled={loading || uploading}
  //           className='p-3 bg-slate-700 text-white rounded-lg uppercase hover:opacity-95 disabled:opacity-80'
  //         >
  //           {loading ? 'Updating...' : 'Update listing'}
  //         </button>

  //         {error && <p className='text-red-700 text-sm'>{error}</p>}
  //       </div>
  //     </form>
  //   </main>
  // );



  return (
  <main className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 px-4 py-10">
    <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-6">
        <h1 className="text-3xl font-extrabold text-white text-center">
          Update Listing
        </h1>
        <p className="text-slate-300 text-center text-sm mt-1">
          Modify your property details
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
              minLength="10"
              maxLength="62"
              required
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
              onChange={(e) => setFiles([...e.target.files])}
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
            {loading ? 'Updating listing...' : 'Update Listing'}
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

}
