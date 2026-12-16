"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { Dices, Heart, House, Soup } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RestaurantSummary } from "@/lib/restaurants";
import styles from "./page.module.css";

const storageKey = "fooder.likes";
const tabs = [
  { href: "/wheel", label: "隨機選餐", icon: Dices },
  { href: "/", label: "主頁", icon: House },
  { href: "/likes", label: "已喜歡", icon: Heart },
];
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
  const pathname = usePathname();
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
          <Link className={styles.brand} href="/">
            <Soup size={34} strokeWidth={2.5} />
            Fooder
          </Link>
        </header>
        <main>
          {warning && (
            <p role="alert">
              無法存取瀏覽器收藏，變更可能只會保留到這次瀏覽結束。
            </p>
          )}

          {children}
        </main>
        <nav className={styles.bottomNav} aria-label="主要選單">
          {tabs.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={pathname === href ? "page" : undefined}
            >
              <Icon size={26} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </LikesContext.Provider>
  );
}
