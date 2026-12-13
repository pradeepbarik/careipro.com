'use client'
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { BiChevronRight, BiUser } from 'react-icons/bi';
const MyBookingsModal = dynamic(() => import('./my-bookings-modal'));

const MyBookingsTrigger = ({ user_first_name, user_last_name, doctor_id, doctor_name, book_by }: { user_first_name: string, user_last_name: string, doctor_id: number, doctor_name: string, book_by: string }) => {
    const [showModal, setShowModal] = useState(false);
    return (
        <>
            {/* the whole card is the control, so the tap target is the card rather than the line of
                text inside it, and the pill on the right is what the other rows on this page use to
                say an action is waiting */}
            <div className='mx-2 mt-2'>
                <button
                    type='button'
                    onClick={() => { setShowModal(true) }}
                    className='w-full px-3 py-3 bg-cyan-50 border border-cyan-200 rounded-xl flex items-center gap-3 text-left cursor-pointer transition-colors active:bg-cyan-100'
                >
                    <div className='w-10 h-10 rounded-full bg-cyan-200 flex items-center justify-center shrink-0'>
                        <BiUser className='text-cyan-600' style={{ fontSize: '1.2rem' }} />
                    </div>
                    <div className='flex flex-col grow min-w-0'>
                        <span className='font-semibold text-sm text-gray-800'>Hi, {`${user_first_name} ${user_last_name}`}</span>
                        <span className='text-xs text-gray-500'>Check appointments &amp; enquiries</span>
                    </div>
                    <span className='shrink-0 flex items-center border-color-primary border rounded-md pl-2 pr-1 py-1 color-primary font-semibold text-xs'>
                        View
                        <BiChevronRight className='text-base nudgeRight' />
                    </span>
                </button>
            </div>
            {showModal &&
                <MyBookingsModal open={showModal} onClose={() => { setShowModal(false) }} doctor_id={doctor_id} doctor_name={doctor_name} book_by={book_by} />
            }
        </>
    )
}
export default MyBookingsTrigger;
 