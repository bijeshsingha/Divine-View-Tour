const sourceBase = "https://commons.wikimedia.org/wiki/File:";
const credits = {
  "/images/arunachal/sangetsar-lake.webp": {
    title: "Sangetsar (Madhuri) Lake",
    author: "Rohit Sharma",
    file: "Sangestar_Tso,_Tawang,_Arunachal_Pradesh,_India.jpg",
    license: "CC BY-SA 4.0",
    licensePath: "by-sa/4.0",
  },
  "/images/arunachal/sela-lake.webp": {
    title: "Sela Lake",
    author: "Rohit Sharma",
    file: "Sela_Lake_near_Sela_pass,_Arunachal_Pradesh,_India.jpg",
    license: "CC BY-SA 4.0",
    licensePath: "by-sa/4.0",
  },
  "/images/arunachal/tawang-monastery.webp": {
    title: "Tawang Monastery",
    author: "Kingshuk Mondal",
    file: "Tawang_Monastery_view.jpg",
    license: "CC BY 2.0",
    licensePath: "by/2.0",
  },
  "/images/arunachal/nuranang-falls.webp": {
    title: "Nuranang Falls",
    author: "Mycoqube",
    file: "Nuranang_Falls.jpg",
    license: "CC BY-SA 4.0",
    licensePath: "by-sa/4.0",
  },
};

export function arunachalPhotoTitle(src) {
  return credits[src]?.title;
}

export default function ArunachalPhotoCredit({ src, className }) {
  const credit = credits[src];
  if (!credit) return null;
  return (
    <p className={`text-xs leading-relaxed text-[#59665E] ${className || ""}`}>
      Photo:{" "}
      <a className="underline underline-offset-2" href={sourceBase + encodeURIComponent(credit.file)}>
        {credit.author} via Wikimedia Commons
      </a>
      {" · "}
      <a className="underline underline-offset-2" href={`https://creativecommons.org/licenses/${credit.licensePath}/`}>
        {credit.license}
      </a>
      {" · Resized and cropped in layout"}
    </p>
  );
}
