import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState('');
  const onChange = (e) => {
    setMessage(e.target.value);
  };

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        setLandlord(data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchLandlord();
  }, [listing.userRef]);
  // return (
  //   <>
  //     {landlord && (
  //       <div className='flex flex-col gap-2'>
  //         <p>
  //           Contact <span className='font-semibold'>{landlord.username}</span>{' '}
  //           for{' '}
  //           <span className='font-semibold'>{listing.name.toLowerCase()}</span>
  //         </p>
  //         <textarea
  //           name='message'
  //           id='message'
  //           rows='2'
  //           value={message}
  //           onChange={onChange}
  //           placeholder='Enter your message here...'
  //           className='w-full border p-3 rounded-lg'
  //         ></textarea>

  //         <Link
  //         to={`mailto:${landlord.email}?subject=Regarding ${listing.name}&body=${message}`}
  //         className='bg-slate-700 text-white text-center p-3 uppercase rounded-lg hover:opacity-95'
  //         >
  //           Send Message          
  //         </Link>
  //       </div>
  //     )}
  //   </>
  // );



  return (
  <>
    {landlord && (
      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm">

        {/* HEADER */}
        <p className="text-lg font-semibold text-slate-800 mb-2">
          Contact{' '}
          <span className="text-slate-900 font-bold">
            {landlord.username}
          </span>
        </p>

        <p className="text-sm text-slate-600 mb-4">
          Interested in{' '}
          <span className="font-semibold text-slate-800">
            {listing.name.toLowerCase()}
          </span>
          ? Send a message directly to the landlord.
        </p>

        {/* MESSAGE BOX */}
        <textarea
          name="message"
          id="message"
          rows="4"
          value={message}
          onChange={onChange}
          placeholder="Hi, I'm interested in this property. Please share more details..."
          className="w-full resize-none rounded-xl border border-slate-300 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        ></textarea>

        {/* CTA */}
        <Link
          to={`mailto:${landlord.email}?subject=Regarding ${listing.name}&body=${message}`}
          className="mt-4 block text-center bg-slate-900 text-white py-3 rounded-xl font-semibold uppercase hover:bg-slate-800 transition"
        >
          Send Message
        </Link>

      </div>
    )}
  </>
);

}
