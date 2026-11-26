import siteConfig from "@/data/siteConfig.json";

export function EnquiryHoneypot({ onChange }) {
  return (
    <label className="hidden" aria-hidden="true">
      Leave this field blank
      <input name="website_hp" type="text" tabIndex={-1} autoComplete="off" onChange={onChange} />
    </label>
  );
}

export function EnquiryFormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="my-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
      {message}{" "}
      <a className="font-semibold underline" href={`https://wa.me/${siteConfig.whatsappNumber}`}>
        Contact us on WhatsApp
      </a>
    </p>
  );
}
