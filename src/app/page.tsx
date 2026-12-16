"use client";

import {
  useState,
  useRef,
  useEffect,
  type PointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  Heart,
  MapPin,
  Star,
  X,
  ArrowRight,
  ChevronDown,
  Utensils,
  Coins,
} from "lucide-react";
import { prices, RestaurantSummary, RestaurantPage } from "@/lib/restaurants";
import styles from "./page.module.css";

import { Detail, endpoint } from "./restaurant-detail";
import { useLikes } from "./fooder-layout";
const lookAhead = 3;
function Filter({
  label,
  icon,
  options,
  value,
  change,
}: {
  label: string;
  icon: ReactNode;
  options: Record<string, string>;
  value: string;
  change: (value: string) => void;
}) {
  return (
    <label className={styles.filter} data-active={!!value}>
      {icon}
      {options[value] || label}
      <ChevronDown size={15} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">{label}</option>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Card({
  shop,
  depth,
  open,
  choose,
}: {
  shop: RestaurantSummary;
  depth: number;
  open: () => void;
  choose: (like: boolean) => void;
}) {
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const [offset, setOffset] = useState(0);
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (start.current === null) return;
    const dx = event.clientX - start.current;
    if (Math.abs(dx) > 7) moved.current = true;
    setOffset(dx);
  }
  function finish(event: PointerEvent<HTMLDivElement>) {
    if (start.current === null) return;
    const dx = event.clientX - start.current;
    start.current = null;
    setOffset(0);
    if (Math.abs(dx) > 65) choose(dx > 0);
  }
  return (
    <div hidden={depth > 1} inert={depth > 0} aria-hidden={depth > 0}>
      <div
        className={styles.card}
        style={{
          transform: `translateX(${offset}px) rotate(${offset / 35}deg)`,
          transition: offset ? "none" : undefined,
        }}
        onPointerDown={(event) => {
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            (event.target as HTMLElement).closest("button")
          )
            return;
          start.current = event.clientX;
          moved.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        onPointerUp={finish}
        onPointerCancel={() => {
          start.current = null;
          setOffset(0);
        }}
        onClick={(event) => {
          if (
            !moved.current &&
            !(event.target as HTMLElement).closest("button")
          )
            open();
        }}
      >
        <div className={styles.photo}>
          <Image
            src={shop.image}
            alt={shop.name}
            fill
            loading="eager"
            unoptimized
            draggable={false}
          />
        </div>
        <div className={styles.info}>
          <div className={styles.meta}>
            <span>{shop.category}</span>
            <Star size={18} fill="currentColor" />
            {shop.rating.toFixed(1)}
            <i />
            人均 ${shop.price}
          </div>
          <h2>{shop.name}</h2>
          <div className={styles.location}>
            <MapPin size={17} />
            {shop.address}
          </div>
          <p>{shop.description}</p>
          <button className={styles.detail} onClick={open}>
            查看詳情 <ArrowRight size={17} />
          </button>
          <div className={styles.actions}>
            <button onClick={() => choose(false)}>
              <X />
              略過
            </button>
            <button onClick={() => choose(true)}>
              <Heart fill="currentColor" />
              喜歡
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Results({
  query,
  likes,
  save,
  clear,
  open,
}: {
  query: string;
  likes: string[];
  save: (ids: string[]) => void;
  clear: () => void;
  open: (shop: RestaurantSummary) => void;
}) {
  const [deck, setDeck] = useState({
    items: [] as RestaurantSummary[],
    next: 1,
  });
  const [failed, setFailed] = useState(false);
  const { items, next } = deck;
  const shouldFetch = next > 0 && items.length <= lookAhead;

  useEffect(() => {
    if (!shouldFetch || failed) return;
    const controller = new AbortController();
    const params = new URLSearchParams(query);
    params.set("page", String(next));
    async function loadPage() {
      try {
        const response = await fetch(endpoint + "?" + params, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("載入失敗");
        const page = RestaurantPage.parse(await response.json());
        if (controller.signal.aborted) return;
        setDeck((previous) => ({
          items: previous.items.concat(page.items),
          next: page.items.length ? next + 1 : 0,
        }));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    loadPage();
    return () => controller.abort();
  }, [query, next, shouldFetch, failed]);

  if (!items.length && next > 0)
    return (
      <div className={styles.message} role="status">
        {failed ? (
          <>
            載入餐廳失敗<button onClick={() => setFailed(false)}>重試</button>
          </>
        ) : (
          "正在載入餐廳…"
        )}
      </div>
    );
  if (!items.length)
    return (
      <div className={styles.message} role="status">
        沒有符合條件的餐廳<button onClick={clear}>清除篩選</button>
      </div>
    );
  return (
    <div className={styles.deck}>
      {items.slice(0, lookAhead + 1).map((shop, depth) => (
        <Card
          key={shop.id}
          depth={depth}
          shop={shop}
          open={() => open(shop)}
          choose={(like) => {
            if (like && !likes.includes(shop.id)) save([...likes, shop.id]);
            setDeck((previous) => ({
              ...previous,
              items: previous.items.slice(1),
            }));
          }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const { likes, save } = useLikes();
  const [detail, setDetail] = useState<RestaurantSummary>();
  const [query, setQuery] = useState("");

  const params = new URLSearchParams(query);
  function field(key: string) {
    return {
      value: params.get(key) ?? "",
      change: (value: string) => {
        if (value) params.set(key, value);
        else params.delete(key);
        setQuery(params.size ? "?" + params.toString() : "");
      },
    };
  }

  return (
    <>
      <title>Fooder｜今天吃什麼？</title>
      <h1>今天吃什麼？</h1>
      <div className={styles.filters}>
        <Filter
          label="所有價位"
          icon={<Coins />}
          options={prices}
          {...field("priceTier")}
        />
        <Filter
          label="所有評分"
          icon={<Star />}
          options={{
            "4": "4.0 以上",
            "4.5": "4.5 以上",
            "4.8": "4.8 以上",
          }}
          {...field("minRating")}
        />
        <Filter
          label="所有類型"
          icon={<Utensils />}
          options={RestaurantSummary.shape.category.enum}
          {...field("category")}
        />
      </div>

      <Results
        key={query}
        query={query}
        likes={likes}
        save={save}
        clear={() => setQuery("")}
        open={setDetail}
      />

      {detail && <Detail shop={detail} close={() => setDetail(undefined)} />}
    </>
  );
}
