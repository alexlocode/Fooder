"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { Heart, Soup, Utensils } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RestaurantSummary } from "@/lib/restaurants";
import styles from "./page.module.css";

const storageKey = "fooder.likes";
const LikesContext = createContext<{
  likes: string[];
  save: (ids: string[]) => void;
} | null>(null);
export function useLikes() {
  const value = useContext(LikesContext);
  if (!value) throw new Error("Missing FooderLayout");
  return value;
}
export function FooderLayout({ children }: { children: ReactNode }) {
  const saved = usePathname() === "/likes";
  const [likes, setLikes] = useState<string[]>([]);
  const [warning, setWarning] = useState(false);

  useEffect(() => {
    function read() {
      try {
        const ids: unknown = JSON.parse(
          localStorage.getItem(storageKey) ?? "[]",
        );
        if (Array.isArray(ids))
          setLikes(
            ids.filter(
              (id) => RestaurantSummary.shape.id.safeParse(id).success,
            ),
          );
      } catch {
        setWarning(true);
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  function save(ids: string[]) {
    setLikes(ids);
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }

  return (
    <LikesContext.Provider value={{ likes, save }}>
      <div className={styles.app}>
        <header>
          <nav>
            <Link className={styles.brand} href="/">
              <Soup size={34} strokeWidth={2.5} />
              Fooder
            </Link>
            <Link className={styles.likes} href={saved ? "/" : "/likes"}>
              {saved ? (
                <>
                  <Utensils size={18} />
                  探索餐廳
                </>
              ) : (
                <>
                  <Heart size={19} />
                  已喜歡 <b>{likes.length}</b>
                </>
              )}
            </Link>
          </nav>
        </header>
        <main>
          {warning && (
            <p role="alert">
              無法存取瀏覽器收藏，變更可能只會保留到這次瀏覽結束。
            </p>
          )}

          {children}
        </main>
      </div>
    </LikesContext.Provider>
  );
}
