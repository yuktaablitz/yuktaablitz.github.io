/** "pages" = static build for GitHub Pages (no server routes). Anything else = Vercel with API routes. */
export const isPages = process.env.NEXT_PUBLIC_DEPLOY_TARGET === "pages";
