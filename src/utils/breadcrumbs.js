export function plantBreadcrumbs(plant) {
  return [
    { path: "/", label: "Home" },
    plant.type === "flower" ? { path: "/flowers", label: "Flowers" } : { path: "/plants", label: "Plants" },
    { path: "/plants/" + plant.slug, label: plant.name },
  ];
}

export function articleBreadcrumbs(post) {
  return [
    { path: "/", label: "Home" },
    { path: "/blog", label: "Blog" },
    { path: "/blog/" + post.slug, label: post.title },
  ];
}
