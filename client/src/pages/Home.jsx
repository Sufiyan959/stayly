import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import SwiperCore from 'swiper';
import 'swiper/css/bundle';
import ListingItem from '../components/ListingItem';

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  SwiperCore.use([Navigation]);
  console.log(offerListings);
  useEffect(() => {
    const fetchOfferListings = async () => {
      try {
        const res = await fetch('/api/listing/get?offer=true&limit=4');
        const data = await res.json();
        setOfferListings(data);
        fetchRentListings();
      } catch (error) {
        console.log(error);
      }
    };
    const fetchRentListings = async () => {
      try {
        const res = await fetch('/api/listing/get?type=rent&limit=4');
        const data = await res.json();
        setRentListings(data);
        fetchSaleListings();
      } catch (error) {
        console.log(error);
      }
    };

    const fetchSaleListings = async () => {
      try {
        const res = await fetch('/api/listing/get?type=sale&limit=4');
        const data = await res.json();
        setSaleListings(data);
      } catch (error) {
        log(error);
      }
    };
    fetchOfferListings();
  }, []);


  return (
  <div className="bg-slate-50">

    {/* HERO SECTION */}
    <section className="bg-gradient-to-r from-indigo-50 to-slate-100">
      <div className="max-w-6xl mx-auto px-6 py-28 flex flex-col gap-8">
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-800 leading-tight">
          Find your next{" "}
          <span className="text-indigo-600">perfect</span>
          <br />
          place with ease
        </h1>

        <p className="text-slate-500 max-w-2xl text-sm sm:text-base">
          Stayly helps you discover homes that match your lifestyle.  
          Explore verified listings for rent and sale with confidence.
        </p>

        <Link
          to="/search"
          className="w-fit bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold text-sm hover:bg-indigo-700 transition"
        >
          Get Started
        </Link>

      </div>
    </section>

    {/* SWIPER / FEATURED OFFERS */}
    {offerListings && offerListings.length > 0 && (
      <section className="max-w-6xl mx-auto mt-16 px-4">
        <Swiper navigation className="rounded-2xl overflow-hidden shadow-lg">
          {offerListings.map((listing) => (
            <SwiperSlide key={listing._id}>
              <div
                className="h-[420px] sm:h-[500px]"
                style={{
                  background: `url(${listing.imageUrls[0]}) center / cover no-repeat`,
                }}
              >
                <div className="h-full bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                  <h3 className="text-white text-xl font-semibold">
                    {listing.name}
                  </h3>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
    )}

    {/* LISTINGS SECTION */}
    <section className="max-w-6xl mx-auto px-4 py-16 flex flex-col gap-14">

      {/* OFFERS */}
      {offerListings && offerListings.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-2xl font-bold text-slate-700">
              Recent Offers
            </h2>
            <Link
              to="/search?offer=true"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-wrap gap-6">
            {offerListings.map((listing) => (
              <ListingItem listing={listing} key={listing._id} />
            ))}
          </div>
        </div>
      )}

      {/* RENT */}
      {rentListings && rentListings.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-2xl font-bold text-slate-700">
              Places for Rent
            </h2>
            <Link
              to="/search?type=rent"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-wrap gap-6">
            {rentListings.map((listing) => (
              <ListingItem listing={listing} key={listing._id} />
            ))}
          </div>
        </div>
      )}

      {/* SALE */}
      {saleListings && saleListings.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-2xl font-bold text-slate-700">
              Places for Sale
            </h2>
            <Link
              to="/search?type=sale"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-wrap gap-6">
            {saleListings.map((listing) => (
              <ListingItem listing={listing} key={listing._id} />
            ))}
          </div>
        </div>
      )}

    </section>
  </div>
);


  // return (
  //   <div>
  //     {/* top */}
  //     <div className='flex flex-col gap-6 p-28 px-3 max-w-6xl mx-auto'>
  //       <h1 className='text-slate-700 font-bold text-3xl lg:text-6xl'>
  //         Find your next <span className='text-slate-500'>perfect</span>
  //         <br />
  //         place with ease
  //       </h1>
  //       <div className='text-gray-400 text-xs sm:text-sm'>
  //         Sahand Estate is the best place to find your next perfect place to
  //         live.
  //         <br />
  //         We have a wide range of properties for you to choose from.
  //       </div>
  //       <Link
  //         to={'/search'}
  //         className='text-xs sm:text-sm text-blue-800 font-bold hover:underline'
  //       >
  //         Let's get started...
  //       </Link>
  //     </div>

  //     {/* swiper */}
  //     <Swiper navigation>
  //       {offerListings &&
  //         offerListings.length > 0 &&
  //         offerListings.map((listing) => (
  //           <SwiperSlide>
  //             <div
  //               style={{
  //                 background: `url(${listing.imageUrls[0]}) center no-repeat`,
  //                 backgroundSize: 'cover',
  //               }}
  //               className='h-[500px]'
  //               key={listing._id}
  //             ></div>
  //           </SwiperSlide>
  //         ))}
  //     </Swiper>

  //     {/* listing results for offer, sale and rent */}

  //     <div className='max-w-6xl mx-auto p-3 flex flex-col gap-8 my-10'>
  //       {offerListings && offerListings.length > 0 && (
  //         <div className=''>
  //           <div className='my-3'>
  //             <h2 className='text-2xl font-semibold text-slate-600'>Recent offers</h2>
  //             <Link className='text-sm text-blue-800 hover:underline' to={'/search?offer=true'}>Show more offers</Link>
  //           </div>
  //           <div className='flex flex-wrap gap-4'>
  //             {offerListings.map((listing) => (
  //               <ListingItem listing={listing} key={listing._id} />
  //             ))}
  //           </div>
  //         </div>
  //       )}
  //       {rentListings && rentListings.length > 0 && (
  //         <div className=''>
  //           <div className='my-3'>
  //             <h2 className='text-2xl font-semibold text-slate-600'>Recent places for rent</h2>
  //             <Link className='text-sm text-blue-800 hover:underline' to={'/search?type=rent'}>Show more places for rent</Link>
  //           </div>
  //           <div className='flex flex-wrap gap-4'>
  //             {rentListings.map((listing) => (
  //               <ListingItem listing={listing} key={listing._id} />
  //             ))}
  //           </div>
  //         </div>
  //       )}
  //       {saleListings && saleListings.length > 0 && (
  //         <div className=''>
  //           <div className='my-3'>
  //             <h2 className='text-2xl font-semibold text-slate-600'>Recent places for sale</h2>
  //             <Link className='text-sm text-blue-800 hover:underline' to={'/search?type=sale'}>Show more places for sale</Link>
  //           </div>
  //           <div className='flex flex-wrap gap-4'>
  //             {saleListings.map((listing) => (
  //               <ListingItem listing={listing} key={listing._id} />
  //             ))}
  //           </div>
  //         </div>
  //       )}
  //     </div>
  //   </div>
  // );
}

