import apiClient from "../utils/apiClient";

export const getProducts = async (category) => {
  const response = await apiClient.get("/products", {
    params: {
      category,
    },
  });

  return response.data.map((product) => ({
    id: product.product_id,
    category: product.category_id,
    categoryLabel: product.category_label,

    title: product.title,
    type: product.type,

    price: product.price,
    status: product.status,

    shipsOn: product.ships_on,

    imageUrl: product.image_url,

    availabilityNote: product.availability_note,

    description: product.description,

    href: product.href,

    createdAt: product.created_at,
    updatedAt: product.updated_at,
  }));
};

export const getCategories = async () => {
  const response = await apiClient.get("/categories");

  return response.data.map((category) => ({
    id: category.category_id,
    label: category.label,
  }));
};