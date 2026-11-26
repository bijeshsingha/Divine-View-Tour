"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone, Copy, Check } from "lucide-react";
import siteConfig from "@/data/siteConfig.json";
import { readEnquiryReceipt } from "@/lib/enquiryClient";

const subscribe = () => () => {};
const serverSnapshot = () => undefined;

export default function EnquiryReceiptClient() {
  const receiptJSON = useSyncExternalStore(subscribe, readEnquiryReceipt, serverSnapshot);
  const receipt = receiptJSON ? JSON.parse(receiptJSON) : null;
  const [copied, setCopied] = useState(false);
  if (receiptJSON === undefined) return <p className="text-center">Loading enquiry receipt…</p>;
  if (!receipt) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl bg-[#FFFDF7] p-8 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#103F36]">No enquiry receipt in this tab</h1>
        <p>If you’ve already submitted an enquiry, please contact us with your reference rather than submitting again.</p>
        <a className="btn-primary inline-flex" href={`https://wa.me/${siteConfig.whatsappNumber}`}>Contact us on WhatsApp</a>
        <p><Link href="/" className="underline">Back to Home</Link></p>
      </div>
    );
  }

  const refCode = receipt.reference;
  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The reference remains selectable if clipboard access is unavailable.
    }
  };
  const whatsappMessage = `Hi Divine View Tours, I’m following up on enquiry ${refCode}.`;

  return (
    <div className="max-w-2xl mx-auto bg-[#FFFDF7] rounded-3xl p-6 sm:p-10 border border-[#DEDCCD] shadow-xl text-center space-y-7 animate-in fade-in duration-300">
      {/* Top Success Badge */}
      <div className="flex flex-col items-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-[#E9F0EA] text-[#237A50] flex items-center justify-center shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="badge-gold text-xs tracking-wider uppercase font-semibold">
          Request Successfully Received
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#103F36] leading-tight">
          Thank you!
        </h1>
        <p className="text-sm text-[#59665E] max-w-lg leading-relaxed">
          Our Guwahati team has received your enquiry. Keep the reference below for follow-ups. This is not a confirmed booking.
        </p>
      </div>

      {/* Reference Card with Copy Action */}
      <div className="bg-[#F7F3E9] p-6 rounded-2xl border border-[#DEDCCD] space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#59665E] block">
          Your Enquiry Reference Code
        </span>
        <div className="flex items-center justify-center gap-3">
          <span className="font-mono text-base sm:text-xl font-bold text-[#103F36] break-all">
            {refCode}
          </span>
          <button
            onClick={handleCopyRef}
            type="button"
            className="p-2 rounded-lg bg-white border border-[#DEDCCD] text-[#103F36] hover:bg-[#E9F0EA] transition-colors cursor-pointer"
            title="Copy Reference Code"
          >
            {copied ? <Check className="w-4 h-4 text-[#237A50]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        {copied && (
          <span className="text-xs text-[#237A50] font-semibold block animate-in fade-in">
            Reference code copied to clipboard!
          </span>
        )}
      </div>

      {receipt.type !== "contact_message" && (
        <div className="text-left space-y-3 pt-2">
          <h3 className="font-serif text-lg font-bold text-[#103F36] text-center">
            What Happens Next?
          </h3>
          <div className="space-y-2.5 text-xs sm:text-sm text-[#172C26]">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F3E9]/60 border border-[#DEDCCD]">
              <span className="w-6 h-6 rounded-full bg-[#103F36] text-[#F7F3E9] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <div>
                <strong className="font-semibold text-[#103F36]">Availability Check:</strong>{" "}
                We review mountain vehicle rosters and room blocks for your travel dates.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F3E9]/60 border border-[#DEDCCD]">
              <span className="w-6 h-6 rounded-full bg-[#103F36] text-[#F7F3E9] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <div>
                <strong className="font-semibold text-[#103F36]">Direct Quote & Itinerary:</strong>{" "}
                A local destination specialist connects via WhatsApp or email with your finalized price and day plan.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F3E9]/60 border border-[#DEDCCD]">
              <span className="w-6 h-6 rounded-full bg-[#103F36] text-[#F7F3E9] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <div>
                <strong className="font-semibold text-[#103F36]">Confirmation & Driver Details:</strong>{" "}
                Review inclusions, lock your dates with deposit, and receive verified vehicle & driver contact.
              </div>
            </div>
          </div>
        </div>

      )}

      {/* Direct Connect Options */}
      <div className="pt-4 border-t border-[#DEDCCD] flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold !py-3 !px-5 text-sm flex items-center justify-center gap-2 w-full sm:w-auto shadow-md"
        >
          <MessageCircle className="w-4 h-4 text-[#172C26]" />
          <span>Chat on WhatsApp</span>
        </a>

        <a
          href={`tel:${siteConfig.phoneRaw}`}
          className="btn-outline-forest !py-3 !px-5 text-sm flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Phone className="w-4 h-4 text-[#103F36]" />
          <span>Call: {siteConfig.phone}</span>
        </a>

        <Link
          href="/"
          className="text-xs text-[#59665E] hover:text-[#103F36] py-2 px-4 w-full sm:w-auto text-center"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
