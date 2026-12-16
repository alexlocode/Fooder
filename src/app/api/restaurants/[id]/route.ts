import { findRestaurant } from "@/lib/mock";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/restaurants/[id]">,
) {
  const { id } = await context.params;
  const shop = findRestaurant(id);
  if (!shop) return Response.json({ error: "找不到這家餐廳" }, { status: 404 });
  return Response.json(shop);
}
