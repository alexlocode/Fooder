"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { RestaurantSummary } from "@/lib/restaurants";
import { useLikes } from "../fooder-layout";
import { Detail, endpoint, useRestaurants } from "../restaurant-detail";
import styles from "../page.module.css";
const summaryList = RestaurantSummary.array();
export default function LikesPage() {
  const { likes, save } = useLikes();
  const [detail, setDetail] = useState<RestaurantSummary>();
  return (
    <>
      <title>Fooder｜已喜歡</title>
      <h1>已喜歡{likes.length > 0 && `（${likes.length}）`}</h1>
      {likes.length ? (
        <Favorites
          key={likes.join(",")}
          likes={likes}
          save={save}
          open={setDetail}
        />
      ) : (
        <EmptyLikes />
      )}
      {detail && <Detail shop={detail} close={() => setDetail(undefined)} />}
    </>
  );
}
function EmptyLikes() {
  return (
    <div className={styles.message}>
      還沒有收藏，右滑就能把餐廳加進來。<Link href="/">探索餐廳</Link>
    </div>
  );
}
function Favorites({
  likes,
  save,
  open,
}: {
  likes: string[];
  save: (ids: string[]) => void;
  open: (shop: RestaurantSummary) => void;
}) {
  const params = new URLSearchParams({ ids: likes.join(",") });
  const { data, status } = useRestaurants(endpoint + "?" + params, summaryList);
  if (!data) return status;
  const favorites = data.filter((s) => likes.includes(s.id));
  return favorites.length ? (
    <div className={styles.list}>
      {favorites.map((shop) => (
        <div key={shop.id}>
          <button onClick={() => open(shop)}>
            <Image src={shop.image} width={76} height={76} unoptimized alt="" />
            {shop.name}
          </button>
          <button
            aria-label={"取消收藏" + shop.name}
            onClick={() => save(likes.filter((id) => id !== shop.id))}
          >
            <Heart fill="currentColor" />
          </button>
        </div>
      ))}
    </div>
  ) : (
    <EmptyLikes />
  );
}
