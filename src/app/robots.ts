import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/admin", "/perfil", "/reservas", "/bilhetes", "/favoritos", "/notificacoes",
        "/business/", "/login", "/registo", "/recuperar-conta", "/actualizar-palavra-passe"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
