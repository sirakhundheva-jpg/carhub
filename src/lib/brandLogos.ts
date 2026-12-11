// ข้อมูลแบรนด์รถที่รู้จัก: จับคู่ Make ID ของ NHTSA → โลโก้, ประเทศ, ปีก่อตั้ง, ชื่อบทความ Wikipedia
// ที่มา: car-logos-dataset (github.com/filippofilip95/car-logos-dataset) + ชื่อบทความจาก Wikidata
// เก็บเป็นไฟล์เพราะข้อมูลไม่เปลี่ยน → ไม่ต้องเรียก API ทุกครั้งที่เปิดเว็บ
const LOGO_BASE = "https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@v2.8.0/logos/thumb";

export interface BrandInfo {
    slug: string; // ชื่อไฟล์โลโก้
    country: string | null; // รหัสประเทศ เช่น "JP"
    founded: number | null; // ปีที่ก่อตั้ง
    wiki: string | null; // ชื่อบทความใน Wikipedia ภาษาอังกฤษ
}

const BRANDS: Record<number, BrandInfo> = {
    440: { slug: "aston-martin", country: "GB", founded: null, wiki: "Aston Martin" },
    441: { slug: "tesla", country: "US", founded: 2003, wiki: "Tesla, Inc." },
    442: { slug: "jaguar", country: "GB", founded: 1934, wiki: "Jaguar Cars" },
    443: { slug: "maserati", country: "IT", founded: 1914, wiki: "Maserati" },
    444: { slug: "land-rover", country: "GB", founded: 1978, wiki: "Land Rover" },
    445: { slug: "rolls-royce", country: "GB", founded: 1998, wiki: "Rolls-Royce Motor Cars" },
    448: { slug: "toyota", country: "JP", founded: 1937, wiki: "Toyota" },
    449: { slug: "mercedes-benz", country: "DE", founded: 1926, wiki: "Mercedes-Benz" },
    450: { slug: "freightliner", country: "US", founded: 1942, wiki: "Freightliner Trucks" },
    452: { slug: "bmw", country: "DE", founded: 1916, wiki: "BMW" },
    454: { slug: "bugatti", country: "FR", founded: 2000, wiki: "Bugatti Automobiles" },
    456: { slug: "mini", country: "GB", founded: 1969, wiki: "Mini (marque)" },
    460: { slug: "ford", country: "US", founded: 1903, wiki: "Ford Motor Company" },
    464: { slug: "lincoln", country: "US", founded: 1917, wiki: "Lincoln Motor Company" },
    465: { slug: "mercury", country: "US", founded: null, wiki: "Mercury (automobile)" },
    466: { slug: "lotus", country: null, founded: null, wiki: null },
    467: { slug: "chevrolet", country: "US", founded: 1911, wiki: "Chevrolet" },
    468: { slug: "buick", country: "US", founded: 1899, wiki: "Buick" },
    469: { slug: "cadillac", country: "US", founded: 1902, wiki: "Cadillac" },
    470: { slug: "holden", country: "AU", founded: 1856, wiki: "Holden" },
    471: { slug: "opel", country: "DE", founded: 1862, wiki: "Opel" },
    472: { slug: "gmc", country: "US", founded: 1911, wiki: "GMC (automobile)" },
    473: { slug: "mazda", country: "JP", founded: 1920, wiki: "Mazda" },
    474: { slug: "honda", country: "JP", founded: 1948, wiki: "Honda" },
    475: { slug: "acura", country: "JP", founded: 1986, wiki: "Acura" },
    476: { slug: "dodge", country: "US", founded: 1900, wiki: "Dodge" },
    477: { slug: "chrysler", country: "US", founded: 1925, wiki: "Chrysler (brand)" },
    478: { slug: "nissan", country: "JP", founded: 1933, wiki: "Nissan" },
    480: { slug: "infiniti", country: "JP", founded: 1989, wiki: "Infiniti" },
    481: { slug: "mitsubishi", country: null, founded: null, wiki: null },
    482: { slug: "volkswagen", country: "DE", founded: 1937, wiki: "Volkswagen" },
    483: { slug: "jeep", country: "US", founded: 1941, wiki: "Jeep" },
    485: { slug: "volvo", country: "SE", founded: null, wiki: "Volvo Cars" },
    490: { slug: "mack", country: "US", founded: 1900, wiki: "Mack Trucks" },
    491: { slug: "navistar", country: null, founded: 1986, wiki: "International Motors" },
    492: { slug: "fiat", country: "IT", founded: 1899, wiki: "Fiat" },
    493: { slug: "alfa-romeo", country: "IT", founded: 1910, wiki: "Alfa Romeo" },
    495: { slug: "peterbilt", country: "US", founded: 1939, wiki: "Peterbilt" },
    496: { slug: "ram", country: null, founded: 2010, wiki: "Ram Trucks" },
    497: { slug: "lancia", country: "IT", founded: 1906, wiki: "Lancia" },
    498: { slug: "hyundai", country: null, founded: 1967, wiki: "Hyundai Motor Company" },
    499: { slug: "kia", country: "KR", founded: 1944, wiki: "Kia" },
    502: { slug: "lamborghini", country: "IT", founded: 1948, wiki: "Lamborghini" },
    504: { slug: "smart", country: "DE", founded: 1994, wiki: "Smart (marque)" },
    509: { slug: "suzuki", country: "JP", founded: 1909, wiki: "Suzuki" },
    514: { slug: "hino", country: "JP", founded: 1942, wiki: "Hino Motors" },
    515: { slug: "lexus", country: "JP", founded: 1989, wiki: "Lexus" },
    517: { slug: "oshkosh", country: null, founded: null, wiki: null },
    518: { slug: "ud", country: null, founded: null, wiki: null },
    523: { slug: "subaru", country: "JP", founded: 1953, wiki: "Subaru" },
    524: { slug: "ic-bus", country: "US", founded: 2002, wiki: "IC Bus" },
    525: { slug: "workhorse", country: null, founded: null, wiki: null },
    526: { slug: "international", country: null, founded: 1986, wiki: "International Motors" },
    532: { slug: "kenworth", country: "US", founded: 1923, wiki: "Kenworth" },
    533: { slug: "maybach", country: "DE", founded: 1909, wiki: "Maybach" },
    536: { slug: "pontiac", country: null, founded: 1926, wiki: "Pontiac (automobile)" },
    539: { slug: "morgan", country: "GB", founded: 1909, wiki: "Morgan Motor Company" },
    542: { slug: "isuzu", country: "JP", founded: 1934, wiki: "Isuzu" },
    565: { slug: "triumph", country: "GB", founded: 1885, wiki: "Triumph Motor Company" },
    572: { slug: "saab", country: "SE", founded: 1945, wiki: "Saab Automobile" },
    582: { slug: "audi", country: "DE", founded: 1909, wiki: "Audi" },
    583: { slug: "bentley", country: "GB", founded: 1919, wiki: "Bentley" },
    584: { slug: "porsche", country: "DE", founded: 1931, wiki: "Porsche" },
    603: { slug: "ferrari", country: "IT", founded: 1947, wiki: "Ferrari" },
    847: { slug: "daihatsu", country: "JP", founded: 1907, wiki: "Daihatsu" },
    951: { slug: "hummer", country: "US", founded: 1992, wiki: "Hummer" },
    1056: { slug: "saturn", country: null, founded: null, wiki: null },
    1077: { slug: "daewoo", country: null, founded: 1972, wiki: "Daewoo Motors" },
    1146: { slug: "geo", country: "US", founded: 1989, wiki: "Geo (automobile)" },
    1896: { slug: "koenigsegg", country: "SE", founded: 1994, wiki: "Koenigsegg" },
    1991: { slug: "byd", country: "CN", founded: 1995, wiki: "BYD Company" },
    2146: { slug: "mahindra", country: "IN", founded: 1945, wiki: "Mahindra & Mahindra" },
    2236: { slug: "mclaren", country: "GB", founded: 1985, wiki: "McLaren Automotive" },
    2408: { slug: "eagle", country: "US", founded: null, wiki: "Eagle (automobile)" },
    2409: { slug: "plymouth", country: "US", founded: 1928, wiki: "Plymouth (automobile)" },
    3766: { slug: "spyker", country: null, founded: 1880, wiki: "Spyker" },
    4162: { slug: "oldsmobile", country: "US", founded: 1897, wiki: "Oldsmobile" },
    4220: { slug: "panoz", country: null, founded: null, wiki: null },
    4355: { slug: "saleen", country: "US", founded: 1983, wiki: "Saleen" },
    4512: { slug: "western-star", country: "US", founded: 1967, wiki: "Western Star Trucks" },
    4764: { slug: "mosler", country: "US", founded: 1985, wiki: "Mosler Automotive" },
    4767: { slug: "pagani", country: null, founded: null, wiki: null },
    4849: { slug: "setra", country: "DE", founded: 1951, wiki: "Setra" },
    5083: { slug: "genesis", country: "KR", founded: 2015, wiki: "Genesis Motor" },
    5107: { slug: "scania", country: "SE", founded: 1911, wiki: "Scania AB" },
    5122: { slug: "karma", country: "US", founded: 2015, wiki: "Karma Automotive" },
    5468: { slug: "merkur", country: "US", founded: 1985, wiki: "Merkur" },
    5554: { slug: "peugeot", country: "FR", founded: 1810, wiki: "Peugeot" },
    5657: { slug: "datsun", country: "JP", founded: null, wiki: "Datsun" },
    5661: { slug: "pininfarina", country: "IT", founded: 1930, wiki: "Pininfarina" },
    5744: { slug: "iveco", country: "IT", founded: 1975, wiki: "Iveco" },
    10224: { slug: "polestar", country: "SE", founded: 1996, wiki: "Polestar" },
    10256: { slug: "czinger", country: "US", founded: 2019, wiki: "Czinger" },
    10285: { slug: "daimler", country: "DE", founded: 1998, wiki: "Mercedes-Benz Group" },
    10370: { slug: "irizar", country: "ES", founded: 1889, wiki: "Irizar" },
    10623: { slug: "dongfeng", country: "CN", founded: 1969, wiki: "Dongfeng Motor Corporation" },
    10652: { slug: "rover", country: "GB", founded: 1896, wiki: "Rover Company" },
    10697: { slug: "nikola", country: null, founded: null, wiki: null },
    10768: { slug: "lordstown", country: null, founded: 2018, wiki: "Nu Ride Inc." },
    10887: { slug: "rivian", country: "US", founded: 2009, wiki: "Rivian" },
    10919: { slug: "lucid", country: "US", founded: 2007, wiki: "Lucid Motors" },
    11366: { slug: "vinfast", country: "VN", founded: 2017, wiki: "VinFast" },
    11856: { slug: "fisker", country: "US", founded: 2016, wiki: "Fisker Inc." },
    11921: { slug: "rimac", country: null, founded: null, wiki: null },
    12144: { slug: "canoo", country: "US", founded: 2017, wiki: "Canoo" },
    12360: { slug: "ineos", country: "GB", founded: 2018, wiki: "Ineos Automotive" },
    12455: { slug: "citroen", country: "FR", founded: 1919, wiki: "Citroën" },
    12550: { slug: "ruf", country: "DE", founded: 1938, wiki: "Ruf Automobile" },
    12642: { slug: "scout", country: "US", founded: 2022, wiki: "Scout Motors" },
    13026: { slug: "bertone", country: "IT", founded: 1912, wiki: "Gruppo Bertone" },
    13157: { slug: "sany", country: null, founded: null, wiki: null },
    13271: { slug: "zeekr", country: "CN", founded: 2021, wiki: "Zeekr" },
    13647: { slug: "renault", country: "FR", founded: 1898, wiki: "Renault" },
};

// ข้อมูลแบรนด์ (ถ้าไม่ใช่แบรนด์ที่รู้จัก → null)
export function getBrandInfo(makeId: number): BrandInfo | null {
    return BRANDS[makeId] ?? null;
}

// คืนลิงก์โลโก้ ถ้ายี่ห้อนี้ไม่มีโลโก้ → null (ไปใช้ตัวอักษรย่อแทน)
export function getLogoUrl(makeId: number): string | null {
    const brand = BRANDS[makeId];
    return brand ? `${LOGO_BASE}/${brand.slug}.png` : null;
}

// แบรนด์ที่เป็นที่รู้จัก = มีโลโก้ในชุดข้อมูล (ที่เหลือมักเป็นอู่แต่งรถ/ผู้ผลิตรายย่อย)
export function isKnownBrand(makeId: number): boolean {
    return makeId in BRANDS;
}
