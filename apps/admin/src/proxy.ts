export { proxy } from "../../../src/proxy";
export const config = {
  // Todas as páginas: uma sessão renovada tem de ser sempre gravada nos cookies.
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.(?:png|jpe?g|webp|svg|ico|txt|xml)$).*)",
  ],
};
