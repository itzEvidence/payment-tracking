
import React from 'react';
import { Payment, UserProfile } from '../types';

interface ReceiptProps {
  payment: Payment;
  user: UserProfile | undefined;
  signatureUrl?: string;
}

export const Receipt: React.FC<ReceiptProps> = ({ payment, user, signatureUrl }) => {
  if (!payment) return null;

  return (
    <div className="bg-white p-8 border border-gray-300 shadow-lg max-w-2xl mx-auto my-4 text-gray-800 font-serif relative">
      <div className="text-center mb-8 border-b-2 border-blue-800 pb-4">
        <h1 className="text-3xl font-bold text-blue-800">IHIALA MEDIA</h1>
        <p className="text-sm uppercase tracking-widest mt-1">Official Payment Receipt</p>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <p className="text-xs uppercase text-gray-500 font-sans">Receipt For:</p>
          <p className="text-xl font-bold">{user?.fullName || payment.payerName}</p>
          <p className="text-sm">{user?.parish || 'N/A'}</p>
          <p className="text-sm font-mono text-blue-700 mt-1">{payment.userId}</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase text-gray-500 font-sans">Payment ID:</p>
          <p className="text-sm font-mono">{payment.id}</p>
          <p className="text-xs uppercase text-gray-500 font-sans mt-2">Date:</p>
          <p className="text-sm">{payment.date}</p>
        </div>
      </div>

      <div className="mb-8 border-y border-gray-200 py-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-600">Description:</span>
          <span className="font-medium text-lg">{payment.description}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-600">Period:</span>
          <span className="font-medium">{payment.month}, {payment.year}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-600">Method:</span>
          <span className="font-medium">{payment.method}</span>
        </div>
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
          <span className="text-xl font-bold uppercase">Total Amount:</span>
          <span className="text-2xl font-bold text-blue-900">₦{payment.amount.toLocaleString()}</span>
        </div>
      </div>

      <div className="text-center mt-12 italic text-gray-500 text-sm">
        <p>Thank you for your contribution to Ihiala Media.</p>
        <p className="mt-1">This is a computer-generated receipt.</p>
      </div>

      <div className="mt-12 flex justify-between items-end border-t border-gray-100 pt-8">
        <div className="text-center w-40 relative">
          {signatureUrl ? (
            <img 
              src={signatureUrl} 
              alt="Authorized Signature" 
              className="h-12 mx-auto mb-[-10px] object-contain mix-blend-multiply" 
            />
          ) : (
            <div className="h-12"></div>
          )}
          <div className="border-b border-gray-400 mb-2"></div>
          <p className="text-xs uppercase">Authorized Signatory</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-400">Printed on {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};
