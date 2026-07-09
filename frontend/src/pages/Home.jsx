import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const slides = [
  {
    id: 1,
    bgImage: "/dashbord/sliders/01.png",
    coffeeImage: "/dashbord/sliders/coffee 1.png",
    tag: "",
    title: "Mango season is here",
    desc: "The flavour of the season, now in every sip and bite.",
    btnLabel: "Buy Now",
    dark: false,
  },
  {
    id: 2,
    bgImage: "/dashbord/sliders/02.png",
    coffeeImage: "/dashbord/sliders/coffee 2.png",
    tag: "",
    title: "Back to campus",
    desc: "Stationery that gets you through the day.",
    btnLabel: "Get Now",
    dark: false,
  },
  {
    id: 3,
    bgImage: "/dashbord/sliders/03.png",
    coffeeImage: "/dashbord/sliders/coffee 3.png",
    tag: "Starbucks",
    title: "Beverage Subscription",
    desc: "Starbucks Subscription is Back! Sip Your Favourites for Less. Tap for Details. T&C Apply.",
    btnLabel: "Know More",
    dark: true,
    note: "*T&C Apply",
  },
  {
    id: 4,
    bgImage: "/dashbord/sliders/01.png",
    coffeeImage: "/dashbord/sliders/coffee 4.png",
    tag: "New",
    title: "Try the Blonde Roast!",
    desc: "Bright, sweet citrus notes and a smooth body makes this a classic.",
    btnLabel: "Know More",
    dark: false,
  },
];



const STATIC_BASE = "http://localhost:5211";

const curations = [
  { label: "Bestseller",     image: "/Curations/bestseller.webp", filter: "bestseller"  },
  { label: "Drinks",         image: "/Curations/Drinks.webp",     filter: "Drinks"      },
  { label: "Food",           image: "/Curations/food.webp",       filter: "Food"        },
  { label: "Merchandise",    image: "/Curations/Merchandise.webp",filter: "Merchandise" },
  { label: "Coffee At Home", image: "/Curations/Coffee.webp",     filter: "Coffee"      },
  { label: "Ready to Eat",   image: "/Curations/Ready.webp",      filter: "Ready"       },
];

export default function Home() {
  const navigate = useNavigate();
  const [current,    setCurrent]    = useState(0);
  const [products,   setProducts]   = useState([]);
  const [hasHistory, setHasHistory] = useState(false);

  const prev = () => setCurrent((c) => (c === 0 ? slides.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === slides.length - 1 ? 0 : c + 1));

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) return;

    fetch("http://localhost:5211/api/users/my-history", { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        if (data.hasHistory && data.products?.length > 0) {
          setProducts(data.products);
          setHasHistory(true);
        }
      })
      .catch(() => undefined);
  }, []);

  const slide = slides[current];

  return (
    <main className="w-full bg-white">


      <div className="w-full bg-[#1e3932] px-4 sm:px-8 lg:px-10 py-3 sm:py-4 flex items-center justify-between">
        <p className="text-white text-sm sm:text-base font-normal tracking-wide">
          Welcome HK Starbucks
        </p>
        <button className="border border-white text-white text-xs sm:text-sm px-3 sm:px-5 py-1 sm:py-1.5 rounded-full hover:bg-white hover:text-[#1e3932] transition-colors duration-200 whitespace-nowrap">
          Know More
        </button>
      </div>


      <div className="w-full px-6 sm:px-10 lg:px-14 py-6 sm:py-8 container mx-auto">
        <div className="relative w-full flex items-center">


          <button
            onClick={prev}
            aria-label="Previous"
            className="absolute -left-4 sm:-left-6 lg:-left-8 z-10 w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          </button>


          <div
            className="relative w-full rounded-xl sm:rounded-2xl overflow-hidden select-none"
            style={{ minHeight: "140px" }}
          >

            <img
              src={slide.bgImage}
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />


            {slide.dark && (
              <div className="absolute inset-0 bg-[#1e3932]/75 pointer-events-none" />
            )}


            {slide.note && (
              <span className="absolute top-3 right-4 text-xs text-gray-300 z-10 hidden sm:block">
                {slide.note}
              </span>
            )}


            <div className="relative z-10 flex items-center h-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 gap-3 sm:gap-6">


              <div className="shrink-0 w-20 h-20 sm:w-32 sm:h-32 lg:w-44 lg:h-44 flex items-end justify-center">
                <img
                  src={slide.coffeeImage}
                  alt={slide.title}
                  draggable={false}
                  className="max-h-24 sm:max-h-36 lg:max-h-48 w-auto object-contain drop-shadow-2xl pointer-events-none"
                />
              </div>


              <div className="flex-1 min-w-0">
                {slide.tag && (
                  <p className={`text-xs sm:text-sm font-medium mb-1 ${slide.dark ? "text-gray-300" : "text-gray-500"}`}>
                    {slide.tag}
                  </p>
                )}
                <h2 className={`text-base sm:text-xl lg:text-2xl font-bold mb-1 sm:mb-3 leading-tight ${slide.dark ? "text-white" : "text-gray-800"}`}>
                  {slide.title}
                </h2>
                <p className={`text-xs sm:text-sm leading-relaxed max-w-lg hidden sm:block ${slide.dark ? "text-gray-300" : "text-gray-600"}`}>
                  {slide.desc}
                </p>
              </div>


              <div className="shrink-0 ml-auto">
                <button className="bg-[#1e3932] text-white text-xs sm:text-sm font-semibold px-4 sm:px-6 lg:px-8 py-2 sm:py-2.5 lg:py-3 rounded-full hover:bg-[#2d5a4a] transition-colors duration-200 whitespace-nowrap shadow-md">
                  {slide.btnLabel}
                </button>
              </div>
            </div>
          </div>


          <button
            onClick={next}
            aria-label="Next"
            className="absolute -right-4 sm:-right-6 lg:-right-8 z-10 w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          </button>
        </div>


        <div className="flex items-center justify-center gap-2 mt-4 sm:mt-5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? "w-6 sm:w-7 h-2 sm:h-2.5 bg-[#1e3932]"
                  : "w-2 sm:w-2.5 h-2 sm:h-2.5 bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      </div>


      <section className="w-full px-14 pb-10 container mx-auto flex flex-col">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Handcrafted Curations</h2>

        <div className="flex items-start justify-between gap-6 flex-wrap">
          {curations.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                if (item.filter === "bestseller") {
                  navigate(`/ordering?category=Bestseller`);
                } else {
                  navigate(`/ordering?category=${encodeURIComponent(item.filter)}`);
                }
              }}
              className="flex flex-col items-center gap-3 group"
            >

              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[#00704A] transition-all duration-200 shadow-md">
                <img
                  src={item.image}
                  alt={item.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>

              <span className="text-sm text-gray-700 font-medium text-center leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>





      {hasHistory && (
      <section className="w-full bg-[#f2f0eb] py-10 relative overflow-hidden">


        <img
          src="/Barista Recommends/01.svg"
          alt=""
          className="absolute top-0 right-0 h-36 opacity-60 pointer-events-none select-none"
        />

        <div className="container mx-auto px-4 sm:px-8 lg:px-14">


          <div className="flex items-center justify-between mb-7">
            <h2 className="text-2xl font-bold text-gray-900">Barista Recommends</h2>
            <a href="/ordering" className="text-sm font-semibold text-[#00704A] hover:underline">
              View Menu
            </a>
          </div>


          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {products.map((item) => {
              const imgSrc = item.Image
                ? `${STATIC_BASE}${item.Image.split("/").map(encodeURIComponent).join("/")}`
                : "/Barista Recommends/coffee.webp";

              const cat     = (item.category || "").toLowerCase();
              const itemVal = Array.isArray(item.item) ? (item.item[0] || "").toLowerCase() : String(item.item || "").toLowerCase();
              const isFood  = cat.startsWith("food");
              const isDrink = cat.startsWith("drinks");
              const isVeg   = itemVal === "veg";
              const isHot   = itemVal === "hot";

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col"
                >

                  <div className="flex items-center gap-3 p-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#f5f0e8] flex items-center justify-center">
                      <img
                        src={imgSrc}
                        alt={item.name}
                        className="w-full h-full object-contain"
                        onError={e => { e.target.src = "/Barista Recommends/coffee.webp"; }}
                      />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">

                      {isFood && (
                        <span className={`inline-flex items-center justify-center w-3.5 h-3.5 border-2 shrink-0 ${isVeg ? "border-green-600" : "border-red-500"}`}>
                          <span className={`block w-1.5 h-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-500"}`} />
                        </span>
                      )}
                      {isDrink && (
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full w-fit
                          ${isHot ? "bg-orange-50 text-orange-600 border border-orange-200" : "bg-blue-50 text-blue-600 border border-blue-200"}`}>
                          {isHot ? "🔥 Hot" : "❄️ Cold"}
                        </span>
                      )}
                      <p className="text-sm font-bold text-gray-800 leading-tight line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.size}{item.kcal ? ` • ${item.kcal} kcal` : ""}
                      </p>
                    </div>
                  </div>


                  <div className="border-t border-gray-100 mx-4" />


                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm font-bold text-gray-800">
                      ₹ {Number(item.price).toFixed(2)}
                    </span>
                    <a
                      href="/ordering"
                      className="bg-[#1e3932] text-white text-xs font-semibold px-5 py-2 rounded-full hover:bg-[#2d5a4a] transition-colors duration-200 whitespace-nowrap"
                    >
                      Add Item
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>
      )}


      <section className="w-full bg-[#f2f0eb] py-10">
        <div className="container mx-auto px-14">


          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Learn more about the world of coffee!
            </h2>
            <a
              href="#"
              className="text-sm font-semibold text-[#00704A] hover:underline whitespace-nowrap"
            >
              Discover More
            </a>
          </div>


          <div className="relative w-full rounded-2xl overflow-hidden">
            <img
              src="/Learn more about the world of coffee!/01.jpg"
              alt="Art & Science Of Coffee Brewing"
              className="w-full h-72 object-cover"
            />


            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />


            <span className="absolute top-4 left-4 bg-white/90 text-gray-700 text-xs font-semibold px-3 py-1 rounded-full">
              Coffee Culture
            </span>


            <div className="absolute bottom-6 left-6 flex flex-col gap-2">
              <h3 className="text-white text-2xl font-bold leading-tight">
                Art &amp; Science Of Coffee Brewing
              </h3>
              <p className="text-white/80 text-sm max-w-md">
                Master the perfect brew with Starbucks! Learn the art and science of coffee brewing.
              </p>
              <button
                onClick={() => window.open("#", "_blank")}
                className="mt-1 bg-white text-gray-900 text-sm font-semibold px-6 py-2 rounded-full hover:bg-gray-100 transition-colors duration-200 w-fit"
              >
                Learn More
              </button>
            </div>
          </div>

        </div>
      </section>


      <div className="w-full bg-[#f2f0eb] border-t border-gray-200 py-6">
        <div className="container mx-auto px-14 text-center">
          <p className="text-xs text-gray-500 leading-relaxed">
            An average active adult requires 2,000 kcal energy per day,
          </p>
          <p className="text-xs text-gray-500">however, calorie needs may vary.</p>
          <p className="text-xs text-gray-500">Image for representation purpose only.</p>
          <p className="text-xs text-gray-500 mt-0.5">FSSAI Lic. No. 10019022003801</p>
        </div>
      </div>

    </main>
  );
}
