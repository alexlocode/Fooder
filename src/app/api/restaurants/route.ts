import { RestaurantFilters } from "@/lib/restaurants";
import { listRestaurants } from "@/lib/mock";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = Object.fromEntries(params);
  const filters = RestaurantFilters.safeParse(query);
  if (!filters.success || params.size !== Object.keys(query).length) {
    return Response.json(
      { error: "請檢查頁碼、價位、最低評分與餐廳類型，每個條件限填一次。" },
      { status: 400 },
    );
  }
  const items = listRestaurants(filters.data);
  return Response.json(filters.data.page === undefined ? items : { items }, {
    headers: { "Cache-Control": "no-store" },
  });
}
