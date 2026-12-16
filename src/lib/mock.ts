import { randomBytes, randomInt } from "node:crypto";
import {
  pageSize,
  RestaurantDetail,
  RestaurantSummary,
  type RestaurantFilters,
} from "./restaurants";

const seeds = [
  {
    id: "nagi",
    name: "海老屋拉麵",
    category: "日式",
    rating: 4.8,
    price: 260,
    address: "台北市大安區敦化南路一段 5 號",
    description: "以鮮蝦與豚骨慢熬出濃郁湯頭，配上彈牙細麵和半熟溏心蛋。",
    image: "/food/0.jpg",
    menu: [
      { name: "濃厚鮮蝦拉麵", price: 260 },
      { name: "鹽味雞湯麵", price: 210 },
    ],
    reviews: ["蝦味很香，細麵吸飽了湯汁。", "溏心蛋熟度剛好，午餐時段要稍等。"],
  },
  {
    id: "stack",
    name: "厚丘漢堡",
    category: "美式",
    rating: 4.6,
    price: 230,
    address: "台北市大安區忠孝東路四段 17 號",
    description: "手拍牛肉排煎出焦香，淋上自製起司醬，搭配爽脆生菜。",
    image: "/food/1.jpg",
    menu: [
      { name: "厚切起司牛肉堡", price: 230 },
      { name: "酥炸雞腿堡", price: 190 },
    ],
    reviews: ["牛肉很多汁，麵包烤得香。", "起司醬很濃，適合配冰茶。"],
  },
  {
    id: "umi",
    name: "汐日壽司",
    category: "日式",
    rating: 4.9,
    price: 420,
    address: "台北市大安區大安路一段 29 號",
    description: "現點現捲的海鮮壽司，以微酸醋飯襯托魚肉的清甜。",
    image: "/food/2.jpg",
    menu: [
      { name: "旬味壽司盛合", price: 420 },
      { name: "鮭魚卷", price: 240 },
    ],
    reviews: ["醋飯粒粒分明。", "很喜歡鮭魚卷的口感。"],
  },
  {
    id: "sole",
    name: "日光小館",
    category: "義式",
    rating: 4.7,
    price: 340,
    address: "台北市大安區延吉街 41 號",
    description: "用橄欖油爆香蒜片與鮮蝦，再拌入小番茄和義大利細麵。",
    image: "/food/3.jpg",
    menu: [
      { name: "蒜香鮮蝦義大利麵", price: 340 },
      { name: "番茄肉醬麵", price: 260 },
    ],
    reviews: ["蒜香十足，蝦子很大。", "麵條的硬度恰到好處。"],
  },
  {
    id: "leaf",
    name: "小葉食堂",
    category: "輕食",
    rating: 4.3,
    price: 145,
    address: "台北市大安區復興南路一段 53 號",
    description: "以當季蔬果、鷹嘴豆與酪梨組成繽紛沙拉碗，搭配檸檬油醋。",
    image: "/food/4.jpg",
    menu: [
      { name: "酪梨彩蔬碗", price: 145 },
      { name: "南瓜暖沙拉", price: 130 },
    ],
    reviews: ["蔬菜清脆，油醋很開胃。", "外帶包裝方便。"],
  },
  {
    id: "forno",
    name: "木火披薩",
    category: "義式",
    rating: 4.5,
    price: 380,
    address: "台北市大安區市民大道四段 65 號",
    description: "手工餅皮經高溫窯烤，佐以番茄、莫札瑞拉和新鮮羅勒。",
    image: "/food/5.jpg",
    menu: [
      { name: "瑪格麗特披薩", price: 380 },
      { name: "四種起司披薩", price: 420 },
    ],
    reviews: ["餅邊有淡淡的炭香。", "兩個人分剛剛好。"],
  },
  {
    id: "bao",
    name: "一籠點心",
    category: "中式",
    rating: 4.6,
    price: 120,
    address: "台北市大安區安和路一段 77 號",
    description: "每天現包的小籠湯包，薄皮裹住鮮肉與熱騰騰的湯汁。",
    image: "/food/6.jpg",
    menu: [
      { name: "鮮肉小籠包", price: 120 },
      { name: "蝦仁蒸餃", price: 140 },
    ],
    reviews: ["湯汁很鮮，記得趁熱吃。", "出餐快，皮薄餡多。"],
  },
  {
    id: "buns",
    name: "街角小堡",
    category: "美式",
    rating: 4.2,
    price: 150,
    address: "台北市大安區光復南路 89 號",
    description: "現烤芝麻麵包夾入炙烤肉排，搭配酸黃瓜與自家調製的醬汁。",
    image: "/food/7.jpg",
    menu: [
      { name: "經典牛肉堡", price: 150 },
      { name: "烤雞堡", price: 135 },
    ],
    reviews: ["份量很足，價格親民。", "酸黃瓜很解膩。"],
  },
] satisfies RestaurantDetail[];

// Each row shares a menu and photo with one of the original stores.
const branches = [
  ["柚香麵屋", "麵匠青山", "赤丸食堂", "一湯拉麵", "小川製麵", "白月麵屋"],
  ["大口漢堡", "洋蔥先生", "鐵盤俱樂部", "漢堡製造所", "起司工房", "厚片街坊"],
  ["鮨光", "魚市小舖", "壽司小路", "波町海味", "旬魚屋"],
  ["小島義麵", "午後廚房", "蒜香小巷", "番茄餐桌", "紅磚義麵"],
  ["青田沙拉", "日常蔬食", "牧野輕食", "綠芽小廚", "一碗春天"],
  ["薄餅研究所", "柴燒小屋", "窯邊披薩", "羅勒花園", "火山披薩"],
  ["東街蒸餃", "竹籠小館", "福滿樓", "湯包食堂", "春日點心"],
  ["小熊漢堡", "炭烤食堂", "雙層漢堡", "胡椒廚房", "一口小堡"],
];
const streets = [
  ["yanji", "延吉街"],
  ["daan", "大安路一段"],
  ["anhe", "安和路一段"],
  ["fuxing", "復興南路一段"],
  ["guangfu", "光復南路"],
  ["dunhua", "敦化南路一段"],
];
// Keep the seed order stable so saved IDs still resolve after a reload.
const prefixes = [
  "初日",
  "禾光",
  "木里",
  "山茶",
  "暮川",
  "青森",
  "晴空",
  "二月",
  "小巷",
  "朝露",
  "月見",
  "南風",
  "拾光",
  "杏林",
  "紅屋",
  "白石",
  "日和",
  "島嶼",
  "慢慢",
  "北岸",
  "四季",
  "微風",
  "森野",
  "山丘",
];
const dishes = [
  { suffix: "拉麵", intro: "煎香蝦殼再熬湯，細麵起鍋後放上鮮蝦和半熟蛋。" },
  {
    suffix: "漢堡",
    intro: "牛肉排現點現煎，趁熱疊上起司，搭配烤過的漢堡麵包。",
  },
  { suffix: "壽司", intro: "以鮭魚捲和當日海鮮組成午間拼盤，附山葵與漬薑。" },
  { suffix: "義麵", intro: "細麵拌入鮮蝦、蒜油和番茄，起鍋前撒上一把香草。" },
  { suffix: "沙拉", intro: "以生菜打底，加上酪梨和鷹嘴豆，油醋醬分開盛裝。" },
  {
    suffix: "窯烤披薩",
    intro: "薄脆餅皮鋪滿番茄與起司，出爐後才放上新鮮羅勒。",
  },
  { suffix: "蒸餃館", intro: "小籠包和蒸餃按籠現蒸，配薑絲和烏醋一起吃。" },
  { suffix: "小堡", intro: "小巧的芝麻麵包夾入烤肉排與酸黃瓜，適合外帶。" },
];
const priceSteps = [-30, -20, -10, 0, 10, 20, 30];
const ratings = [4, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9];

function matchesPrice(price: number, tier: RestaurantFilters["priceTier"]) {
  if (!tier) return true;
  return tier === (price <= 150 ? "low" : price <= 300 ? "medium" : "high");
}

// Older favorites used the original dish ID with an optional street suffix.
function legacyShop(id: string) {
  const index = seeds.findIndex(
    (shop) => id === shop.id || id.startsWith(shop.id + "-"),
  );
  const seed = seeds[index];
  if (!seed || id === seed.id) return seed;
  const row = streets.findIndex(([slug]) => id === seed.id + "-" + slug);
  const name = branches[index][row];
  if (!name) return;
  const price = seed.price + (row - 2) * 10;
  return {
    ...seed,
    id,
    name,
    price,
    address: `台北市大安區${streets[row][1]} ${102 + index * 2} 號`,
    rating: (40 + ((row * 3 + index) % 10)) / 10,
    menu: [{ ...seed.menu[0], price }, ...seed.menu.slice(1)],
  };
}

// The ID records the choices needed to rebuild a restaurant without a server cache.
export function findRestaurant(id: string): RestaurantDetail | undefined {
  if (!id.startsWith("v1-")) return legacyShop(id);
  if (!/^v1-\d-\d{1,2}-\d-\d-[a-f0-9]{16}$/.test(id)) return;
  const [, dishKey, nameKey, priceKey, ratingKey, token] = id.split("-");
  const index = Number(dishKey);
  const seed = seeds[index];
  const prefix = prefixes[Number(nameKey)];
  const delta = priceSteps[Number(priceKey)];
  const rating = ratings[Number(ratingKey)];
  if (!seed || !prefix || delta === undefined || !rating) return;
  const bytes = Buffer.from(token, "hex");
  const street = streets[bytes[0] % streets.length][1];
  const number = 1 + (bytes.readUInt16BE(1) % 260);
  const price = seed.price + delta;
  const dish = dishes[index];
  return RestaurantDetail.parse({
    ...seed,
    id,
    price,
    rating,
    name: prefix + dish.suffix,
    address: `台北市大安區${street} ${number} 號`,
    description: bytes[3] % 2 ? dish.intro : seed.description,
    menu: seed.menu.map((item) => ({ ...item, price: item.price + delta })),
  });
}

function pick<T>(values: T[]) {
  return values[randomInt(values.length)];
}

export function listRestaurants({
  ids,
  category,
  priceTier,
  minRating = 0,
}: RestaurantFilters) {
  if (ids) {
    return [...new Set(ids)].flatMap((id) => {
      const shop = findRestaurant(id);
      if (
        !shop ||
        (category && shop.category !== category) ||
        shop.rating < minRating ||
        !matchesPrice(shop.price, priceTier)
      )
        return [];
      return RestaurantSummary.parse(shop);
    });
  }
  const choices = seeds.flatMap((seed, index) => {
    if (category && category !== seed.category) return [];
    const prices = priceSteps.flatMap((step, key) =>
      matchesPrice(seed.price + step, priceTier) ? [key] : [],
    );
    return prices.length ? [{ index, prices }] : [];
  });
  const scores = ratings.flatMap((rating, key) =>
    rating >= minRating ? [key] : [],
  );
  if (!choices.length || !scores.length) return [];

  const names = prefixes.map((_, index) => index);
  let previous = -1;
  return Array.from({ length: pageSize }, () => {
    const available =
      choices.length > 1
        ? choices.filter((choice) => choice.index !== previous)
        : choices;
    const { index, prices } = pick(available);
    previous = index;
    const [name] = names.splice(randomInt(names.length), 1);
    const id = [
      "v1",
      index,
      name,
      pick(prices),
      pick(scores),
      randomBytes(8).toString("hex"),
    ].join("-");
    return RestaurantSummary.parse(findRestaurant(id));
  });
}
