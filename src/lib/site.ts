export const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://ibiza-mz.vercel.app").replace(/\/$/, "");
/** Só no lançamento: definir NEXT_PUBLIC_ALLOW_INDEXING=true e voltar a publicar. */
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
