import { useSelector } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from '../redux/user/userSlice';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { persistor } from '../redux/store';
import { getImageUrl } from '../config';

export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading, error } = useSelector((state) => {
    console.log('Redux State:', state.user); // Debug log
    return state.user;
  });
  const [file, setFile] = useState(undefined);
  const [fileError, setFileError] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Initialize form data with current user data
  useEffect(() => {
    console.log('Profile useEffect - currentUser:', currentUser); // Debug log
    if (currentUser) {
      setFormData({
        username: currentUser.username || '',
        email: currentUser.email || '',
        password: ''
      });
      setIsInitialized(true);
    } else {
      // If no currentUser, check if we should wait for rehydration
      const timer = setTimeout(() => {
        console.log('Timer expired - no currentUser found'); // Debug log
        setIsInitialized(true);
      }, 1000); // Wait 1 second for rehydration

      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  const handleFileInput = (e) => {
    const selectedFile = e.target.files[0];
    
    if (selectedFile && selectedFile.size > 2 * 1024 * 1024) {
      setFileError(true);
      setFile(undefined);
      return;
    }
    
    setFileError(false);
    setFile(selectedFile);
    // Reset any previous errors when new file is selected
    dispatch(updateUserFailure(null));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('handleSubmit - currentUser:', currentUser); // Debug log
      if (!currentUser?._id) {
        console.log('No currentUser._id found'); // Debug log
        dispatch(updateUserFailure('User not authenticated. Please login again.'));
        return;
      }

      dispatch(updateUserStart());
      
      const dataToSend = new FormData();
      
      // Add form fields that have changed
      Object.keys(formData).forEach(key => {
        if (key === 'password') {
          // Only include password if it's not empty
          if (formData[key] && formData[key].trim() !== '') {
            dataToSend.append(key, formData[key]);
          }
        } else if (formData[key] && formData[key] !== currentUser[key]) {
          dataToSend.append(key, formData[key]);
        }
      });

      // Handle file separately since it's not in formData
      if (file) {
        dataToSend.append('avatar', file);
      }

      // Only make the request if there are changes
      const hasChanges = file || (Object.keys(formData).some(key => 
        key === 'password' ? (formData[key] && formData[key].trim() !== '') : 
        (formData[key] && formData[key] !== currentUser[key])
      ));
      
      if (!hasChanges) {
        dispatch(updateUserFailure('No changes to update'));
        return;
      }

      console.log('Making API call to:', `/api/user/update/${currentUser._id}`); // Debug log
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        credentials: 'include',
        body: dataToSend,
      });
      
      const data = await res.json();
      console.log('API Response:', data); // Debug log
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }

      // Create updated user object with all fields
      const updatedUser = {
        ...currentUser,
        ...data,
        // Ensure avatar URL is properly formatted
        avatar: data.avatar ? (
          data.avatar.startsWith('http') ? data.avatar : data.avatar
        ) : currentUser.avatar
      };

      dispatch(updateUserSuccess(updatedUser));
      setUpdateSuccess(true);
      
      // Reset states after successful update
      setFile(undefined);
      setFormData({
        username: updatedUser.username || '',
        email: updatedUser.email || '',
        password: ''
      });
      
      // Show success message
      setTimeout(() => {
        setUpdateSuccess(false);
      }, 3000);
    } catch (error) {
      console.log('handleSubmit error:', error); // Debug log
      dispatch(updateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async () => {
    try {
      if (!currentUser?._id) {
        dispatch(deleteUserFailure('User not authenticated. Please login again.'));
        return;
      }

      if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return;

      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = errData.message || `Request failed with status ${res.status}`;
        dispatch(deleteUserFailure(msg));
        return;
      }

      const data = await res.json().catch(() => ({ success: true }));
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }

      dispatch(deleteUserSuccess());
      // Clear persisted store and redirect to sign-in
      try { await persistor.purge(); } catch (e) { console.warn('Persistor purge failed', e); }
      navigate('/sign-in');
    } catch (error) {
      console.error('handleDeleteUser error:', error);
      dispatch(deleteUserFailure(error.message || 'Delete failed'));
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout', {
        method: 'GET',
        credentials: 'include'
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        dispatch(signOutUserFailure(errData.message || `Sign out failed (${res.status})`));
        return;
      }

      const data = await res.json().catch(() => ({ success: true }));
      if (data.success === false) {
        dispatch(signOutUserFailure(data.message));
        return;
      }

      dispatch(signOutUserSuccess());
      try { await persistor.purge(); } catch (e) { console.warn('Persistor purge failed', e); }
      navigate('/sign-in');
    } catch (error) {
      console.error('handleSignOut error:', error);
      dispatch(signOutUserFailure(error.message || 'Sign out failed'));
    }
  };

  const handleShowListings = async () => {
    try {
      if (!currentUser?._id) {
        setShowListingsError(true);
        return;
      }

      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser._id}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }

      setUserListings(data);
    } catch (error) {
      setShowListingsError(true);
    }
  };

  const handleListingDelete = async (listingId) => {
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success === false) {
        console.log(data.message);
        return;
      }

      setUserListings((prev) =>
        prev.filter((listing) => listing._id !== listingId)
      );
    } catch (error) {
      console.log(error.message);
    }
  };

  // Show loading state while Redux Persist is rehydrating or if no user
  if (!isInitialized || !currentUser) {
    console.log('Showing loading state - isInitialized:', isInitialized, 'currentUser:', currentUser); // Debug log
    return (
      <div className='p-3 max-w-lg mx-auto'>
        <div className='flex items-center justify-center h-32'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-slate-700'></div>
          <span className='ml-2'>Loading profile...</span>
        </div>
      </div>
    );
  }

  console.log('Rendering profile with currentUser:', currentUser); // Debug log

  // retur
  

  return (
  <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-center">
        <h1 className="text-3xl font-bold text-white">Your Profile</h1>
        <p className="text-slate-300 text-sm mt-1">
          Manage your account & listings
        </p>
      </div>

      {/* PROFILE FORM */}
      <div className="p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* AVATAR */}
          <input
            type="file"
            ref={fileRef}
            hidden
            accept="image/*"
            onChange={handleFileInput}
          />

          <div className="flex flex-col items-center gap-2">
            <img
              onClick={() => fileRef.current.click()}
              src={
                file
                  ? URL.createObjectURL(file)
                  : getImageUrl(currentUser?.avatar)
              }
              alt="profile"
              className="h-28 w-28 rounded-full object-cover cursor-pointer border-4 border-slate-300 hover:border-slate-500 transition"
            />
            <span className="text-xs text-slate-500">
              Click image to change avatar
            </span>
          </div>

          {/* FILE STATUS */}
          {fileError && (
            <p className="text-red-600 text-sm text-center">
              Image must be less than 2MB
            </p>
          )}
          {file && !fileError && (
            <p className="text-green-600 text-sm text-center">
              Image ready to upload
            </p>
          )}

          {/* INPUTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              id="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              className="border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <input
              type="email"
              id="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <input
            type="password"
            id="password"
            placeholder="New Password"
            onChange={handleChange}
            className="border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-slate-400"
          />

          {/* ACTION BUTTONS */}
          <button
            disabled={loading}
            className="bg-slate-900 text-white py-3 rounded-lg font-semibold hover:bg-slate-800 transition disabled:opacity-70"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>

          <Link
            to="/create-listing"
            className="block text-center bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition"
          >
            + Create New Listing
          </Link>
        </form>

        {/* ACCOUNT ACTIONS */}
        <div className="flex justify-between mt-6 text-sm font-semibold">
          <button
            onClick={handleDeleteUser}
            className="text-red-600 hover:underline"
          >
            Delete Account
          </button>
          <button
            onClick={handleSignOut}
            className="text-red-600 hover:underline"
          >
            Sign Out
          </button>
        </div>

        {/* STATUS MESSAGES */}
        {error && <p className="text-red-600 mt-4">{error}</p>}
        {updateSuccess && (
          <p className="text-green-600 mt-4">
            Profile updated successfully!
          </p>
        )}

        {/* SHOW LISTINGS */}
        <button
          onClick={handleShowListings}
          className="mt-6 w-full bg-slate-100 border border-slate-300 py-3 rounded-lg font-semibold hover:bg-slate-200 transition"
        >
          Show My Listings
        </button>

        {showListingsError && (
          <p className="text-red-600 mt-3">Failed to load listings</p>
        )}
      </div>

      {/* USER LISTINGS */}
      {userListings && userListings.length > 0 && (
        <div className="border-t bg-slate-50 p-6">
          <h2 className="text-2xl font-bold text-center mb-6">
            Your Listings
          </h2>

          <div className="flex flex-col gap-4">
            {userListings.map((listing) => (
              <div
                key={listing._id}
                className="flex items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition"
              >
                <Link to={`/listing/${listing._id}`}>
                  <img
                    src={listing.imageUrls[0]}
                    alt="listing"
                    className="h-16 w-16 object-cover rounded-lg"
                  />
                </Link>

                <Link
                  to={`/listing/${listing._id}`}
                  className="flex-1 font-semibold text-slate-700 hover:underline truncate"
                >
                  {listing.name}
                </Link>

                <div className="flex flex-col text-sm font-semibold">
                  <button
                    onClick={() => handleListingDelete(listing._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                  <Link
                    to={`/update-listing/${listing._id}`}
                    className="text-emerald-600 hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
);

}
