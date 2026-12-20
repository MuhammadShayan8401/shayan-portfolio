declare module '*.webp' { const url: string; export default url }
interface ImportMeta { readonly env: Record<string, any> & { DEV: boolean; BASE_URL: string } }
