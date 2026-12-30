/**
 * Server-side order pricing.
 *
 * The client only says *what* it wants to buy; every price and name comes from the database.
 */

export interface RequestedItem {
  productItemId: number;
  quantity: number;
  ingredients?: Array<{ id: number }>;
}

export interface CatalogItem {
  id: number;
  price: number;
  product: {
    name: string;
    imageUrl: string;
    ingredients: Array<{ id: number; name: string; price: number }>;
  };
}

export interface PricedItem {
  id: string;
  productItemId: number;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  ingredients: Array<{ id: number; name: string; price: number }>;
}

export class PricingError extends Error {}

const roundMoney = (value: number) => Math.round(value * 100) / 100;

export function priceOrder(requested: RequestedItem[], catalog: CatalogItem[]) {
  const byId = new Map(catalog.map((item) => [item.id, item]));

  const items: PricedItem[] = requested.map((request, index) => {
    const catalogItem = byId.get(request.productItemId);
    if (!catalogItem) {
      throw new PricingError('One of the products in your cart is no longer available');
    }

    const ingredientIds = new Set((request.ingredients ?? []).map((i) => i.id));
    const ingredients = [...ingredientIds].map((id) => {
      const ingredient = catalogItem.product.ingredients.find((i) => i.id === id);
      if (!ingredient) {
        throw new PricingError(`This extra is not available for ${catalogItem.product.name}`);
      }
      return { id: ingredient.id, name: ingredient.name, price: ingredient.price };
    });

    return {
      id: `${catalogItem.id}-${index}`,
      productItemId: catalogItem.id,
      name: catalogItem.product.name,
      imageUrl: catalogItem.product.imageUrl,
      price: roundMoney(ingredients.reduce((sum, i) => sum + i.price, catalogItem.price)),
      quantity: request.quantity,
      ingredients,
    };
  });

  const totalAmount = roundMoney(items.reduce((sum, i) => sum + i.price * i.quantity, 0));

  return { items, totalAmount };
}
