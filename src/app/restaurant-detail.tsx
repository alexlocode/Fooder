"use client";
import { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { RestaurantDetail, type RestaurantSummary } from "@/lib/restaurants";
import styles from "./page.module.css";
export const endpoint = "/api/restaurants";
export function useRestaurants<T>(
  url: string,
  schema: { parse: (value: unknown) => T },
) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok)
          throw new Error(
            response.status === 404 ? "找不到這家餐廳" : "無法載入餐廳",
          );
        const result = schema.parse(await response.json());
        if (!controller.signal.aborted) setData(result);
      } catch (err) {
        if (!controller.signal.aborted)
          setError(
            err instanceof Error && err.message === "找不到這家餐廳"
              ? err.message
              : "無法載入餐廳，請再試一次",
          );
      }
    }
    load();
    return () => controller.abort();
  }, [url, schema, attempt]);
  const status = (
    <div className={styles.message} role="status">
      {error || "載入中…"}
      {error && (
        <button
          onClick={() => {
            setError("");
            setAttempt((a) => a + 1);
          }}
        >
          重試
        </button>
      )}
    </div>
  );
  return { data, status };
}

export function Detail({
  shop,
  close,
}: {
  shop: RestaurantSummary;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data, status } = useRestaurants(
    endpoint + "/" + shop.id,
    RestaurantDetail,
  );
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      onCancel={close}
      aria-label={shop.name}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <article>
        <button className={styles.close} onClick={close} aria-label="關閉">
          <X />
        </button>
        <h2>{shop.name}</h2>
        {!data ? (
          status
        ) : (
          <>
            <p>{data.address}</p>
            <h3>推薦菜單</h3>
            {data.menu.map((item) => (
              <div key={item.name}>
                {item.name}
                <b>${item.price}</b>
              </div>
            ))}
            <h3>近期評論</h3>
            {data.reviews.map((review) => (
              <p key={review}>{review}</p>
            ))}
          </>
        )}
      </article>
    </dialog>
  );
}
