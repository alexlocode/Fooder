"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, RotateCcw, Shuffle, Soup, Star } from "lucide-react";
import { RestaurantDetail } from "@/lib/restaurants";
import { useLikes } from "../fooder-layout";
import { Detail, endpoint, useRestaurants } from "../restaurant-detail";
import styles from "./wheel.module.css";

export default function WheelPage() {
  const { likes } = useLikes();
  return (
    <>
      <title>Fooder｜隨機選餐</title>
      <h1>隨機選餐</h1>
      <Picker key={likes.join(",")} ids={[...new Set(likes)]} />
    </>
  );
}

function Picker({ ids }: { ids: string[] }) {
  const [selected, setSelected] = useState<string>();
  function draw() {
    const choices = ids.filter((id) => id !== selected);
    setSelected(choices[Math.floor(Math.random() * choices.length)]);
  }
  return (
    <section className={styles.picker}>
      {ids.length === 1 || selected ? (
        <Draw
          key={selected}
          id={selected ?? ids[0]}
          single={ids.length === 1}
          draw={draw}
        />
      ) : (
        <>
          <p>
            {ids.length
              ? `從已喜歡的 ${ids.length} 家餐廳抽一家`
              : "先收藏想吃的餐廳，再回來抽一家吧！"}
          </p>
          <Cards />
          {ids.length ? (
            <button onClick={draw}>
              <Shuffle size={20} />
              幫我選
            </button>
          ) : (
            <Link href="/">探索餐廳</Link>
          )}
        </>
      )}
    </section>
  );
}

function Cards({ onDone }: { onDone?: () => void }) {
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={onDone ? styles.shuffle : styles.fan}>
        {[-2, 2, -1, 1, 0].map((position) => (
          <div
            key={position}
            className={styles.back}
            style={
              {
                "--angle": `${position * 11}deg`,
                "--shift": `${position * 12}%`,
                "--side": position < 0 ? -1 : 1,
              } as React.CSSProperties
            }
            onAnimationEnd={position === 0 ? onDone : undefined}
          >
            <Heart fill="currentColor" size={18} />
            <Soup size={60} strokeWidth={2} />
            <strong>Fooder</strong>
            <Heart fill="currentColor" size={18} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Draw({
  id,
  single,
  draw,
}: {
  id: string;
  single: boolean;
  draw: () => void;
}) {
  const [shuffling, setShuffling] = useState(!single);
  const [showDetail, setShowDetail] = useState(false);
  const { data: shop, status } = useRestaurants(
    endpoint + "/" + id,
    RestaurantDetail,
  );
  if (shuffling)
    return (
      <>
        <p role="status">洗牌中…</p>
        <Cards onDone={() => setShuffling(false)} />
        {shop && (
          <Image
            hidden
            src={shop.image}
            width={340}
            height={188}
            unoptimized
            loading="eager"
            alt=""
          />
        )}
        <button disabled>
          <Shuffle size={20} />
          抽選中
        </button>
      </>
    );
  if (!shop) return status;
  return (
    <>
      <p role="status">{single ? "目前只收藏了這一家" : "今天就吃這家！"}</p>
      <div className={styles.stage}>
        <article className={styles.result}>
          <Image
            src={shop.image}
            alt={shop.name}
            width={340}
            height={188}
            unoptimized
            loading="eager"
          />
          <h2>{shop.name}</h2>
          <div>
            <Star size={16} fill="currentColor" /> {shop.rating.toFixed(1)} ·{" "}
            {shop.category} · 人均 ${shop.price}
          </div>
          <small>
            <MapPin size={15} />
            {shop.address}
          </small>
        </article>
      </div>
      <div className={styles.actions}>
        {!single && (
          <button className={styles.again} onClick={draw}>
            <RotateCcw size={18} />
            再抽一次
          </button>
        )}
        <button onClick={() => setShowDetail(true)}>查看詳情</button>
      </div>
      {showDetail && <Detail shop={shop} close={() => setShowDetail(false)} />}
    </>
  );
}
